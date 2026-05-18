# Pletor Marketing Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `dashboard.html` + 2 Supabase Edge Functions so the Hawaiian Fruits team can log in, pick a Pletor AI agent, upload a product photo, and download the generated marketing content (images or video).

**Architecture:** Single-file dashboard with inline CSS/JS using Supabase Auth for login, Supabase Storage for photo uploads, and two Edge Functions (`start-generation`, `poll-generation`) that proxy all Pletor API calls server-side. The client polls `poll-generation` every 5 seconds until the run completes.

**Tech Stack:** Supabase JS SDK v2 (CDN), Supabase Edge Functions (Deno/TypeScript), Supabase Storage, Supabase Auth, Pletor REST API, Vanilla JS

---

## File Structure

```
Hawaiian Fruits/
├── dashboard.html                              ← new: full single-file dashboard app
├── supabase/
│   ├── functions/
│   │   ├── start-generation/
│   │   │   └── index.ts                        ← new: uploads image to Pletor, creates run
│   │   └── poll-generation/
│   │       └── index.ts                        ← new: polls run status, collects output URLs
│   └── migrations/
│       └── 001_generations.sql                 ← new: generations table + RLS
└── index.html                                  ← do not modify
```

---

### Task 1: Supabase project config + DB migration

**Files:**
- Create: `supabase/migrations/001_generations.sql`

