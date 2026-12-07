const DEFAULT_STATE = {
  raceState: "IDLE",
  lightsStage: 0,
  winner: 0,
  lane1: { status: "READY", reactionMs: 0, realStartDelayMs: 0, sector1Ms: 0, sector2Ms: 0, sector3Ms: 0, totalTrackMs: 0, totalRaceMs: 0 },
  lane2: { status: "READY", reactionMs: 0, realStartDelayMs: 0, sector1Ms: 0, sector2Ms: 0, sector3Ms: 0, totalTrackMs: 0, totalRaceMs: 0 }
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/race") {
      if (request.method === "GET") {
        const data = await env.RACE_KV.get("current_race");
        return new Response(data || JSON.stringify(DEFAULT_STATE), {
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      if (request.method === "POST") {
        const authHeader = request.headers.get("Authorization");
        const expectedToken = env.API_SECRET || "track-secret-123";

        if (authHeader !== `Bearer ${expectedToken}`) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
        }

        try {
          const payload = await request.json();
          await env.RACE_KV.put("current_race", JSON.stringify(payload));
          return new Response(JSON.stringify({ ok: true }), {
            headers: { "Content-Type": "application/json" }
          });
        } catch (err) {
          return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
        }
      }

      return new Response("Method Not Allowed", { status: 405 });
    }

    // Serve static assets (index.html) for all other paths
    return env.ASSETS.fetch(request);
  }
};
