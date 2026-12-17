export async function GET(): Promise<Response> {
  const hasSupabaseUrl = Boolean(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL);

  return Response.json(
    {
      status: 'ok',
      service: 'card-pick-saas',
      supabaseConfigured: hasSupabaseUrl,
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  );
}