- [ ] **Step 1: Get Supabase project credentials**

  Go to [https://supabase.com/dashboard](https://supabase.com/dashboard) → select your project → **Project Settings → API**.
  Copy these three values — you will need them in Tasks 5 and 6:

  ```
  Project URL:        https://<your-ref>.supabase.co
  anon / public key:  eyJ...
  service_role key:   eyJ...   (keep this secret — never put in frontend)
  ```

- [ ] **Step 2: Create the migration file**

  Create `supabase/migrations/001_generations.sql` with this exact content:

  ```sql
  CREATE TABLE generations (
    id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       uuid        NOT NULL REFERENCES auth.users ON DELETE CASCADE,
    created_at    timestamptz NOT NULL DEFAULT now(),
    agent_id      text        NOT NULL,
    agent_name    text        NOT NULL,
    input_url     text        NOT NULL,
    text_input    text,
    pletor_run_id text,
    output_urls   jsonb       NOT NULL DEFAULT '[]',
    output_type   text        NOT NULL DEFAULT 'images',
    status        text        NOT NULL DEFAULT 'pending',
    CONSTRAINT status_check CHECK (status IN ('pending', 'done', 'error')),
    CONSTRAINT output_type_check CHECK (output_type IN ('images', 'videos'))
  );

  ALTER TABLE generations ENABLE ROW LEVEL SECURITY;

  CREATE POLICY "users_own_generations" ON generations
    FOR ALL
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

  CREATE INDEX generations_user_created_idx
    ON generations (user_id, created_at DESC);
  ```

- [ ] **Step 3: Apply the migration**

  Go to Supabase Dashboard → **SQL Editor** → paste the SQL above → click **Run**.

  Expected: "Success. No rows returned."

- [ ] **Step 4: Verify table exists**

  In SQL Editor run:
  ```sql
  SELECT column_name, data_type FROM information_schema.columns
  WHERE table_name = 'generations' ORDER BY ordinal_position;
  ```
  Expected: 11 rows listing id, user_id, created_at, agent_id, agent_name, input_url, text_input, pletor_run_id, output_urls, output_type, status.

- [ ] **Step 5: Commit**

  ```bash
  git add supabase/migrations/001_generations.sql
  git commit -m "feat: add generations table with RLS"
  ```

---

### Task 2: Supabase Storage — uploads bucket

**Files:** None (dashboard configuration only)

- [ ] **Step 1: Create the bucket**

  Go to Supabase Dashboard → **Storage** → **New bucket**.
  - Name: `uploads`
  - Public bucket: **ON**
  - Click **Save**.

- [ ] **Step 2: Verify the public URL format**

  In SQL Editor run:
  ```sql
  SELECT * FROM storage.buckets WHERE name = 'uploads';
  ```
  Expected: one row with `public = true`.

  The public URL for any file in this bucket will be:
  ```
  https://<your-ref>.supabase.co/storage/v1/object/public/uploads/<path>
  ```

  No commit needed for this step.

---

### Task 3: Edge Function — start-generation

**Files:**
- Create: `supabase/functions/start-generation/index.ts`

- [ ] **Step 1: Create the file**

  Create `supabase/functions/start-generation/index.ts`:

  ```typescript
  import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

  const PLETOR_API_KEY = Deno.env.get('PLETOR_API_KEY')!
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
  const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

  const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, content-type',
  }

  const AGENT_CONFIG: Record<string, {
    name: string
    imageNodeId: string
    textNodeId: string | null
    outputNodeIds: string[]
    outputType: 'images' | 'videos'
  }> = {
    'f6aff53f-f109-4570-a521-42b2beccd596': {
      name: 'Quick Product Shot',
      imageNodeId: '3a94961e-cf55-4c1c-88e3-ba7c31c29a01',
      textNodeId: '1c2960bb-b385-4581-9580-49f629ae03a0',
      outputNodeIds: [
        '42b26ee9-e6bc-47bd-b6e7-509bb36e4d6a',
        '2236e93a-7cd8-46f8-bfee-38dd4e96d4a2',
      ],
      outputType: 'images',
    },
    'd2139dfb-9b3f-4808-8cac-de9ff1a93046': {
      name: 'Ads Resizer',
      imageNodeId: '8a92f335-7807-4839-aa7b-a9f052526af2',
      textNodeId: null,
      outputNodeIds: [
        '097e32ea-194e-424b-88bb-a8f3791d9352',
        '42555899-8b99-48e4-95d6-cba7fc3ca1a1',
        '7652a3dc-dffc-42ef-919c-06aa5e11f6af',
        '10224066-1c04-4c42-b5a4-59aaf7d5ce1f',
      ],
      outputType: 'images',
    },
    'b08f2719-febf-4d11-9229-b0cd3c8213c5': {
      name: 'Quick UGC Product Video',
      imageNodeId: 'be95f029-a89e-4356-ab1f-5785e7fac3f3',
      textNodeId: 'afa77833-9995-487b-bbf7-5628d32081ec',
      outputNodeIds: ['9a63afe3-3954-45ee-82e4-59b2daf7404e'],
      outputType: 'videos',
    },
  }

  Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS })
    }

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response('Unauthorized', { status: 401, headers: CORS_HEADERS })
    }

    // Verify user JWT
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    })
    const { data: { user }, error: authError } = await userClient.auth.getUser()
    if (authError || !user) {
      return new Response('Unauthorized', { status: 401, headers: CORS_HEADERS })
    }

    const { generation_id, agent_id, input_storage_path, text_input } = await req.json()

    const agent = AGENT_CONFIG[agent_id]
    if (!agent) {
      return new Response(
        JSON.stringify({ error: 'Invalid agent_id' }),
        { status: 400, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } },
      )
    }

    // Admin client for Storage + DB (bypasses RLS)
    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

    // 1. Download image binary from Supabase Storage
    const { data: fileBlob, error: dlError } = await admin.storage
      .from('uploads')
      .download(input_storage_path)

    if (dlError || !fileBlob) {
      return new Response(
        JSON.stringify({ error: 'Failed to download image from storage' }),
        { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } },
      )
    }

    // 2. Upload binary to Pletor as multipart
    const form = new FormData()
    form.append('file', fileBlob, 'product.jpg')

    const uploadRes = await fetch('https://api.pletor.ai/api/public/v1/assets/upload/', {
      method: 'POST',
      headers: { 'X-Api-Key': PLETOR_API_KEY },
      body: form,
    })

    if (!uploadRes.ok) {
      const msg = await uploadRes.text()
      return new Response(
        JSON.stringify({ error: `Pletor upload failed: ${msg}` }),
        { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } },
      )
    }

    const { id: pletorAssetId } = await uploadRes.json()

    // 3. Build run inputs array
    const inputs: Array<{ id: string; value: unknown }> = [
      { id: agent.imageNodeId, value: { asset_ids: [pletorAssetId] } },
    ]
    if (agent.textNodeId && text_input) {
      inputs.push({ id: agent.textNodeId, value: text_input })
    }

    // 4. Create Pletor run
    const runRes = await fetch('https://api.pletor.ai/api/public/v1/runs/', {
      method: 'POST',
      headers: {
        'X-Api-Key': PLETOR_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ agent_id, inputs }),
    })

    if (!runRes.ok) {
      const msg = await runRes.text()
      return new Response(
        JSON.stringify({ error: `Pletor run creation failed: ${msg}` }),
        { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } },
      )
    }

    const { id: pletorRunId } = await runRes.json()

    // 5. Get public URL of uploaded photo for storing in DB
    const { data: { publicUrl: inputUrl } } = admin.storage
      .from('uploads')
      .getPublicUrl(input_storage_path)

    // 6. Insert DB record
    const { error: dbError } = await admin.from('generations').insert({
      id: generation_id,
      user_id: user.id,
      agent_id,
      agent_name: agent.name,
      input_url: inputUrl,
      text_input: text_input ?? null,
      pletor_run_id: pletorRunId,
      output_urls: [],
      output_type: agent.outputType,
      status: 'pending',
    })

    if (dbError) {
      return new Response(
        JSON.stringify({ error: 'DB insert failed' }),
        { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } },
      )
    }

    return new Response(
      JSON.stringify({ generation_id, pletor_run_id: pletorRunId }),
      { status: 200, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } },
    )
  })
  ```

- [ ] **Step 2: Commit**

  ```bash
  git add supabase/functions/start-generation/index.ts
  git commit -m "feat: add start-generation edge function"
  ```

---

### Task 4: Edge Function — poll-generation

**Files:**
- Create: `supabase/functions/poll-generation/index.ts`

- [ ] **Step 1: Create the file**

  Create `supabase/functions/poll-generation/index.ts`:

  ```typescript
  import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

  const PLETOR_API_KEY = Deno.env.get('PLETOR_API_KEY')!
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
  const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

  const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, content-type',
  }

  function json(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), {
      status,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    })
  }

  Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS })
    }

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return new Response('Unauthorized', { status: 401 })

    // Verify user JWT
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    })
    const { data: { user }, error: authError } = await userClient.auth.getUser()
    if (authError || !user) return new Response('Unauthorized', { status: 401 })

    const url = new URL(req.url)
    const runId = url.searchParams.get('run_id')
    const generationId = url.searchParams.get('generation_id')

    if (!runId || !generationId) {
      return json({ error: 'Missing run_id or generation_id' }, 400)
    }

    // Poll Pletor run status
    const runRes = await fetch(`https://api.pletor.ai/api/public/v1/runs/${runId}`, {
      headers: { 'X-Api-Key': PLETOR_API_KEY },
    })

    if (!runRes.ok) {
      return json({ status: 'error' })
    }

    const runData = await runRes.json()
    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

    if (runData.status === 'in_progress') {
      return json({ status: 'pending', progress: runData.progress ?? 0 })
    }

    if (runData.status === 'completed') {
      // Collect all asset IDs from all output nodes
      const assetIds: string[] = (runData.results ?? [])
        .flatMap((r: { value?: { asset_ids?: string[] } }) => r.value?.asset_ids ?? [])

      // Fetch permanent URL for each asset
      const outputUrls = (
        await Promise.all(
          assetIds.map(async (assetId) => {
            const assetRes = await fetch(
              `https://api.pletor.ai/api/public/v1/assets/${assetId}`,
              { headers: { 'X-Api-Key': PLETOR_API_KEY } },
            )
            if (!assetRes.ok) return null
            const assetData = await assetRes.json()
            // large_url is a permanent CDN URL; fall back to url for videos
            return assetData.large_url ?? assetData.url ?? null
          }),
        )
      ).filter(Boolean) as string[]

      await admin.from('generations')
        .update({ status: 'done', output_urls: outputUrls })
        .eq('id', generationId)
        .eq('user_id', user.id)

      return json({ status: 'done', output_urls: outputUrls })
    }

    // failed or canceled
    await admin.from('generations')
      .update({ status: 'error' })
      .eq('id', generationId)
      .eq('user_id', user.id)

    return json({ status: 'error' })
  })
  ```

- [ ] **Step 2: Commit**

  ```bash
  git add supabase/functions/poll-generation/index.ts
  git commit -m "feat: add poll-generation edge function"
  ```

---

### Task 5: Deploy Edge Functions + set secrets

**Files:** None

- [ ] **Step 1: Install Supabase CLI (if not already installed)**

  ```bash
  brew install supabase/tap/supabase
  supabase --version
  ```

  Expected output: `supabase version X.X.X`

- [ ] **Step 2: Link project to local CLI**

  From the project root (`/Users/emilianocontla/Desktop/Hawaiian Fruits`):

  ```bash
  supabase login
  supabase link --project-ref <your-project-ref>
  ```

  The project ref is the part of your Supabase URL between `https://` and `.supabase.co`.

