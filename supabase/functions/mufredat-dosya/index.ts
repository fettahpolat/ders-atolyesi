// Ders Atölyesi · mufredat-dosya (SQL 33, docs/MIMARI.md 6.18.1)
// Öğretmenin Müfredat'ta bir konuya yüklediği resim/video "mufredat" kovasında özeldir. Öğrencinin Supabase hesabı
// olmadığı için tarayıcı dosyayı doğrudan okuyamaz; bu işlev kuralı veritabanına sorar, uygunsa 1 saatlik imzalı
// bağlantı verir. Dosya yolu tarayıcıya hiç gitmez.
//   Öğrenci:   { token, kaynak }  -> ogr_kaynak_dosya(token, kaynak) (jeton süresi, şube öğretmeni, ders, modül)
//   Personel:  { ogrenci, kaynak } + Authorization: Bearer <kullanıcı oturumu> -> ogt_kaynak_dosya (öğrenci görünümü)
// verify_jwt kapalı: öğrencinin oturumu yok; denetimi RPC'ler yapar.
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVIS = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const KOVA = "mufredat";
const SURE = 3600;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function yanit(govde: unknown, durum = 200) {
  return new Response(JSON.stringify(govde), { status: durum, headers: { ...CORS, "Content-Type": "application/json" } });
}

Deno.serve(async (istek) => {
  if (istek.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (istek.method !== "POST") return yanit({ hata: "Yalnız POST." }, 405);
  let g: { token?: unknown; ogrenci?: unknown; kaynak?: unknown };
  try { g = await istek.json(); } catch { return yanit({ hata: "Geçersiz istek." }, 400); }
  const kaynak = typeof g.kaynak === "string" ? g.kaynak : "";
  if (!UUID.test(kaynak)) return yanit({ hata: "Geçersiz kaynak." }, 400);

  const servis = createClient(URL_, SERVIS, { auth: { persistSession: false } });
  let yol: string | null = null;
  if (typeof g.token === "string" && g.token.length >= 16 && g.token.length <= 200) {
    const { data, error } = await servis.rpc("ogr_kaynak_dosya", { p_token: g.token, p_kaynak: kaynak });
    if (error) return yanit({ hata: error.message }, 403);
    yol = data as string;
  } else if (typeof g.ogrenci === "string" && UUID.test(g.ogrenci)) {
    const yetki = istek.headers.get("Authorization") || "";
    if (!yetki.startsWith("Bearer ")) return yanit({ hata: "Giriş gerekli." }, 401);
    const kul = createClient(URL_, ANON, { auth: { persistSession: false }, global: { headers: { Authorization: yetki } } });
    const { data, error } = await kul.rpc("ogt_kaynak_dosya", { p_ogrenci: g.ogrenci, p_kaynak: kaynak });
    if (error) return yanit({ hata: error.message }, 403);
    yol = data as string;
  } else {
    return yanit({ hata: "Giriş gerekli." }, 401);
  }
  if (!yol) return yanit({ hata: "Dosya yok." }, 404);
  const { data: imza, error: ie } = await servis.storage.from(KOVA).createSignedUrl(yol, SURE);
  if (ie || !imza) return yanit({ hata: "Bağlantı oluşturulamadı." }, 500);
  return yanit({ url: imza.signedUrl, sure: SURE });
});
