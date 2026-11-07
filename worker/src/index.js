const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
};

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = env.ALLOWED_ORIGIN || "*";

    const originAllowed =
      allowedOrigin === "*" || origin === allowedOrigin;

    const corsHeaders = {
      "Access-Control-Allow-Origin":
        allowedOrigin === "*" ? "*" : (originAllowed ? origin : "null"),
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };

    if (request.method === "OPTIONS") {
      if (!originAllowed) {
        return new Response("Origin tidak diizinkan.", { status: 403 });
      }

      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    if (request.method !== "POST") {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Metode permintaan tidak diizinkan.",
        }),
        {
          status: 405,
          headers: { ...JSON_HEADERS, ...corsHeaders },
        }
      );
    }

    if (!originAllowed) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Origin tidak diizinkan.",
        }),
        {
          status: 403,
          headers: { ...JSON_HEADERS, ...corsHeaders },
        }
      );
    }

    if (!env.GAS_API_URL) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Konfigurasi backend belum tersedia.",
        }),
        {
          status: 500,
          headers: { ...JSON_HEADERS, ...corsHeaders },
        }
      );
    }

    try {
      const body = await request.json();

      if (!body || typeof body.action !== "string") {
        throw new Error("Format permintaan API tidak valid.");
      }

      const upstream = await fetch(env.GAS_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        redirect: "follow",
      });

      const responseText = await upstream.text();

      return new Response(responseText, {
        status: upstream.ok ? 200 : 502,
        headers: {
          ...JSON_HEADERS,
          ...corsHeaders,
        },
      });
    } catch (error) {
      return new Response(
        JSON.stringify({
          success: false,
          message: error.message || "Gagal menghubungi backend.",
        }),
        {
          status: 500,
          headers: {
            ...JSON_HEADERS,
            ...corsHeaders,
          },
        }
      );
    }
  },
};