- [ ] **Step 3: Set the Pletor API key secret**

  ```bash
  supabase secrets set PLETOR_API_KEY=ad4ae7b3-c3a8-43e4-8855-a0163e1f2a8a.WjM1fXQ87D4AYQVoPaGZWGm8tDvECYZaegn0HTEso60
  ```

  Expected: `Finished supabase secrets set.`

- [ ] **Step 4: Deploy both Edge Functions**

  ```bash
  supabase functions deploy start-generation --no-verify-jwt
  supabase functions deploy poll-generation --no-verify-jwt
  ```

  Note: `--no-verify-jwt` is used because we verify the JWT manually inside the function, giving us access to the user object. Supabase's auto-verify only validates the token but doesn't expose the user.

  Expected for each: `Deployed Functions start-generation` / `Deployed Functions poll-generation`

- [ ] **Step 5: Smoke-test start-generation (unauthenticated should return 401)**

  Replace `<your-ref>` with your project ref:

  ```bash
  curl -s -X POST "https://<your-ref>.supabase.co/functions/v1/start-generation" \
    -H "Content-Type: application/json" \
    -d '{"test": true}'
  ```

  Expected: `Unauthorized` with HTTP 401.

- [ ] **Step 6: Smoke-test poll-generation (unauthenticated should return 401)**

  ```bash
  curl -s "https://<your-ref>.supabase.co/functions/v1/poll-generation?run_id=test&generation_id=test"
  ```

  Expected: `Unauthorized` with HTTP 401.

---

### Task 6: dashboard.html — login state

**Files:**
- Create: `dashboard.html`

