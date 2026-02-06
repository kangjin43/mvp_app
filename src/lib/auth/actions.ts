'use server';

import { revalidatePath } from 'next/cache';
import { getServerSupabaseClient } from './supabase';

export async function loginWithEmailAction(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  if (!email) {
    return;
  }

  const supabase = getServerSupabaseClient();
  await supabase.auth.signInWithOtp({ email });
  revalidatePath('/dashboard');
}

export async function logoutAction() {
  const supabase = getServerSupabaseClient();
  await supabase.auth.signOut();
  revalidatePath('/dashboard');
}
