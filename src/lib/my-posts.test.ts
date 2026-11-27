import { beforeEach, describe, expect, it } from 'vitest';
import { generatePosts } from '../data/posts';
import { db } from './db';
import { listMine, parseStatus, resolvePost, submitPost } from './my-posts';

const SV01 = 'sv01@ptit.edu.vn';
const SV02 = 'sv02@ptit.edu.vn';

beforeEach(() => {
  // Đưa dữ liệu về ban đầu, sửa trực tiếp db (không tạo bản sao mới của db).
  db.posts.splice(0, db.posts.length, ...generatePosts(36));
  db.nextPostId = 37;
});

describe('listMine', () => {
  it('sv01 có 27 tin, lần đầu lấy 8 tin với nextCursor 8', () => {
    const page = listMine(SV01, '');
    expect(page.total).toBe(27);
    expect(page.items).toHaveLength(8);
    expect(page.nextCursor).toBe(8);
    expect(page.items.every((p) => p.authorEmail === SV01)).toBe(true);
  });

  it('trang cuối (cursor 24) có 3 tin và nextCursor null', () => {
    const page = listMine(SV01, '', 24);
    expect(page.items).toHaveLength(3);
    expect(page.nextCursor).toBeNull();
  });

  it('lọc pending còn 3 tin; sv02 có 9 tin', () => {
    expect(listMine(SV01, 'pending').total).toBe(3);
    expect(listMine(SV02, '').total).toBe(9);
  });

  it('parseStatus bỏ qua giá trị lạ', () => {
    expect(parseStatus('hidden')).toBe('hidden');
    expect(parseStatus('abc')).toBe('');
    expect(parseStatus(undefined)).toBe('');
  });
});

describe('submitPost', () => {
  it('tạo tin pending, ghép liên hệ vào mô tả và nằm đầu mảng', () => {
    const post = submitPost(SV01, {
      title: 'Mất tai nghe không dây',
      kind: 'Thất lạc',
      category: 'Khác',
      place: 'Thư viện',
      date: '2026-11-10',
      description: 'Tai nghe màu trắng để quên ở tầng 2',
      contactType: 'Zalo',
      contact: '0912345678',
    });
    expect(post.id).toBe(37);
    expect(post.status).toBe('pending');
    expect(post.resolved).toBe(false);
    expect(post.description.endsWith('\nLiên hệ: Zalo 0912345678')).toBe(true);
    expect(db.posts[0]).toBe(post);
    expect(db.nextPostId).toBe(38);
    expect(listMine(SV01, '').total).toBe(28);
  });
});

describe('resolvePost', () => {
  it('trả forbidden, not-found, not-approved và ok đúng trường hợp', () => {
    expect(resolvePost(SV02, 2)).toBe('forbidden');
    expect(resolvePost(SV01, 999)).toBe('not-found');
    expect(resolvePost(SV02, 5)).toBe('not-approved');
    expect(resolvePost(SV01, 6)).toBe('not-approved');
    expect(resolvePost(SV01, 2)).toBe('ok');
    expect(db.posts.find((p) => p.id === 2)?.resolved).toBe(true);
  });
});
