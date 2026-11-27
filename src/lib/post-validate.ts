import { CATEGORIES, KINDS, PLACES } from '../data/posts';

export interface PostInput {
  title: string; kind: string; category: string; place: string;
  date: string; description: string;
  contactType: string; contact: string;
}
export type PostErrors = Partial<Record<keyof PostInput, string>>;
export interface PostFormState {
  errors: PostErrors;          // lỗi từng ô
  values: Partial<PostInput>;  // giá trị đã nhập, để hiện lại khi có lỗi
  message?: string;            // thông báo chung (thành công hoặc lỗi từ server)
  ok?: boolean;                // true nếu message là thông báo thành công
}

export const CONTACT_TYPES = ['Zalo', 'SĐT', 'Email'] as const;

const FIELDS: (keyof PostInput)[] = [
  'title', 'kind', 'category', 'place', 'date', 'description', 'contactType', 'contact',
];

type RawInput = FormData | Record<string, unknown>;

const readField = (raw: RawInput, key: string): string | undefined => {
  const v = raw instanceof FormData ? raw.get(key) : raw[key];
  return typeof v === 'string' ? v : undefined;
};

/** Đổi object/FormData thành PostInput; thiếu trường → '' (riêng contactType → 'Zalo'). */
export function toPostInput(raw: RawInput): PostInput {
  const out = {} as PostInput;
  for (const key of FIELDS) {
    out[key] = readField(raw, key) ?? (key === 'contactType' ? 'Zalo' : '');
  }
  return out;
}

const pad = (n: number): string => String(n).padStart(2, '0');

/** Ngày hôm nay dạng YYYY-MM-DD. */
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const isValidIsoDate = (s: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
};

const PHONE_RE = /^0\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateContact = (type: string, value: string): string | undefined => {
  switch (type) {
    case 'Zalo':
      return PHONE_RE.test(value) ? undefined : 'Số Zalo gồm 10 chữ số, bắt đầu bằng 0';
    case 'SĐT':
      return PHONE_RE.test(value) ? undefined : 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0';
    case 'Email':
      return EMAIL_RE.test(value) ? undefined : 'Email không hợp lệ';
    default:
      return 'Hãy chọn loại liên hệ';
  }
};

/** Nơi duy nhất giữ quy tắc kiểm tra tin đăng. Trả object rỗng nghĩa là hợp lệ. */
export function validatePost(input: PostInput): PostErrors {
  const errors: PostErrors = {};

  const title = input.title.trim();
  if (title.length < 5) errors.title = 'Tiêu đề tối thiểu 5 ký tự';
  else if (title.length > 80) errors.title = 'Tiêu đề tối đa 80 ký tự';

  if (!(KINDS as string[]).includes(input.kind)) errors.kind = 'Hãy chọn loại tin';
  if (!(CATEGORIES as string[]).includes(input.category)) errors.category = 'Hãy chọn danh mục';
  if (!(PLACES as string[]).includes(input.place)) errors.place = 'Hãy chọn địa điểm';

  if (!isValidIsoDate(input.date)) errors.date = 'Hãy chọn ngày';
  else if (input.date.localeCompare(today()) > 0) errors.date = 'Ngày không được ở tương lai';

  if (input.description.trim().length < 20) errors.description = 'Mô tả tối thiểu 20 ký tự';

  const contactError = validateContact(input.contactType, input.contact.trim());
  if (contactError) errors.contact = contactError;

  return errors;
}