- [ ] **Step 1: Create dashboard.html with login state**

  Create `/Users/emilianocontla/Desktop/Hawaiian Fruits/dashboard.html`:

  ```html
  <!DOCTYPE html>
  <html lang="es">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hawaiian Fruits — Dashboard</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>
    <style>
      /* ─── Reset & Variables ─── */
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
      :root {
        --cream: #f8f6f1;
        --black: #1a1a1a;
        --gray: #999999;
        --beige: #d4cfc6;
        --beige-light: #e0ddd7;
        --white: #ffffff;
        --error: #c43a3a;
        --font: 'Inter', sans-serif;
      }
      body { font-family: var(--font); background: var(--cream); color: var(--black); min-height: 100vh; }

      /* ─── State visibility ─── */
      body:not(.state-login) #login-view { display: none; }
      body:not(.state-dashboard) #dashboard-view { display: none; }
      body.state-login #login-view { display: flex; }
      body.state-dashboard #dashboard-view { display: flex; }

      /* ─── Login ─── */
      #login-view {
        min-height: 100vh;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 2rem;
      }
      .login-box { width: 100%; max-width: 400px; }
      .login-logo {
        font-size: 1.1rem;
        font-weight: 700;
        letter-spacing: 0.25em;
        text-transform: uppercase;
        text-align: center;
        margin-bottom: 0.4rem;
      }
      .login-label {
        font-size: 0.7rem;
        font-weight: 600;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--gray);
        text-align: center;
        margin-bottom: 2.5rem;
      }
      .field { display: flex; flex-direction: column; margin-bottom: 1.5rem; }
      .field label { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gray); margin-bottom: 0.5rem; }
      .field input {
        background: transparent;
        border: none;
        border-bottom: 1px solid var(--beige);
        padding: 0.5rem 0;
        font-family: var(--font);
        font-size: 1rem;
        color: var(--black);
        outline: none;
        transition: border-color 0.2s;
      }
      .field input:focus { border-bottom-color: var(--black); }
      .btn-primary {
        width: 100%;
        background: var(--black);
        color: var(--white);
        border: none;
        padding: 0.9rem 1.5rem;
        font-family: var(--font);
        font-size: 0.85rem;
        font-weight: 600;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        cursor: pointer;
        transition: opacity 0.2s;
        margin-top: 0.5rem;
      }
      .btn-primary:hover { opacity: 0.85; }
      .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }
      .error-msg { font-size: 0.8rem; color: var(--error); margin-top: 0.75rem; min-height: 1.2em; }

      /* ─── Dashboard layout ─── */
      #dashboard-view { flex-direction: column; min-height: 100vh; }

      /* ─── Header ─── */
      .dash-header {
        position: fixed;
        top: 0; left: 0; right: 0;
        height: 64px;
        background: var(--cream);
        border-bottom: 1px solid var(--beige-light);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 2rem;
        z-index: 100;
      }
      .dash-logo { font-size: 0.9rem; font-weight: 700; letter-spacing: 0.25em; text-transform: uppercase; }
      .dash-user { display: flex; align-items: center; gap: 1rem; }
      .dash-email { font-size: 0.8rem; color: var(--gray); }
      .btn-logout {
        background: none;
        border: 1px solid var(--beige);
        padding: 0.4rem 0.8rem;
        font-family: var(--font);
        font-size: 0.75rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        cursor: pointer;
        transition: all 0.2s;
      }
      .btn-logout:hover { background: var(--black); color: var(--white); border-color: var(--black); }

      /* ─── Main content ─── */
      .dash-main { padding: 96px 2rem 4rem; max-width: 960px; margin: 0 auto; width: 100%; }

      /* ─── Agent selector ─── */
      .section-label {
        font-size: 0.7rem;
        font-weight: 600;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--gray);
        margin-bottom: 0.75rem;
      }
      .agent-tabs { display: flex; gap: 0.5rem; margin-bottom: 0.5rem; flex-wrap: wrap; }
      .agent-tab {
        padding: 0.5rem 1rem;
        border: 1px solid var(--beige);
        background: var(--cream);
        font-family: var(--font);
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s;
      }
      .agent-tab.active { background: var(--black); color: var(--white); border-color: var(--black); }
      .agent-tab:not(.active):hover { background: var(--beige-light); }
      .agent-credits { font-size: 0.75rem; color: var(--gray); margin-bottom: 1.5rem; }

      /* ─── Text input ─── */
      .text-field { margin-bottom: 1.5rem; }
      .text-field label { display: block; font-size: 0.7rem; font-weight: 600; letter-spacing: 0.15em; text-transform: uppercase; color: var(--gray); margin-bottom: 0.5rem; }
      .text-field textarea {
        width: 100%;
        background: transparent;
        border: none;
        border-bottom: 1px solid var(--beige);
        padding: 0.5rem 0;
        font-family: var(--font);
        font-size: 0.95rem;
        color: var(--black);
        outline: none;
        resize: none;
        line-height: 1.6;
        transition: border-color 0.2s;
      }
      .text-field textarea:focus { border-bottom-color: var(--black); }

      /* ─── Upload zone ─── */
      .upload-zone {
        border: 2px dashed var(--beige);
        padding: 2.5rem;
        text-align: center;
        cursor: pointer;
        transition: border-color 0.2s, background 0.2s;
        margin-bottom: 1.5rem;
        position: relative;
      }
      .upload-zone:hover, .upload-zone.drag-over { border-color: var(--black); background: rgba(0,0,0,0.02); }
      .upload-zone input[type="file"] { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
      .upload-placeholder p:first-child { font-size: 0.95rem; font-weight: 600; margin-bottom: 0.3rem; }
      .upload-placeholder p:last-child { font-size: 0.8rem; color: var(--gray); }
      .upload-preview { display: none; align-items: center; gap: 1rem; }
      .upload-preview.visible { display: flex; }
      .upload-preview img { width: 80px; height: 80px; object-fit: cover; }
      .upload-preview-info { text-align: left; }
      .upload-preview-name { font-size: 0.85rem; font-weight: 600; margin-bottom: 0.25rem; }
      .btn-remove { background: none; border: none; color: var(--gray); cursor: pointer; font-size: 0.8rem; text-decoration: underline; }
      .btn-remove:hover { color: var(--black); }

      /* ─── Generate button ─── */
      #btn-generate {
        width: 100%;
        background: var(--black);
        color: var(--white);
        border: none;
        padding: 1rem;
        font-family: var(--font);
        font-size: 0.85rem;
        font-weight: 600;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        cursor: pointer;
        transition: opacity 0.2s;
        margin-bottom: 3rem;
      }
      #btn-generate:disabled { opacity: 0.4; cursor: not-allowed; }
      #btn-generate:not(:disabled):hover { opacity: 0.85; }

      /* ─── Results ─── */
      #results-section { margin-bottom: 3rem; display: none; }
      #results-section.visible { display: block; }
      .results-label { margin-bottom: 1rem; }
      .results-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 0.75rem; }
      .result-card { position: relative; background: var(--white); border: 1px solid var(--beige-light); }
      .result-card img, .result-card video { width: 100%; display: block; aspect-ratio: 1; object-fit: cover; }
      .result-card video { aspect-ratio: 9/16; }
      .btn-download {
        display: block;
        width: 100%;
        padding: 0.5rem;
        background: var(--black);
        color: var(--white);
        border: none;
        font-family: var(--font);
        font-size: 0.7rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        cursor: pointer;
        text-transform: uppercase;
      }
      .btn-download:hover { opacity: 0.85; }

      /* ─── History ─── */
      .history-divider { border: none; border-top: 1px solid var(--beige-light); margin-bottom: 2rem; }
      #history-list { display: flex; flex-direction: column; gap: 1rem; }
      .history-card {
        background: var(--white);
        border: 1px solid var(--beige-light);
        padding: 1rem;
        display: grid;
        grid-template-columns: 72px 1fr;
        gap: 1rem;
      }
      .history-thumb { width: 72px; height: 72px; object-fit: cover; }
      .history-meta { min-width: 0; }
      .history-agent { font-size: 0.8rem; font-weight: 600; margin-bottom: 0.2rem; }
      .history-date { font-size: 0.75rem; color: var(--gray); margin-bottom: 0.5rem; }
      .history-status { font-size: 0.75rem; }
      .history-status.pending { color: var(--gray); }
      .history-status.done { color: var(--black); }
      .history-status.error { color: var(--error); }
      .history-outputs { display: flex; gap: 0.4rem; flex-wrap: wrap; margin-top: 0.5rem; }
      .history-outputs img, .history-outputs video { width: 60px; height: 60px; object-fit: cover; cursor: pointer; }
      .history-outputs video { height: 80px; }
      .empty-history { font-size: 0.85rem; color: var(--gray); padding: 2rem 0; }

      /* ─── Loading overlay ─── */
      #loading-overlay {
        position: fixed;
        inset: 0;
        background: rgba(248, 246, 241, 0.9);
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 200;
        gap: 1.5rem;
      }
      #loading-overlay.visible { display: flex; }
      .spinner {
        width: 40px; height: 40px;
        border: 3px solid var(--beige-light);
        border-top-color: var(--black);
        border-radius: 50%;
        animation: spin 0.9s linear infinite;
      }
      @keyframes spin { to { transform: rotate(360deg); } }
      .progress-bar-wrap { width: 240px; height: 3px; background: var(--beige-light); }
      .progress-bar-fill { height: 100%; background: var(--black); width: 0%; transition: width 0.5s ease; }
      .loading-text { font-size: 0.85rem; color: var(--gray); text-align: center; }

      /* ─── Responsive ─── */
      @media (max-width: 600px) {
        .agent-tabs { gap: 0.25rem; }
        .agent-tab { font-size: 0.75rem; padding: 0.4rem 0.7rem; }
        .dash-main { padding: 80px 1rem 3rem; }
      }
    </style>
  </head>
  <body class="state-login">

    <!-- ─── Login View ─── -->
    <div id="login-view">
      <div class="login-box">
        <p class="login-logo">Hawaiian Fruits</p>
        <p class="login-label">Dashboard</p>
        <div class="field">
          <label for="email">Correo</label>
          <input type="email" id="email" autocomplete="email">
        </div>
        <div class="field">
          <label for="password">Contraseña</label>
          <input type="password" id="password" autocomplete="current-password">
        </div>
        <button class="btn-primary" id="btn-login">Entrar</button>
        <p class="error-msg" id="login-error"></p>
      </div>
    </div>

    <!-- ─── Dashboard View ─── -->
    <div id="dashboard-view">
      <header class="dash-header">
        <span class="dash-logo">Hawaiian Fruits</span>
        <div class="dash-user">
          <span class="dash-email" id="user-email"></span>
          <button class="btn-logout" id="btn-logout">Cerrar sesión</button>
        </div>
      </header>

      <main class="dash-main">
        <!-- Agent selector -->
        <p class="section-label">Agente</p>
        <div class="agent-tabs">
          <button class="agent-tab active" data-agent="f6aff53f-f109-4570-a521-42b2beccd596">Product Shot</button>
          <button class="agent-tab" data-agent="d2139dfb-9b3f-4808-8cac-de9ff1a93046">Ads Resizer</button>
          <button class="agent-tab" data-agent="b08f2719-febf-4d11-9229-b0cd3c8213c5">UGC Video</button>
        </div>
        <p class="agent-credits" id="agent-credits">~30 créditos</p>

        <!-- Text input (conditional) -->
        <div class="text-field" id="text-field">
          <label id="text-label">Descripción</label>
          <textarea id="text-input" rows="3" placeholder="Ej: Fondo blanco profesional, enfoque en la textura del producto"></textarea>
        </div>

        <!-- Upload zone -->
        <div class="upload-zone" id="upload-zone">
          <input type="file" id="file-input" accept="image/*">
          <div class="upload-placeholder" id="upload-placeholder">
            <p>Arrastra una foto aquí</p>
            <p>o haz clic para seleccionar</p>
          </div>
          <div class="upload-preview" id="upload-preview">
            <img id="preview-img" src="" alt="preview">
            <div class="upload-preview-info">
              <p class="upload-preview-name" id="preview-name"></p>
              <button class="btn-remove" id="btn-remove-file">Quitar</button>
            </div>
          </div>
        </div>

        <button class="btn-primary" id="btn-generate" disabled>Generar</button>

        <!-- Results of most recent generation -->
        <div id="results-section">
          <p class="section-label results-label">Resultado</p>
          <div class="results-grid" id="results-grid"></div>
        </div>

        <!-- History -->
        <hr class="history-divider">
        <p class="section-label">Generaciones anteriores</p>
        <div id="history-list"></div>
      </main>
    </div>

    <!-- Loading overlay -->
    <div id="loading-overlay">
      <div class="spinner"></div>
      <div class="progress-bar-wrap"><div class="progress-bar-fill" id="progress-bar"></div></div>
      <p class="loading-text">Generando... esto puede tomar entre 1 y 3 minutos</p>
    </div>

    <script>
      // ─── CONFIG — fill these in from Supabase Dashboard → Project Settings → API ───
      const SUPABASE_URL = 'https://YOUR_PROJECT_REF.supabase.co'
      const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY'

      // ─── Agent metadata ───
      const AGENTS = {
        'f6aff53f-f109-4570-a521-42b2beccd596': { name: 'Quick Product Shot', credits: 30, hasText: true, textLabel: 'Descripción', textPlaceholder: 'Ej: Fondo blanco profesional, enfoque en la textura del producto' },
        'd2139dfb-9b3f-4808-8cac-de9ff1a93046': { name: 'Ads Resizer',        credits: 60, hasText: false },
        'b08f2719-febf-4d11-9229-b0cd3c8213c5': { name: 'UGC Video',          credits: 148, hasText: true, textLabel: 'Brief de campaña', textPlaceholder: 'Ej: Video para Instagram dirigido a jóvenes 18-30, tono divertido' },
      }

      // ─── State ───
      const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
      let selectedAgentId = 'f6aff53f-f109-4570-a521-42b2beccd596'
      let selectedFile = null
      let currentUser = null

      // ─── Helpers ───
      function setState(state) { document.body.className = 'state-' + state }
      function el(id) { return document.getElementById(id) }

      function formatDate(iso) {
        const d = new Date(iso)
        return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
          + ', ' + d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
      }

      async function downloadAsset(url, filename) {
        try {
          const res = await fetch(url)
          const blob = await res.blob()
          const a = Object.assign(document.createElement('a'), {
            href: URL.createObjectURL(blob),
            download: filename,
          })
          a.click()
          setTimeout(() => URL.revokeObjectURL(a.href), 1000)
        } catch {
          window.open(url, '_blank')
        }
      }

      function renderOutput(url, index, outputType) {
        const card = document.createElement('div')
        card.className = 'result-card'
        const media = outputType === 'videos'
          ? Object.assign(document.createElement('video'), { src: url, controls: true })
          : Object.assign(document.createElement('img'), { src: url, alt: 'Resultado ' + (index + 1) })
        const btn = document.createElement('button')
        btn.className = 'btn-download'
        btn.textContent = 'Descargar'
        btn.addEventListener('click', () => downloadAsset(url, `hawaiian-${outputType === 'videos' ? 'video' : 'imagen'}-${index + 1}`))
        card.appendChild(media)
        card.appendChild(btn)
        return card
      }

      // ─── Auth ───
      async function checkSession() {
        const { data: { session } } = await supabase.auth.getSession()
        if (session) {
          currentUser = session.user
          el('user-email').textContent = currentUser.email
          setState('dashboard')
          loadHistory()
        } else {
          setState('login')
        }
      }

      el('btn-login').addEventListener('click', async () => {
        const email = el('email').value.trim()
        const password = el('password').value
        el('login-error').textContent = ''
        el('btn-login').disabled = true
        el('btn-login').textContent = 'Entrando...'
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        el('btn-login').disabled = false
        el('btn-login').textContent = 'Entrar'
        if (error) {
          el('login-error').textContent = 'Credenciales incorrectas. Intenta de nuevo.'
          return
        }
        currentUser = data.user
        el('user-email').textContent = currentUser.email
        setState('dashboard')
        loadHistory()
      })

      el('password').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') el('btn-login').click()
      })

      el('btn-logout').addEventListener('click', async () => {
        await supabase.auth.signOut()
        currentUser = null
        selectedFile = null
        resetUpload()
        setState('login')
      })

      // ─── Agent selector ───
      function updateAgentUI() {
        const agent = AGENTS[selectedAgentId]
        el('agent-credits').textContent = `~${agent.credits} créditos`
        el('text-field').style.display = agent.hasText ? '' : 'none'
        if (agent.hasText) {
          el('text-label').textContent = agent.textLabel
          el('text-input').placeholder = agent.textPlaceholder
        }
        updateGenerateBtn()
      }

      document.querySelectorAll('.agent-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('.agent-tab').forEach(t => t.classList.remove('active'))
          tab.classList.add('active')
          selectedAgentId = tab.dataset.agent
          updateAgentUI()
        })
      })

      // ─── Upload zone ───
      function resetUpload() {
        selectedFile = null
        el('upload-placeholder').style.display = ''
        el('upload-preview').classList.remove('visible')
        el('file-input').value = ''
        updateGenerateBtn()
      }

      function setFile(file) {
        selectedFile = file
        el('preview-name').textContent = file.name
        const reader = new FileReader()
        reader.onload = (e) => { el('preview-img').src = e.target.result }
        reader.readAsDataURL(file)
        el('upload-placeholder').style.display = 'none'
        el('upload-preview').classList.add('visible')
        updateGenerateBtn()
      }

      el('file-input').addEventListener('change', (e) => {
        if (e.target.files[0]) setFile(e.target.files[0])
      })

      el('btn-remove-file').addEventListener('click', (e) => {
        e.stopPropagation()
        resetUpload()
      })

      const zone = el('upload-zone')
      zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over') })
      zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'))
      zone.addEventListener('drop', (e) => {
        e.preventDefault()
        zone.classList.remove('drag-over')
        const file = e.dataTransfer.files[0]
        if (file && file.type.startsWith('image/')) setFile(file)
      })

      // ─── Generate button state ───
      function updateGenerateBtn() {
        const agent = AGENTS[selectedAgentId]
        const hasFile = !!selectedFile
        const hasText = !agent.hasText || el('text-input').value.trim().length > 0
        el('btn-generate').disabled = !(hasFile && hasText)
      }

      el('text-input').addEventListener('input', updateGenerateBtn)

      // ─── Generation flow ───
      el('btn-generate').addEventListener('click', async () => {
        const generationId = crypto.randomUUID()
        const agent = AGENTS[selectedAgentId]
        const ext = selectedFile.name.split('.').pop() || 'jpg'
        const storagePath = `${currentUser.id}/${generationId}.${ext}`

        // Show loading
        el('loading-overlay').classList.add('visible')
        el('btn-generate').disabled = true
        el('progress-bar').style.width = '0%'

        try {
          // 1. Upload to Supabase Storage
          const { error: uploadError } = await supabase.storage
            .from('uploads')
            .upload(storagePath, selectedFile, { contentType: selectedFile.type })

          if (uploadError) throw new Error('Error al subir la imagen: ' + uploadError.message)

          // 2. Call start-generation
          const { data: { session } } = await supabase.auth.getSession()
          const startRes = await fetch(`${SUPABASE_URL}/functions/v1/start-generation`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${session.access_token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              generation_id: generationId,
              agent_id: selectedAgentId,
              input_storage_path: storagePath,
              text_input: agent.hasText ? el('text-input').value.trim() : null,
            }),
          })

          if (!startRes.ok) {
            const err = await startRes.json()
            throw new Error(err.error || 'Error al iniciar la generación')
          }

          const { pletor_run_id } = await startRes.json()

          // 3. Poll until done
          await pollUntilDone(pletor_run_id, generationId, agent.outputType)

        } catch (err) {
          el('loading-overlay').classList.remove('visible')
          el('btn-generate').disabled = false
          updateGenerateBtn()
          alert('Error: ' + err.message)
        }
      })

      async function pollUntilDone(runId, generationId, outputType) {
        const { data: { session } } = await supabase.auth.getSession()
        const pollRes = await fetch(
          `${SUPABASE_URL}/functions/v1/poll-generation?run_id=${runId}&generation_id=${generationId}`,
          { headers: { 'Authorization': `Bearer ${session.access_token}` } }
        )

        if (!pollRes.ok) {
          throw new Error('Error al verificar el estado')
        }

        const result = await pollRes.json()

        if (result.status === 'pending') {
          // Update progress bar
          el('progress-bar').style.width = `${Math.round((result.progress || 0) * 100)}%`
          // Poll again in 5 seconds
          await new Promise(resolve => setTimeout(resolve, 5000))
          return pollUntilDone(runId, generationId, outputType)
        }

        if (result.status === 'done') {
          el('loading-overlay').classList.remove('visible')
          el('progress-bar').style.width = '100%'
          showResults(result.output_urls, outputType)
          loadHistory()
          updateGenerateBtn()
          return
        }

        // error
        throw new Error('La generación falló en Pletor')
      }

      function showResults(urls, outputType) {
        const section = el('results-section')
        const grid = el('results-grid')
        grid.innerHTML = ''
        urls.forEach((url, i) => grid.appendChild(renderOutput(url, i, outputType)))
        section.classList.add('visible')
        section.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }

      // ─── History ───
      async function loadHistory() {
        const { data, error } = await supabase
          .from('generations')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50)

        const list = el('history-list')
        list.innerHTML = ''

        if (error || !data || data.length === 0) {
          list.innerHTML = '<p class="empty-history">Aún no tienes generaciones.</p>'
          return
        }

        data.forEach(gen => list.appendChild(renderHistoryCard(gen)))
      }

      function renderHistoryCard(gen) {
        const card = document.createElement('div')
        card.className = 'history-card'
        card.id = 'hist-' + gen.id

        const thumb = document.createElement('img')
        thumb.className = 'history-thumb'
        thumb.src = gen.input_url
        thumb.alt = 'Foto original'

        const meta = document.createElement('div')
        meta.className = 'history-meta'

        const agentName = document.createElement('p')
        agentName.className = 'history-agent'
        agentName.textContent = gen.agent_name

        const date = document.createElement('p')
        date.className = 'history-date'
        date.textContent = formatDate(gen.created_at)

        const status = document.createElement('p')
        status.className = 'history-status ' + gen.status
        status.textContent = gen.status === 'pending' ? 'Generando...' : gen.status === 'done' ? 'Listo' : 'Error'

        meta.appendChild(agentName)
        meta.appendChild(date)
        meta.appendChild(status)

        if (gen.status === 'done' && gen.output_urls.length > 0) {
          const outputs = document.createElement('div')
          outputs.className = 'history-outputs'
          gen.output_urls.slice(0, 4).forEach((url, i) => {
            let media
            if (gen.output_type === 'videos') {
              media = document.createElement('video')
              media.src = url
              media.title = 'Ver video'
            } else {
              media = document.createElement('img')
              media.src = url
              media.alt = 'Output ' + (i + 1)
            }
            media.addEventListener('click', () => downloadAsset(url, `hawaiian-output-${i + 1}`))
            outputs.appendChild(media)
          })
          meta.appendChild(outputs)
        }

        card.appendChild(thumb)
        card.appendChild(meta)
        return card
      }

      // ─── Init ───
      updateAgentUI()
      checkSession()
    </script>
  </body>
  </html>
  ```

