'use client';

import { useActionState } from 'react';
import { loginAction } from './actions';
import type { LoginState } from './actions';

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <form action={formAction} className="post-form">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required defaultValue={state.email} key={state.email} />
      </div>
      <div className="field">
        <label htmlFor="password">Mật khẩu</label>
        <input id="password" name="password" type="password" required />
      </div>
      {state.error && (
        <p role="alert" className="message">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending}>
        Đăng nhập
      </button>
    </form>
  );
}
