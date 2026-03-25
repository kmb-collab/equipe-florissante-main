import { createClient } from "https://esm.sh/@supabase/supabase-js@2.96.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) throw new Error("Non autorisé: header manquant");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Create client with caller's auth to identify them
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    
    const { data: { user: caller }, error: authError } = await userClient.auth.getUser();
    console.log("getUser result:", caller?.id, authError?.message);
    if (authError || !caller) throw new Error("Non autorisé: " + (authError?.message || "no user"));

    // Use service role for admin operations
    const adminClient = createClient(supabaseUrl, serviceKey);

    const { data: callerRole } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", caller.id)
      .eq("role", "super_admin")
      .maybeSingle();

    console.log("Role check:", callerRole);
    if (!callerRole) throw new Error("Seul un super admin peut supprimer des utilisateurs");

    const { user_id } = await req.json();
    if (!user_id) throw new Error("user_id requis");
    if (user_id === caller.id) throw new Error("Vous ne pouvez pas supprimer votre propre compte");

    // Delete user's roles and profile, then auth user
    await adminClient.from("user_roles").delete().eq("user_id", user_id);
    await adminClient.from("profiles").delete().eq("id", user_id);
    const { error } = await adminClient.auth.admin.deleteUser(user_id);
    // Ignore "User not found" - means auth user already gone
    if (error && !error.message.includes("not found")) throw error;

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("delete-user error:", e.message);
    return new Response(JSON.stringify({ error: e.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
