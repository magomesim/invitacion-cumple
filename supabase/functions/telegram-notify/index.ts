import "@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

export default {
  async fetch(req: Request) {

    if (req.method === "OPTIONS") {
      return new Response("ok", {
        headers: corsHeaders,
      });
    }

    try {

      const { nombre, asistencia } = await req.json();

      const token = Deno.env.get("TELEGRAM_BOT_TOKEN");
      const chatId = Deno.env.get("TELEGRAM_CHAT_ID");

      const mensaje =
`🎉 Nueva respuesta a la invitación

👤 ${nombre}

${asistencia === "Sí" ? "✅ Asistirá" : "❌ No asistirá"}`;

      const telegram = await fetch(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            chat_id: chatId,
            text: mensaje
          })
        }
      );

      const resultado = await telegram.json();

      return new Response(JSON.stringify(resultado), {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });

    } catch (e) {

      return new Response(
        JSON.stringify({
          error: String(e),
        }),
        {
          status: 500,
          headers: corsHeaders,
        }
      );

    }

  }
};