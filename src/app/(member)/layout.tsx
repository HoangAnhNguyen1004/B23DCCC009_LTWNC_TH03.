import type { ReactNode } from 'react';

export default function MemberLayout({ children }: { children: ReactNode }) {
  return (
    <section>
      <p className="area-note">Khu vực thành viên</p>
      {children}
    </section>
  );
}
