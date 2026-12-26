import { createClient } from '@supabase/supabase-js';

// One time budget for everything a client does, including the library's own retries.
// Once it is spent, answer 599 without calling Supabase: the library retries 500-504 but not 599, so it stops.
function limitedFetch(): typeof fetch {
  const deadline = Date.now() + Number(process.env.SUPABASE_TIMEOUT_MS || 8000);
  return async (input, init) => {
    const left = deadline - Date.now();
    if (left <= 0) {
      return new Response('{"code":"request_timeout"}', { status: 599, headers: { 'content-type': 'application/json' } });
    }
    const limit = AbortSignal.timeout(left);
    return fetch(input, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, limit]) : limit });
  };
}

// The public (anon) key only. Row Level Security stays in force; never use the service role key here.
export function supabase(accessToken?: string) {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) throw new Error('Set SUPABASE_URL and SUPABASE_ANON_KEY');
  // A new client per request, so one user's session can never leak into another's.
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: limitedFetch(),
      ...(accessToken && { headers: { Authorization: `Bearer ${accessToken}` } }),
    },
  });
}
