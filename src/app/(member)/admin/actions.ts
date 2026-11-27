'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { moderate } from '@/lib/my-posts';
import type { ModerateStatus } from '@/lib/my-posts';
import { can } from '@/lib/permissions';

/** Server Action là endpoint công khai → tự kiểm tra quyền bên trong. */
export async function moderatePost(id: number, status: ModerateStatus): Promise<void> {
  const session = await auth();
  if (!can(session?.user?.role, 'post:moderate')) {
    throw new Error('Không có quyền');
  }
  if (status !== 'approved' && status !== 'hidden') {
    throw new Error('Trạng thái không hợp lệ');
  }
  if (moderate(id, status) !== 'ok') return;

  revalidatePath('/admin');
  revalidatePath('/posts');
  revalidatePath('/');
  revalidatePath(`/posts/${id}`);
}
