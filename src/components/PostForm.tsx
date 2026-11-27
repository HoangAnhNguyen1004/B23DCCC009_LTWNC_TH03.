'use client';

import { useActionState } from 'react';
import { CATEGORIES, KINDS, PLACES } from '@/data/posts';
import { CONTACT_TYPES } from '@/lib/post-validate';
import type { PostErrors, PostFormState, PostInput } from '@/lib/post-validate';

export type PostFormAction = (prev: PostFormState, formData: FormData) => Promise<PostFormState>;

interface PostFormProps {
  action: PostFormAction;
}

interface LocalState {
  result: PostFormState;
  /** Tăng mỗi lần gửi: dùng làm key cho <form> để dựng lại các ô với defaultValue mới. */
  round: number;
}

const initialState: PostFormState = { errors: {}, values: {} };

function FieldError({ name, errors }: { name: keyof PostInput; errors: PostErrors }) {
  const msg = errors[name];
  return msg ? (
    <p role="alert" id={`${name}-error`} className="error">
      {msg}
    </p>
  ) : null;
}

export default function PostForm({ action }: PostFormProps) {
  const [state, formAction, pending] = useActionState<LocalState, FormData>(
    async (prev, formData) => ({
      result: await action(prev.result, formData),
      round: prev.round + 1,
    }),
    { result: initialState, round: 0 },
  );

  const { errors, values, message, ok } = state.result;
  const describedBy = (name: keyof PostInput): string | undefined =>
    errors[name] ? `${name}-error` : undefined;

  return (
    <form key={state.round} action={formAction} className="post-form" noValidate>
      <h2>Đăng tin mới</h2>

      <div className="field">
        <label htmlFor="title">Tiêu đề</label>
        <input
          id="title"
          name="title"
          defaultValue={values.title ?? ''}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={describedBy('title')}
        />
        <FieldError name="title" errors={errors} />
      </div>

      <div className="field">
        <label htmlFor="kind">Loại tin</label>
        <select
          id="kind"
          name="kind"
          defaultValue={values.kind ?? ''}
          aria-invalid={Boolean(errors.kind)}
          aria-describedby={describedBy('kind')}
        >
          <option value="">-- Chọn --</option>
          {KINDS.map((k) => (
            <option key={k} value={k}>{k}</option>
          ))}
        </select>
        <FieldError name="kind" errors={errors} />
      </div>

      <div className="field">
        <label htmlFor="category">Danh mục</label>
        <select
          id="category"
          name="category"
          defaultValue={values.category ?? ''}
          aria-invalid={Boolean(errors.category)}
          aria-describedby={describedBy('category')}
        >
          <option value="">-- Chọn --</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <FieldError name="category" errors={errors} />
      </div>

      <div className="field">
        <label htmlFor="place">Địa điểm</label>
        <select
          id="place"
          name="place"
          defaultValue={values.place ?? ''}
          aria-invalid={Boolean(errors.place)}
          aria-describedby={describedBy('place')}
        >
          <option value="">-- Chọn --</option>
          {PLACES.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <FieldError name="place" errors={errors} />
      </div>

      <div className="field">
        <label htmlFor="date">Ngày</label>
        <input
          id="date"
          name="date"
          type="date"
          defaultValue={values.date ?? ''}
          aria-invalid={Boolean(errors.date)}
          aria-describedby={describedBy('date')}
        />
        <FieldError name="date" errors={errors} />
      </div>

      <div className="field">
        <label htmlFor="description">Mô tả</label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={values.description ?? ''}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={describedBy('description')}
        />
        <FieldError name="description" errors={errors} />
      </div>

      <div className="field">
        <label htmlFor="contactType">Loại liên hệ</label>
        <select
          id="contactType"
          name="contactType"
          defaultValue={values.contactType ?? 'Zalo'}
          aria-invalid={Boolean(errors.contactType)}
          aria-describedby={describedBy('contactType')}
        >
          {CONTACT_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <FieldError name="contactType" errors={errors} />
      </div>

      <div className="field">
        <label htmlFor="contact">Thông tin liên hệ</label>
        <input
          id="contact"
          name="contact"
          defaultValue={values.contact ?? ''}
          aria-invalid={Boolean(errors.contact)}
          aria-describedby={describedBy('contact')}
        />
        <FieldError name="contact" errors={errors} />
      </div>

      <button type="submit" disabled={pending}>
        Đăng tin
      </button>

      {message && (
        <p role="status" className={ok ? 'message ok' : 'message'}>
          {message}
        </p>
      )}
    </form>
  );
}
