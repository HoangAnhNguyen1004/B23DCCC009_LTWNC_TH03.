'use server';

import { AuthError } from 'next-auth';
import { signIn } from '@/auth';

export interface LoginState {
  error?: string;
  email?: string;
}

/** Chỉ chấp nhận đường dẫn nội bộ để tránh open redirect. */
const safeCallback = (v: FormDataEntryValue | null): string =>
  typeof v === 'string' && v.startsWith('/') && !v.startsWith('//') ? v : '/my-posts';

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '');
  try {
    await signIn('credentials', {
      email,
      password: String(formData.get('password') ?? ''),
      redirectTo: safeCallback(formData.get('callbackUrl')),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: 'Email hoặc mật khẩu không đúng', email };
    }
    // redirect() của Next.js hoạt động bằng cách ném exception → phải ném lại.
    throw error;
  }
  return {};
}
