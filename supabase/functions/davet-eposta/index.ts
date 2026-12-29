// Ders Atölyesi · davet-eposta (SQL 89, docs/MIMARI.md 6.82)
// Öğretmen, davet ettiği öğrencinin velisine düzenlediği metni ve yarışmanın tanıtım PDF'ini e-postayla gönderir.
// Velinin adresi tarayıcıya hiç gitmez: ogt_davet_eposta_hazirla (öğretmenin oturumuyla) izni, sınırı ve adresi denetler,
// gönderim kaydını açar; e-posta Resend ile gider; sonucu davet_eposta_sonuc (yalnız service_role) yazar.
//   İstek: POST { davet, konu, metin, pdf (base64, isteğe bağlı), pdf_ad } + Authorization: Bearer <öğretmen oturumu>
// Ortam: RESEND_API_KEY (Resend'in anahtarı), DAVET_GONDEREN (ör. "Ders Atölyesi <davet@alanadi>", Resend'de doğrulanmış alan adı).
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVIS = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANAHTAR = Deno.env.get("RESEND_API_KEY") || "";
const GONDEREN = Deno.env.get("DAVET_GONDEREN") || "";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PDF_EN_COK = 3_000_000; // base64 karakter (~2,2 MB)

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function yanit(govde: unknown, durum = 200) {
  return new Response(JSON.stringify(govde), { status: durum, headers: { ...CORS, "Content-Type": "application/json" } });
}
function kacis(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function htmlGovde(metin: string) {
  // Yalnız bağlantılar tıklanır olur; geri kalanı düz yazı.
  return '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;white-space:pre-wrap">' +
    kacis(metin).replace(/https:\/\/[^\s<]+/g, (u) => '<a href="' + u + '">' + u + "</a>") + "</div>";
}

Deno.serve(async (istek) => {
  if (istek.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (istek.method !== "POST") return yanit({ hata: "Yalnız POST." }, 405);
  const yetki = istek.headers.get("Authorization") || "";
  if (!yetki.startsWith("Bearer ")) return yanit({ hata: "Giriş gerekli." }, 401);
  let g: { davet?: unknown; konu?: unknown; metin?: unknown; pdf?: unknown; pdf_ad?: unknown };
  try { g = await istek.json(); } catch { return yanit({ hata: "Geçersiz istek." }, 400); }
  const davet = typeof g.davet === "string" ? g.davet : "";
  const konu = typeof g.konu === "string" ? g.konu.trim().slice(0, 150) : "";
  const metin = typeof g.metin === "string" ? g.metin.trim() : "";
  const pdf = typeof g.pdf === "string" ? g.pdf : "";
  const pdfAd = (typeof g.pdf_ad === "string" ? g.pdf_ad : "yarisma-tanitim.pdf").replace(/[^\p{L}\p{N}._-]+/gu, "-").slice(0, 80);
  if (!UUID.test(davet)) return yanit({ hata: "Geçersiz davet." }, 400);
  if (konu.length < 3) return yanit({ hata: "Konu yaz." }, 400);
  if (metin.length < 10 || metin.length > 4000) return yanit({ hata: "Mesaj 10 ile 4000 harf arasında olmalı." }, 400);
  if (pdf && (pdf.length > PDF_EN_COK || !/^[A-Za-z0-9+/=]+$/.test(pdf) || !pdf.startsWith("JVBERi"))) return yanit({ hata: "PDF geçersiz ya da çok büyük." }, 400);
  if (!ANAHTAR || !GONDEREN) return yanit({ hata: "E-posta hizmeti henüz kurulmadı." }, 503);

  const kul = createClient(URL_, ANON, { auth: { persistSession: false }, global: { headers: { Authorization: yetki } } });
  const { data: h, error: he } = await kul.rpc("ogt_davet_eposta_hazirla", { p_davet: davet });
  if (he || !h) return yanit({ hata: he?.message || "Gönderilemedi." }, 403);
  const servis = createClient(URL_, SERVIS, { auth: { persistSession: false } });

  const govde: Record<string, unknown> = {
    from: GONDEREN, to: [h.eposta], subject: konu, text: metin, html: htmlGovde(metin),
  };
  if (h.yanit) govde.reply_to = h.yanit;
  if (pdf) govde.attachments = [{ filename: pdfAd.endsWith(".pdf") ? pdfAd : pdfAd + ".pdf", content: pdf }];
  let ok = false, hata = "";
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: "Bearer " + ANAHTAR, "Content-Type": "application/json" }, body: JSON.stringify(govde),
    });
    ok = r.ok;
    if (!ok) hata = "E-posta hizmeti reddetti (" + r.status + "): " + (await r.text()).slice(0, 200);
  } catch (e) { hata = "E-posta hizmetine ulaşılamadı: " + String(e).slice(0, 150); }
  await servis.rpc("davet_eposta_sonuc", { p_id: h.id, p_ok: ok, p_hata: hata || null });
  if (!ok) return yanit({ hata: hata }, 502);
  return yanit({ ok: true });
});
