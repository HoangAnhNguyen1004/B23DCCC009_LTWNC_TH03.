import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Không có quyền', robots: { index: false } };

export default function ForbiddenPage() {
  return (
    <>
      <h1>Bạn không có quyền truy cập trang này</h1>
      <p>
        <Link href="/">Về trang chủ</Link>
      </p>
    </>
  );
}
