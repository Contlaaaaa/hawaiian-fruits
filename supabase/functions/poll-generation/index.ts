import { createClient } from "jsr:@supabase/supabase-js@2";

const PLETOR_BASE = "https://api.pletor.ai/api/public/v1";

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

  const url = new URL(req.url);
  const run_id = url.searchParams.get("run_id");
  const generation_id = url.searchParams.get("generation_id");

  if (!run_id || !generation_id) {
    return Response.json({ error: "Missing run_id or generation_id" }, { status: 400 });
  }

  const PLETOR_API_KEY = Deno.env.get("PLETOR_API_KEY")!;

  // Poll Pletor run status
  const runRes = await fetch(`${PLETOR_BASE}/runs/${run_id}`, {
    headers: { "X-Api-Key": PLETOR_API_KEY },
  });

  if (!runRes.ok) {
    return Response.json({ error: "Failed to poll Pletor run" }, { status: 500 });
  }

  const runData = await runRes.json();

  if (runData.status === "in_progress" || runData.status === "pending") {
    const progress = runData.progress ?? 0;
    return Response.json(
      { status: "pending", progress },
      { headers: { "Access-Control-Allow-Origin": "*" } }
    );
  }

  if (runData.status === "failed") {
    await supabase
      .from("generations")
      .update({ status: "error" })
      .eq("id", generation_id)
      .eq("user_id", user.id);

    return Response.json(
      { status: "error" },
      { headers: { "Access-Control-Allow-Origin": "*" } }
    );
  }

  if (runData.status === "completed") {
    // Collect all output asset_ids from all result nodes
    const allAssetIds: string[] = [];
    for (const result of runData.results ?? []) {
      const assetIds: string[] = result?.value?.asset_ids ?? [];
      allAssetIds.push(...assetIds);
    }

    // Determine output type from first result (check if video)
    // Fetch each asset to get its permanent URL
    const outputUrls: string[] = [];
    let output_type = "images";

    for (const assetId of allAssetIds) {
      const assetRes = await fetch(`${PLETOR_BASE}/assets/${assetId}`, {
        headers: { "X-Api-Key": PLETOR_API_KEY },
      });

      if (!assetRes.ok) continue;

      const assetData = await assetRes.json();

      // Videos have a `url` field; images have `large_url`
      if (assetData.url && assetData.url.match(/\.(mp4|mov|webm)/i)) {
        outputUrls.push(assetData.url);
        output_type = "videos";
      } else if (assetData.large_url) {
        outputUrls.push(assetData.large_url);
      } else if (assetData.url) {
        outputUrls.push(assetData.url);
      }
    }

    await supabase
      .from("generations")
      .update({ status: "done", output_urls: outputUrls, output_type })
      .eq("id", generation_id)
      .eq("user_id", user.id);

    return Response.json(
      { status: "done", output_urls: outputUrls, output_type },
      { headers: { "Access-Control-Allow-Origin": "*" } }
    );
  }

  return Response.json(
    { status: "pending", progress: 0 },
    { headers: { "Access-Control-Allow-Origin": "*" } }
  );
});
