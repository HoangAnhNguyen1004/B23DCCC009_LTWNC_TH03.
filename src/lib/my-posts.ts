import { db } from './db';
import type { Post, PostStatus } from '../types';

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
