import type { Role } from '../types';

export type Action = 'post:view' | 'post:create' | 'post:resolve' | 'post:moderate';

type Actor = Role | 'guest';

const MATRIX: Record<Actor, readonly Action[]> = {
  guest: ['post:view'],
  member: ['post:view', 'post:create', 'post:resolve'],
  admin: ['post:view', 'post:moderate'],
};

/** role undefined nghĩa là khách (chưa đăng nhập). */
export function can(role: Role | undefined, action: Action): boolean {
  return MATRIX[role ?? 'guest'].includes(action);
}
