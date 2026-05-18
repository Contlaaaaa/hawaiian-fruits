import { createClient } from "jsr:@supabase/supabase-js@2";

const PLETOR_BASE = "https://api.pletor.ai/api/public/v1";

// Agent input node mappings
const AGENT_INPUTS: Record<string, { textNodeId?: string; imageNodeId: string }> = {
  "f6aff53f-f109-4570-a521-42b2beccd596": {
    textNodeId: "1c2960bb-b385-4581-9580-49f629ae03a0",
    imageNodeId: "3a94961e-cf55-4c1c-88e3-ba7c31c29a01",
  },
  "d2139dfb-9b3f-4808-8cac-de9ff1a93046": {
    imageNodeId: "8a92f335-7807-4839-aa7b-a9f052526af2",
  },
  "b08f2719-febf-4d11-9229-b0cd3c8213c5": {
    textNodeId: "afa77833-9995-487b-bbf7-5628d32081ec",
    imageNodeId: "be95f029-a89e-4356-ab1f-5785e7fac3f3",
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, content-type",
      },
    });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser(
    authHeader.replace("Bearer ", "")
  );
  if (authError || !user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { generation_id, agent_id, agent_name, input_storage_path, text_input } = await req.json();

  const nodeMap = AGENT_INPUTS[agent_id];
  if (!nodeMap) {
    return Response.json({ error: "Unknown agent" }, { status: 400 });
  }

  const PLETOR_API_KEY = Deno.env.get("PLETOR_API_KEY")!;

  // Download image from Supabase Storage
  const { data: fileData, error: downloadError } = await supabase.storage
    .from("uploads")
    .download(input_storage_path.replace("uploads/", ""));

  if (downloadError || !fileData) {
    return Response.json({ error: "Failed to download image from storage" }, { status: 500 });
  }

  // Upload image to Pletor
  const formData = new FormData();
  formData.append("file", fileData, "image.jpg");

  const uploadRes = await fetch(`${PLETOR_BASE}/assets/upload/`, {
    method: "POST",
    headers: { "X-Api-Key": PLETOR_API_KEY },
    body: formData,
  });

  if (!uploadRes.ok) {
    const err = await uploadRes.text();
    console.error("Pletor upload error:", err);
    return Response.json({ error: "Failed to upload image to Pletor" }, { status: 500 });
  }

  const uploadData = await uploadRes.json();
  const pletor_asset_id = uploadData.id;

  // Build inputs array
  const inputs: Array<{ id: string; value: unknown }> = [
    { id: nodeMap.imageNodeId, value: { asset_ids: [pletor_asset_id] } },
  ];
  if (nodeMap.textNodeId && text_input) {
    inputs.push({ id: nodeMap.textNodeId, value: text_input });
  }

  // Create run in Pletor
  const runRes = await fetch(`${PLETOR_BASE}/runs/`, {
    method: "POST",
    headers: {
      "X-Api-Key": PLETOR_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ agent_id, inputs }),
  });

  if (!runRes.ok) {
    const err = await runRes.text();
    console.error("Pletor run error:", err);
    return Response.json({ error: "Failed to create Pletor run" }, { status: 500 });
  }

  const runData = await runRes.json();
  const pletor_run_id = runData.id;

  // Get public URL of the uploaded image in Supabase Storage
  const { data: publicUrlData } = supabase.storage
    .from("uploads")
    .getPublicUrl(input_storage_path.replace("uploads/", ""));

  // Insert generation record
  const { error: insertError } = await supabase.from("generations").insert({
    id: generation_id,
    user_id: user.id,
    agent_id,
    agent_name,
    input_url: publicUrlData.publicUrl,
    text_input: text_input || null,
    pletor_run_id,
    status: "pending",
  });

  if (insertError) {
    console.error("DB insert error:", insertError);
    return Response.json({ error: "Failed to save generation" }, { status: 500 });
  }

  return Response.json(
    { generation_id, pletor_run_id },
    { headers: { "Access-Control-Allow-Origin": "*" } }
  );
});
