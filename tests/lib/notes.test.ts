import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('@/lib/db', () => ({
  query: vi.fn(),
  get: vi.fn(),
  run: vi.fn(),
}));

import { query, get, run } from '@/lib/db';
import {
  createNote,
  getNotesByUser,
  getNoteById,
  updateNote,
  deleteNote,
  setNotePublic,
  getNoteByPublicSlug,
} from '@/lib/notes';

const mockGet = vi.mocked(get);
const mockQuery = vi.mocked(query);
const mockRun = vi.mocked(run);

const fakeNote = {
  id: 'note-1',
  user_id: 'user-1',
  title: 'Hello',
  content_json: '{}',
  is_public: 0,
  public_slug: null,
  created_at: '2025-01-01T00:00:00.000Z',
  updated_at: '2025-01-01T00:00:00.000Z',
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('createNote', () => {
  it('calls run with INSERT SQL and returns the created note', () => {
    mockGet.mockReturnValueOnce(fakeNote);
    const result = createNote({ userId: 'user-1', title: 'Hello', contentJson: '{}' });
    expect(mockRun).toHaveBeenCalledOnce();
    expect(mockRun.mock.calls[0][0]).toContain('INSERT INTO notes');
    expect(mockGet).toHaveBeenCalledWith('SELECT * FROM notes WHERE id = ?', expect.any(Array));
    expect(result).toEqual(fakeNote);
  });

  it('passes userId, title, and contentJson to the INSERT', () => {
    mockGet.mockReturnValueOnce(fakeNote);
    createNote({ userId: 'user-1', title: 'Hello', contentJson: '{"type":"doc"}' });
    const params = mockRun.mock.calls[0][1] as unknown[];
    expect(params).toContain('user-1');
    expect(params).toContain('Hello');
    expect(params).toContain('{"type":"doc"}');
  });
});

describe('getNotesByUser', () => {
  it('returns notes ordered by updated_at DESC', () => {
    mockQuery.mockReturnValueOnce([fakeNote]);
    const result = getNotesByUser('user-1');
    expect(mockQuery.mock.calls[0][0]).toContain('ORDER BY updated_at DESC');
    expect(result).toEqual([fakeNote]);
  });

  it('filters by user_id', () => {
    mockQuery.mockReturnValueOnce([]);
    getNotesByUser('user-1');
    const params = mockQuery.mock.calls[0][1] as unknown[];
    expect(params).toContain('user-1');
  });
});

describe('getNoteById', () => {
  it('returns the note when found', () => {
    mockGet.mockReturnValueOnce(fakeNote);
    expect(getNoteById('user-1', 'note-1')).toEqual(fakeNote);
  });

  it('returns undefined when not found', () => {
    mockGet.mockReturnValueOnce(undefined);
    expect(getNoteById('user-1', 'missing')).toBeUndefined();
  });

  it('passes noteId and userId as params', () => {
    mockGet.mockReturnValueOnce(fakeNote);
    getNoteById('user-1', 'note-1');
    const params = mockGet.mock.calls[0][1] as unknown[];
    expect(params).toContain('note-1');
    expect(params).toContain('user-1');
  });
});

describe('updateNote', () => {
  it('updates both title and content_json when both provided', () => {
    mockGet.mockReturnValueOnce({ ...fakeNote, title: 'New', content_json: '{"x":1}' });
    updateNote('user-1', 'note-1', { title: 'New', contentJson: '{"x":1}' });
    const sql = mockRun.mock.calls[0][0] as string;
    expect(sql).toContain('title = ?');
    expect(sql).toContain('content_json = ?');
  });

  it('updates only title when contentJson is omitted', () => {
    mockGet.mockReturnValueOnce({ ...fakeNote, title: 'New' });
    updateNote('user-1', 'note-1', { title: 'New' });
    const sql = mockRun.mock.calls[0][0] as string;
    expect(sql).toContain('title = ?');
    expect(sql).not.toContain('content_json');
  });

  it('updates only content_json when title is omitted', () => {
    mockGet.mockReturnValueOnce({ ...fakeNote, content_json: '{"y":2}' });
    updateNote('user-1', 'note-1', { contentJson: '{"y":2}' });
    const sql = mockRun.mock.calls[0][0] as string;
    expect(sql).toContain('content_json = ?');
    expect(sql).not.toContain('title = ?');
  });

  it('returns undefined when note not found after update', () => {
    mockGet.mockReturnValueOnce(undefined);
    const result = updateNote('user-1', 'note-1', { title: 'New' });
    expect(result).toBeUndefined();
  });
});

describe('deleteNote', () => {
  it('calls run with DELETE SQL', () => {
    deleteNote('user-1', 'note-1');
    expect(mockRun.mock.calls[0][0]).toContain('DELETE FROM notes');
  });

  it('passes noteId and userId as params', () => {
    deleteNote('user-1', 'note-1');
    const params = mockRun.mock.calls[0][1] as unknown[];
    expect(params).toContain('note-1');
    expect(params).toContain('user-1');
  });
});

describe('setNotePublic', () => {
  it('sets is_public=1 and generates a 16-char slug when isPublic=true', () => {
    mockGet.mockReturnValueOnce({ ...fakeNote, is_public: 1, public_slug: 'abcdefgh12345678' });
    const result = setNotePublic('user-1', 'note-1', true);
    const params = mockRun.mock.calls[0][1] as unknown[];
    expect(params[0]).toBe(1);
    expect(typeof params[1]).toBe('string');
    expect((params[1] as string).length).toBe(16);
    expect(result?.is_public).toBe(1);
  });

  it('sets is_public=0 and null slug when isPublic=false', () => {
    mockGet.mockReturnValueOnce({ ...fakeNote, is_public: 0, public_slug: null });
    setNotePublic('user-1', 'note-1', false);
    const params = mockRun.mock.calls[0][1] as unknown[];
    expect(params[0]).toBe(0);
    expect(params[1]).toBeNull();
  });
});

describe('getNoteByPublicSlug', () => {
  it('returns the note for a valid public slug', () => {
    const publicNote = { ...fakeNote, is_public: 1, public_slug: 'myslug12345678ab' };
    mockGet.mockReturnValueOnce(publicNote);
    const result = getNoteByPublicSlug('myslug12345678ab');
    expect(mockGet.mock.calls[0][0]).toContain('is_public = 1');
    expect(result?.public_slug).toBe('myslug12345678ab');
  });

  it('returns undefined for an unknown slug', () => {
    mockGet.mockReturnValueOnce(undefined);
    expect(getNoteByPublicSlug('no-such-slug')).toBeUndefined();
  });

  it('passes the slug as a param', () => {
    mockGet.mockReturnValueOnce(undefined);
    getNoteByPublicSlug('test-slug-123456');
    const params = mockGet.mock.calls[0][1] as unknown[];
    expect(params).toContain('test-slug-123456');
  });
});
