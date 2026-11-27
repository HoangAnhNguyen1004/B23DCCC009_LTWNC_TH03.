import { db } from './db';
import type { Kind, Post } from '../types';

export type PostSort = 'date-desc' | 'date-asc';

export interface PostFilters {
  q?: string;
  kind?: Kind | '';
  sort?: PostSort | '';
}

/** Tin công khai: đã duyệt và chưa nhận lại. */
export const isPublic = (p: Post): boolean =>
  p.status === 'approved' && !p.resolved;

/** Danh sách tin công khai, có tìm theo tiêu đề, lọc loại tin, sắp xếp theo ngày. */
export async function loadPostsShift(filters: PostFilters = {}): Promise<Post[]> {
  await new Promise((r) => setTimeout(r, 600));
  const q = filters.q?.trim().toLowerCase() ?? '';
  let list = db.posts.filter(isPublic);
  if (q) list = list.filter((p) => p.title.toLowerCase().includes(q));
  if (filters.kind) list = list.filter((p) => p.kind === filters.kind);
  if (filters.sort === 'date-desc') {
    list = [...list].sort((a, b) => b.date.localeCompare(a.date));
  } else if (filters.sort === 'date-asc') {
    list = [...list].sort((a, b) => a.date.localeCompare(b.date));
  }
  return list;
}

/** Lấy 1 tin công khai theo id; không công khai thì trả undefined. */
export async function getPublicPost(id: number): Promise<Post | undefined> {
  const post = db.posts.find((p) => p.id === id);
  return post && isPublic(post) ? post : undefined;
}

export const parseKind = (v: string | undefined): Kind | '' =>
  v === 'Thất lạc' || v === 'Nhặt được' ? v : '';

export const parseSort = (v: string | undefined): PostSort | '' =>
  v === 'date-desc' || v === 'date-asc' ? v : '';