- [ ] **Step 2: Fill in Supabase credentials**

  In `dashboard.html`, find these two lines near the bottom and replace the placeholders:
  ```javascript
  const SUPABASE_URL = 'https://YOUR_PROJECT_REF.supabase.co'
  const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY'
  ```
  Use the values you gathered in Task 1 Step 1.

- [ ] **Step 3: Verify login in browser**

  Open `http://localhost:3333/dashboard.html` (or the local server running on port 3333).

  - The login form should appear centered on cream background
  - Enter wrong credentials → should show "Credenciales incorrectas"
  - Enter a valid team email/password from Supabase Auth → should redirect to the dashboard view with the header showing the email

- [ ] **Step 4: Commit**

  ```bash
  git add dashboard.html
  git commit -m "feat: add dashboard login + base shell"
  ```

---

### Task 7: Verify agent selector + upload zone

**Files:**
- Modify: `dashboard.html` (already created — this task is a verification pass)

- [ ] **Step 1: Verify agent tabs**

  In browser with the dashboard logged in:
  - Click "Ads Resizer" tab → text field should **disappear**, credits show "~60 créditos"
  - Click "UGC Video" tab → text field reappears with label "Brief de campaña", credits show "~148 créditos"
  - Click "Product Shot" → label reverts to "Descripción", credits "~30 créditos"

