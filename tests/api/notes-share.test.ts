import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('@/lib/notes', () => ({
  getNoteById: vi.fn(),
  setNotePublic: vi.fn(),
}));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: vi.fn() } },
}));
vi.mock('next/headers', () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

import { auth } from '@/lib/auth';
import { getNoteById, setNotePublic } from '@/lib/notes';
import { POST } from '@/app/api/notes/[id]/share/route';
import { NextRequest } from 'next/server';

const mockGetSession = vi.mocked(auth.api.getSession);
const mockGetNoteById = vi.mocked(getNoteById);
const mockSetNotePublic = vi.mocked(setNotePublic);

const fakeSession = { user: { id: 'user-1' } };
const fakeNote = {
  id: 'note-1',
  user_id: 'user-1',
  title: 'T',
  content_json: '{}',
  is_public: 0,
  public_slug: null,
  created_at: '2025-01-01T00:00:00.000Z',
  updated_at: '2025-01-01T00:00:00.000Z',
};
const routeCtx = { params: Promise.resolve({ id: 'note-1' }) };

function makeRequest(body: unknown) {
  return new NextRequest('http://localhost/api/notes/note-1/share', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('POST /api/notes/[id]/share', () => {
  it('returns 401 when unauthenticated', async () => {
    mockGetSession.mockResolvedValueOnce(null);
    const res = await POST(makeRequest({ isPublic: true }), routeCtx);
    expect(res.status).toBe(401);
  });

  it('returns 404 when note does not belong to user', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockGetNoteById.mockReturnValueOnce(undefined);
    const res = await POST(makeRequest({ isPublic: true }), routeCtx);
    expect(res.status).toBe(404);
  });

  it('returns 200 and calls setNotePublic(true) when isPublic=true', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockGetNoteById.mockReturnValueOnce(fakeNote);
    const published = { ...fakeNote, is_public: 1, public_slug: 'abcdefgh12345678' };
    mockSetNotePublic.mockReturnValueOnce(published);
    const res = await POST(makeRequest({ isPublic: true }), routeCtx);
    expect(res.status).toBe(200);
    expect(mockSetNotePublic).toHaveBeenCalledWith('user-1', 'note-1', true);
    const json = await res.json();
    expect(json.is_public).toBe(1);
    expect(json.public_slug).toBe('abcdefgh12345678');
  });

  it('returns 200 and calls setNotePublic(false) when isPublic=false', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockGetNoteById.mockReturnValueOnce({ ...fakeNote, is_public: 1 });
    mockSetNotePublic.mockReturnValueOnce(fakeNote);
    const res = await POST(makeRequest({ isPublic: false }), routeCtx);
    expect(res.status).toBe(200);
    expect(mockSetNotePublic).toHaveBeenCalledWith('user-1', 'note-1', false);
  });

  it('coerces truthy values to boolean for isPublic', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockGetNoteById.mockReturnValueOnce(fakeNote);
    mockSetNotePublic.mockReturnValueOnce(fakeNote);
    await POST(makeRequest({ isPublic: 1 }), routeCtx);
    expect(mockSetNotePublic).toHaveBeenCalledWith('user-1', 'note-1', true);
  });
});
