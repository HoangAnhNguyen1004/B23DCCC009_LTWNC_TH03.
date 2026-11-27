import { db } from './db';
import type { PostInput } from './post-validate';
import type { Category, Kind, Place, Post, PostStatus } from '../types';

export interface MinePage {
  items: Post[];
  nextCursor: number | null;
  total: number;
}

/** Chỉ nhận pending / approved / hidden; giá trị khác coi như không lọc (''). */
export function parseStatus(v: unknown): PostStatus | '' {
  return v === 'pending' || v === 'approved' || v === 'hidden' ? v : '';
}

/** Tin của chính người đó (mọi trạng thái), lấy `size` tin từ vị trí `cursor`. */
export function listMine(
  email: string,
  status: PostStatus | '',
  cursor = 0,
  size = 8,
): MinePage {
  const all = db.posts.filter(
    (p) => p.authorEmail === email && (status === '' || p.status === status),
  );
  const items = all.slice(cursor, cursor + size);
  const end = cursor + items.length;
  return { items, nextCursor: end < all.length ? end : null, total: all.length };
}

/** Tạo tin mới trạng thái pending, thêm vào đầu mảng. Input phải đã qua validatePost. */
export function submitPost(email: string, input: PostInput): Post {
  const post: Post = {
    id: db.nextPostId++,
    title: input.title.trim(),
    kind: input.kind as Kind,
    category: input.category as Category,
    place: input.place as Place,
    date: input.date,
    description: `${input.description.trim()}\nLiên hệ: ${input.contactType} ${input.contact.trim()}`,
    authorEmail: email,
    status: 'pending',
    resolved: false,
  };
  db.posts.unshift(post);
  return post;
}

export type ResolveResult = 'ok' | 'not-found' | 'forbidden' | 'not-approved';

/** Đánh dấu tin của mình là đã nhận lại. */
export function resolvePost(email: string, id: number): ResolveResult {
  const post = db.posts.find((p) => p.id === id);
  if (!post) return 'not-found';
  if (post.authorEmail !== email) return 'forbidden';
  if (post.status !== 'approved') return 'not-approved';
  post.resolved = true;
  return 'ok';
}

export type ModerateStatus = 'approved' | 'hidden';
export type ModerateResult = 'ok' | 'not-found' | 'not-pending';

/** Duyệt hoặc ẩn tin; chỉ đổi tin đang pending. */
export function moderate(id: number, status: ModerateStatus): ModerateResult {
  const post = db.posts.find((p) => p.id === id);
  if (!post) return 'not-found';
  if (post.status !== 'pending') return 'not-pending';
  post.status = status;
  return 'ok';
}

export function countByStatus(): Record<PostStatus, number> {
  const counts: Record<PostStatus, number> = { pending: 0, approved: 0, hidden: 0 };
  for (const p of db.posts) counts[p.status]++;
  return counts;
}

export function listPending(): Post[] {
  return db.posts.filter((p) => p.status === 'pending');
}