- [ ] **Step 2: Verify upload zone**

  - Click the dashed box → file picker opens, accepts only images
  - Select an image → preview appears with filename and "Quitar" link
  - Click "Quitar" → returns to empty state
  - Drag an image onto the zone → preview appears
  - With "Ads Resizer" selected (no text required) + image selected → "Generar" button becomes enabled
  - With "Product Shot" selected + image but no text → "Generar" button stays **disabled**
  - Add text to the textarea → "Generar" button enables

  No code changes expected here — if behavior is wrong, check the `updateGenerateBtn` function in the script.

---

### Task 8: End-to-end generation test

**Files:** None

- [ ] **Step 1: Create a test user in Supabase**

  Go to Supabase Dashboard → **Authentication → Users → Add user**.
  - Email: use your own email
  - Password: choose a password
  - Click **Create user**.

- [ ] **Step 2: Log in and run a Quick Product Shot generation**

  - Open `http://localhost:3333/dashboard.html`
  - Log in with the test user
  - Select "Product Shot" tab
  - Enter text: `"Fondo blanco, enfoque en las gomitas"`
  - Upload any product photo
  - Click "Generar"

  Expected sequence:
  1. Loading overlay appears with spinner
  2. Progress bar starts advancing every 5 seconds
  3. After ~1-2 minutes, overlay disappears and generated images appear in "Resultado" section
  4. History section shows a new card with the generation

