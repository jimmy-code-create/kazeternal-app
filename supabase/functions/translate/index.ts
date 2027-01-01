// Kazeternal Bridge — secure translation proxy.
// Keeps the original message untouched and calls MyMemory from the server.
// Optional secret: TRANSLATION_CONTACT_EMAIL (raises the free daily quota).
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const SUPPORTED: Record<string, string> = {
  'zh-CN': 'zh-CN', 'zh-TW': 'zh-TW', en: 'en-GB', hi: 'hi', ja: 'ja-JP', ko: 'ko',
  es: 'es-ES', fr: 'fr-FR', de: 'de-DE', pt: 'pt-PT', ar: 'ar', id: 'id-ID',
};

function detectSource(text: string): string {
  if (/[\u4e00-\u9fff]/.test(text)) return 'zh-CN';
  if (/[\u3040-\u30ff]/.test(text)) return 'ja';
  if (/[\uac00-\ud7af]/.test(text)) return 'ko';
  if (/[\u0900-\u097f]/.test(text)) return 'hi';
  if (/[\u0600-\u06ff]/.test(text)) return 'ar';
  return 'en';
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: cors });
  try {
    const auth = req.headers.get('Authorization');
    if (!auth || !auth.startsWith('Bearer ')) {
      return Response.json({ error: 'Not authenticated' }, { status: 401, headers: cors });
    }
    // Verify the access token is a real project user, not just an anon key.
    const supabaseUrl = Deno.env.get('SUPABASE_URL') as string;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') as string;
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { Authorization: auth, apikey: anonKey } });
    if (!userRes.ok) return Response.json({ error: 'Invalid session' }, { status: 401, headers: cors });
    const user = await userRes.json();
    if (!user?.id) return Response.json({ error: 'Invalid session' }, { status: 401, headers: cors });

    const body = await req.json().catch(() => ({}));
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const targetLang = typeof body.target === 'string' ? body.target : 'en';
    if (!text) return Response.json({ error: 'Text is required' }, { status: 400, headers: cors });
    if (text.length > 2000) return Response.json({ error: 'Text is too long to translate' }, { status: 400, headers: cors });
    const target = SUPPORTED[targetLang] || SUPPORTED[targetLang.slice(0, 2)] || 'en-GB';
    const source = detectSource(text);
    if (source.slice(0, 2) === target.slice(0, 2)) {
      return Response.json({ translation: text, source, target, sameLanguage: true }, { headers: cors });
    }
    const url = new URL('https://api.mymemory.translated.net/get');
    url.searchParams.set('q', text);
    url.searchParams.set('langpair', `${source}|${target}`);
    const contact = Deno.env.get('TRANSLATION_CONTACT_EMAIL');
    if (contact) url.searchParams.set('de', contact);
    const res = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
    if (!res.ok) return Response.json({ error: 'Translation service is unavailable' }, { status: 502, headers: cors });
    const data = await res.json();
    const translated = data?.responseData?.translatedText;
    if (!translated || typeof translated !== 'string' || /^MYMEMORY WARNING/i.test(translated)) {
      return Response.json({ error: 'Translation quota reached. Try again later.' }, { status: 429, headers: cors });
    }
    return Response.json({ translation: translated, source, target, provider: 'MyMemory' }, { headers: cors });
  } catch (err) {
    console.error('translate error', err);
    return Response.json({ error: 'Translation failed' }, { status: 500, headers: cors });
  }
});
