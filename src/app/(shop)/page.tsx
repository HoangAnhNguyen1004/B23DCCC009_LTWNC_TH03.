import Link from 'next/link';
import { loadPostsShift } from '@/lib/posts';

// SSG: không đọc cookie/searchParams nên được sinh sẵn HTML tĩnh khi build.
// Dữ liệu đổi → Server Action gọi revalidatePath('/') để làm mới ngay.
export default async function HomePage() {
  const posts = await loadPostsShift();
  return (
    <>
      <h1>PTIT Found – Tìm đồ thất lạc</h1>
      <p>{posts.length} tin đang hiển thị</p>
      <p>
        <Link href="/posts">Xem tất cả tin</Link>
      </p>
    </>
  );
}
