'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';

export default function Header() {
  const { data: session, status, update } = useSession();
  const pathname = usePathname();

  // Đăng nhập bằng Server Action rồi redirect phía client không làm SessionProvider
  // tự tải lại phiên, nên khi đổi trang mà đang "chưa đăng nhập" thì hỏi lại server.
  useEffect(() => {
    if (status === 'unauthenticated') void update();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const user = session?.user;

  return (
    <header className="header">
      <nav className="nav">
        <Link href="/" className="brand">PTIT Found</Link>
        <Link href="/">Trang chủ</Link>
        <Link href="/posts">Tin đăng</Link>
        {user && <Link href="/my-posts">Tin của tôi</Link>}
        {user?.role === 'admin' && <Link href="/admin">Quản trị</Link>}
        <span className="spacer" />
        {status === 'loading' ? null : user ? (
          <>
            <span>
              Xin chào, {user.name} ({user.role})
            </span>
            <button type="button" onClick={() => signOut({ redirectTo: '/' })}>
              Đăng xuất
            </button>
          </>
        ) : (
          <Link href="/login">Đăng nhập</Link>
        )}
      </nav>
    </header>
  );
}
