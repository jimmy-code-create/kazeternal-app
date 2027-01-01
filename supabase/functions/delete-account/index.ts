// Permanently deletes the signed-in user's auth account and media.
// Uses the project's service role from Edge Function secrets; never exposed to clients.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: cors });
  try {
    const auth = req.headers.get('Authorization');
    if (!auth?.startsWith('Bearer ')) return Response.json({ error: 'Not authenticated' }, { status: 401, headers: cors });
    const url = Deno.env.get('SUPABASE_URL') as string;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') as string;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') as string;
    const userClient = createClient(url, anonKey, { global: { headers: { Authorization: auth } } });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData.user) return Response.json({ error: 'Invalid session' }, { status: 401, headers: cors });
    const uid = userData.user.id;
    const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });

    // Remove the user's media folders (avatars/files), best effort.
    try {
      const { data: folders } = await admin.storage.from('media').list(uid, { limit: 50 });
      for (const folder of folders ?? []) {
        const { data: objects } = await admin.storage.from('media').list(`${uid}/${folder.name}`, { limit: 200 });
        const paths = (objects ?? []).map((o) => `${uid}/${folder.name}/${o.name}`);
        if (paths.length) await admin.storage.from('media').remove(paths);
      }
    } catch (e) { console.warn('media cleanup skipped', e); }

    const { error: deleteError } = await admin.auth.admin.deleteUser(uid);
    if (deleteError) throw deleteError;
    return Response.json({ deleted: true }, { headers: cors });
  } catch (err) {
    console.error('delete-account error', err);
    return Response.json({ error: 'Account could not be deleted. Try again.' }, { status: 500, headers: cors });
  }
});
