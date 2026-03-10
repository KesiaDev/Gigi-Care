/**
 * Account Deletion Service – removes user account and all related data
 * Required for Google Play Store compliance
 * Handles both pet sitter and tutor accounts
 */
import { supabase } from "@/integrations/supabase/client";

export async function deleteUserAccount(): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  const email = user.email?.toLowerCase().trim();

  // 1. Pet sitter: full deletion (pets, visits, etc. via CASCADE)
  const { data: ps } = await supabase
    .from("petsitters")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (ps) {
    await supabase.from("sitter_settings").delete().eq("key", "default");
    await supabase.from("petsitters").delete().eq("id", ps.id);
  } else if (email) {
    // 2. Tutor: clean up tutor-specific data (best-effort; RLS may restrict some)
    try {
      await supabase.from("pets").update({ tutor_email: null } as any).ilike("tutor_email", email);
    } catch {}
    try {
      await supabase.from("tutors").delete().ilike("email", email);
    } catch {}
    try {
      await supabase.from("visit_ratings").delete().ilike("tutor_email", email);
    } catch {}
    try {
      await supabase.from("fcm_tokens").delete().eq("user_email", email);
    } catch {}
  }

  // 3. Global cleanup
  await supabase.from("user_roles").delete().eq("user_id", user.id);
  await supabase.from("profiles").delete().eq("user_id", user.id);

  // 4. Delete auth user
  const { error } = await supabase.auth.deleteUser();
  if (error) throw error;
}
