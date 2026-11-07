
const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const configuredOrigins = (env.ALLOWED_ORIGIN || "*")
      .split(",")
      .map(value => value.trim())
      .filter(Boolean);

    const allowAll = configuredOrigins.includes("*");
    const originAllowed =
      allowAll || configuredOrigins.includes(origin);

    const corsHeaders = {
      "Access-Control-Allow-Origin": allowAll
        ? "*"
        : originAllowed ? origin : "",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };

    const jsonResponse = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          ...JSON_HEADERS,
          ...corsHeaders,
        },
      });

    // CORS preflight
    if (request.method === "OPTIONS") {
      if (!originAllowed) {
        return new Response("Origin tidak diizinkan.", {
          status: 403,
        });
      }

      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    // Validasi metode
    if (request.method !== "POST") {
      return jsonResponse({
        success: false,
        message: "Metode permintaan tidak diizinkan.",
      }, 405);
    }

    // Validasi origin
    if (!originAllowed) {
      return jsonResponse({
        success: false,
        message: "Origin tidak diizinkan.",
      }, 403);
    }

    // Validasi konfigurasi backend
    if (!env.GAS_API_URL) {
      return jsonResponse({
        success: false,
        message: "Konfigurasi backend belum tersedia.",
      }, 500);
    }

    try {
      // Membaca permintaan frontend
      const body = await request.json();

      if (
        !body ||
        typeof body.action !== "string" ||
        !body.action.trim()
      ) {
        return jsonResponse({
          success: false,
          message: "Action API tidak valid.",
        }, 400);
      }

      // Meneruskan permintaan ke Google Apps Script
      const upstream = await fetch(env.GAS_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        redirect: "follow",
      });

      const responseText = await upstream.text();

      // Memastikan respons backend berupa JSON
      let responseData;

      try {
        responseData = JSON.parse(responseText);
      } catch {
        return jsonResponse({
          success: false,
          message: "Respons backend bukan JSON yang valid.",
        }, 502);
      }

      // Memastikan format respons sesuai kontrak API
      if (
        !responseData ||
        typeof responseData.success !== "boolean"
      ) {
        return jsonResponse({
          success: false,
          message: "Format respons backend tidak sesuai.",
        }, 502);
      }

      // Mengembalikan respons GAS ke frontend
      return jsonResponse(
        responseData,
        upstream.ok ? 200 : 502
      );

    } catch (error) {
      return jsonResponse({
        success: false,
        message: error.message ||
          "Gagal menghubungi backend.",
      }, 500);
    }
  },
};
