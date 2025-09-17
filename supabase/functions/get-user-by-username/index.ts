import { createClient } from 'npm:@supabase/supabase-js@2.39.7';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { username } = await req.json();

    if (!username) {
      throw new Error('Username is required');
    }

    // Create Supabase admin client
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Step 1: Get user from public.users
    const { data: publicUser, error: publicUserError } = await supabaseAdmin
      .from('users')
      .select('id, email')
      .eq('username', username.toLowerCase().trim())
      .maybeSingle();

    if (publicUserError) throw publicUserError;
    if (!publicUser?.email) throw new Error('User not found');

    // Step 2: Check auth.users for existing entry
    const { data: { users: authUsers }, error: authUserError } = await supabaseAdmin.auth.admin.listUsers({
      filter: {
        email: publicUser.email
      }
    });

    if (authUserError) throw authUserError;

    // Step 3: Compare and Reconcile
    if (authUsers?.length) {
      const authUser = authUsers[0];
      
      // If IDs don't match, update the auth user's ID
      if (authUser.id !== publicUser.id) {
        // First, delete the mismatched auth user
        await supabaseAdmin.auth.admin.deleteUser(authUser.id);
        
        // Then create new auth user with correct ID
        const { error: createError } = await supabaseAdmin.auth.admin.createUser({
          email: publicUser.email,
          email_confirm: true,
          user_metadata: { username: username.toLowerCase().trim() },
          id: publicUser.id
        });

        if (createError) throw createError;
      }
    } else {
      // No auth user found, create new one
      const { error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: publicUser.email,
        email_confirm: true,
        user_metadata: { username: username.toLowerCase().trim() },
        id: publicUser.id
      });

      if (createError) throw createError;
    }

    return new Response(
      JSON.stringify({ email: publicUser.email }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});