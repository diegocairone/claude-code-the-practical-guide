import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('@/lib/notes', () => ({ createNote: vi.fn() }));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: vi.fn() } },
}));
vi.mock('next/headers', () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

import { auth } from '@/lib/auth';
import { createNote } from '@/lib/notes';
import { POST } from '@/app/api/notes/route';

const mockGetSession = vi.mocked(auth.api.getSession);
const mockCreateNote = vi.mocked(createNote);

const fakeSession = { user: { id: 'user-1', email: 'a@b.com' } };
const fakeNote = {
  id: 'note-1',
  user_id: 'user-1',
  title: 'My Note',
  content_json: '{}',
  is_public: 0,
  public_slug: null,
  created_at: '2025-01-01T00:00:00.000Z',
  updated_at: '2025-01-01T00:00:00.000Z',
};

function makeRequest(body: unknown) {
  return new Request('http://localhost/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('POST /api/notes', () => {
  it('returns 401 when no session', async () => {
    mockGetSession.mockResolvedValueOnce(null);
    const res = await POST(makeRequest({ title: 'x', content_json: '{}' }));
    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.error).toBe('Unauthorized');
  });

  it('returns 400 when title is missing', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    const res = await POST(makeRequest({ content_json: '{}' }));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toContain('Title');
  });

  it('returns 400 when title is empty string', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    const res = await POST(makeRequest({ title: '', content_json: '{}' }));
    expect(res.status).toBe(400);
  });

  it('returns 400 when title is whitespace only', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    const res = await POST(makeRequest({ title: '   ', content_json: '{}' }));
    expect(res.status).toBe(400);
  });

  it('returns 400 when content_json is missing', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    const res = await POST(makeRequest({ title: 'Hello' }));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toContain('content_json');
  });

  it('returns 201 with the created note on success', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockCreateNote.mockReturnValueOnce(fakeNote);
    const res = await POST(makeRequest({ title: 'My Note', content_json: '{}' }));
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.id).toBe('note-1');
    expect(json.title).toBe('My Note');
  });

  it('calls createNote with correct userId and trimmed title', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockCreateNote.mockReturnValueOnce(fakeNote);
    await POST(makeRequest({ title: '  padded  ', content_json: '{}' }));
    expect(mockCreateNote).toHaveBeenCalledWith({
      userId: 'user-1',
      title: 'padded',
      contentJson: '{}',
    });
  });
});
