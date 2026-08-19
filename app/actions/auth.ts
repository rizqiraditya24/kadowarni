"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";

export async function signUp(email: string, password: string) {
  const admin = createAdminClient();
  const supabase = await createClient();

  const cleanEmail = email.trim().toLowerCase();

  // 1. Create confirmed user using Admin API (skips email confirmation requirement)
  const { error: adminError } = await admin.auth.admin.createUser({
    email: cleanEmail,
    password,
    email_confirm: true,
  });

  if (adminError) {
    const msg = adminError.message.toLowerCase();
    if (msg.includes("already") || msg.includes("registered") || msg.includes("exists")) {
      return { error: "Email ini sudah terdaftar. Silakan masuk menggunakan akunmu." };
    }

    // If admin creation had another error, fallback to standard signUp
    const { error: signUpError } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
    });

    if (signUpError) {
      return { error: signUpError.message };
    }
  }

  // 2. Immediately sign in the user to establish session cookies
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (signInError) {
    return { error: signInError.message };
  }

  // 3. Redirect directly to dashboard
  redirect("/dashboard");
}

export async function signIn(email: string, password: string) {
  const supabase = await createClient();
  const cleanEmail = email.trim().toLowerCase();

  let { error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  // If user was created without email confirmation previously, auto-confirm and retry
  if (error && (error.message.toLowerCase().includes("not confirmed") || error.message.toLowerCase().includes("unconfirmed"))) {
    try {
      const admin = createAdminClient();
      const { data: usersData } = await admin.auth.admin.listUsers();
      const existingUser = usersData?.users?.find(
        (u) => u.email?.toLowerCase() === cleanEmail
      );

      if (existingUser) {
        await admin.auth.admin.updateUserById(existingUser.id, {
          email_confirm: true,
        });

        // Retry sign in after confirmation
        const retry = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        error = retry.error;
      }
    } catch {
      // Ignore admin retry error and use original error
    }
  }

  if (error) {
    return { error: error.message || "Email atau password salah." };
  }

  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
