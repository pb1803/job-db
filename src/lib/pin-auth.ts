'use server';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { checkRateLimit } from '@/lib/rate-limit';

function getClientIp(): string {
  // In serverless, we use a fallback since real IP isn't always available
  return 'global';
}

export async function pinLoginAction(pin: string): Promise<{ error?: string }> {
  if (!/^\d{6}$/.test(pin)) {
    return { error: 'Incorrect PIN.' };
  }

  const ip = getClientIp();
  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    const minutes = Math.ceil((rateLimit.retryAfterMs ?? 0) / 60000);
    return { error: `Too many attempts. Try again in ${minutes} minute${minutes > 1 ? 's' : ''}.` };
  }

  const correctPin = process.env.APP_PIN;
  const supabaseEmail = process.env.SUPABASE_USER_EMAIL;
  const supabasePassword = process.env.SUPABASE_USER_PASSWORD;

  if (!correctPin || !supabaseEmail || !supabasePassword) {
    return { error: 'Server configuration error.' };
  }

  if (pin !== correctPin) {
    return { error: 'Incorrect PIN.' };
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from Server Component — ignore
          }
        },
      },
    }
  );

  const { error } = await supabase.auth.signInWithPassword({
    email: supabaseEmail,
    password: supabasePassword,
  });

  if (error) {
    return { error: 'Incorrect PIN.' };
  }

  redirect('/');
}
