import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { USERS } from '@/data/users';
import { formatDate } from '@/lib/format';
import { getPublicPost, loadPostsShift } from '@/lib/posts';

const SITE = 'http://localhost:3000';

// ISR: trang tĩnh, sau 30 giây request kế tiếp sẽ kích hoạt render lại ở nền.
export const revalidate = 30;

type Params = Promise<{ id: string }>;

// SSG: chỉ sinh sẵn 10 tin công khai đầu tiên; các tin khác render khi có request đầu tiên.
export async function generateStaticParams(): Promise<{ id: string }[]> {
  const posts = await loadPostsShift();
  return posts.slice(0, 10).map((p) => ({ id: String(p.id) }));
}

const findPost = async (id: string) => {
  const n = Number(id);
  return Number.isInteger(n) ? getPublicPost(n) : undefined;
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const post = await findPost(id);
  if (!post) return { title: 'Không tìm thấy tin đăng' };
  const title = `${post.title} – ${post.place}`;
  return {
    title,
    description: post.description,
    openGraph: { title, description: post.description },
  };
}

export default async function PostDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const post = await findPost(id);
  if (!post) notFound();

  const author = USERS.find((u) => u.email === post.authorEmail)?.name ?? post.authorEmail;
  const updatedAt = new Date().toLocaleTimeString('vi-VN', {
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Tin đăng', item: `${SITE}/posts` },
      { '@type': 'ListItem', position: 3, name: post.title, item: `${SITE}/posts/${post.id}` },
    ],
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <h1>{post.title}</h1>
      <p>Loại tin: {post.kind}</p>
      <p>Danh mục: {post.category}</p>
      <p>Địa điểm: {post.place}</p>
      <p>Ngày: {formatDate(post.date)}</p>
      <p>Người đăng: {author}</p>
      <p className="description">{post.description}</p>
      <p className="muted">Cập nhật lúc: {updatedAt}</p>
    </article>
  );
}