- [ ] **Step 3: Verify DB record was created**

  In Supabase Dashboard → SQL Editor:
  ```sql
  SELECT id, agent_name, status, output_type,
         jsonb_array_length(output_urls) AS num_outputs,
         created_at
  FROM generations
  ORDER BY created_at DESC
  LIMIT 5;
  ```
  Expected: one row with `status = 'done'` and `num_outputs > 0`.

- [ ] **Step 4: Test Ads Resizer**

  - Select "Ads Resizer" tab
  - Upload any image (no text needed)
  - Click "Generar"
  - Expected: 4 images generated (one per format: 16:9, 1:1, 9:16, 3:4)

- [ ] **Step 5: Test download**

  - Click "Descargar" on any result image
  - Expected: file downloads to your Downloads folder

- [ ] **Step 6: Test history persistence**

  - Reload the page → log in again
  - Expected: history section shows previous generations with thumbnails

- [ ] **Step 7: Final commit**

  ```bash
  git add dashboard.html supabase/
  git commit -m "feat: complete Pletor marketing dashboard"
  ```

---

## Supabase CLI quick reference

```bash
# Install
brew install supabase/tap/supabase

# Login & link
supabase login
supabase link --project-ref <ref>

# Deploy functions
supabase functions deploy start-generation --no-verify-jwt
supabase functions deploy poll-generation --no-verify-jwt

# Set secrets
supabase secrets set PLETOR_API_KEY=<key>

# View function logs (useful for debugging)
supabase functions logs start-generation
supabase functions logs poll-generation
```
