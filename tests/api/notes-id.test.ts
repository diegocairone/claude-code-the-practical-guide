import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('@/lib/notes', () => ({
  getNoteById: vi.fn(),
  updateNote: vi.fn(),
  deleteNote: vi.fn(),
}));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: vi.fn() } },
}));
vi.mock('next/headers', () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

import { auth } from '@/lib/auth';
import { getNoteById, updateNote, deleteNote } from '@/lib/notes';
import { PUT, DELETE } from '@/app/api/notes/[id]/route';

const mockGetSession = vi.mocked(auth.api.getSession);
const mockGetNoteById = vi.mocked(getNoteById);
const mockUpdateNote = vi.mocked(updateNote);
const mockDeleteNote = vi.mocked(deleteNote);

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

function makeRequest(method: string, body?: unknown) {
  return new Request('http://localhost/api/notes/note-1', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('PUT /api/notes/[id]', () => {
  it('returns 401 when unauthenticated', async () => {
    mockGetSession.mockResolvedValueOnce(null);
    const res = await PUT(makeRequest('PUT', { title: 'x', content_json: '{}' }), routeCtx);
    expect(res.status).toBe(401);
  });

  it('returns 404 when note does not belong to user', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockGetNoteById.mockReturnValueOnce(undefined);
    const res = await PUT(makeRequest('PUT', { title: 'x', content_json: '{}' }), routeCtx);
    expect(res.status).toBe(404);
  });

  it('returns 400 when title is empty', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockGetNoteById.mockReturnValueOnce(fakeNote);
    const res = await PUT(makeRequest('PUT', { title: '', content_json: '{}' }), routeCtx);
    expect(res.status).toBe(400);
  });

  it('returns 400 when content_json is missing', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockGetNoteById.mockReturnValueOnce(fakeNote);
    const res = await PUT(makeRequest('PUT', { title: 'Hello' }), routeCtx);
    expect(res.status).toBe(400);
  });

  it('returns 200 with updated note on success', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockGetNoteById.mockReturnValueOnce(fakeNote);
    const updated = { ...fakeNote, title: 'Updated' };
    mockUpdateNote.mockReturnValueOnce(updated);
    const res = await PUT(makeRequest('PUT', { title: 'Updated', content_json: '{}' }), routeCtx);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.title).toBe('Updated');
  });

  it('calls updateNote with trimmed title', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockGetNoteById.mockReturnValueOnce(fakeNote);
    mockUpdateNote.mockReturnValueOnce(fakeNote);
    await PUT(makeRequest('PUT', { title: '  trimmed  ', content_json: '{}' }), routeCtx);
    expect(mockUpdateNote).toHaveBeenCalledWith('user-1', 'note-1', {
      title: 'trimmed',
      contentJson: '{}',
    });
  });
});

describe('DELETE /api/notes/[id]', () => {
  it('returns 401 when unauthenticated', async () => {
    mockGetSession.mockResolvedValueOnce(null);
    const res = await DELETE(makeRequest('DELETE'), routeCtx);
    expect(res.status).toBe(401);
  });

  it('returns 404 when note does not belong to user', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockGetNoteById.mockReturnValueOnce(undefined);
    const res = await DELETE(makeRequest('DELETE'), routeCtx);
    expect(res.status).toBe(404);
  });

  it('returns 204 on success', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockGetNoteById.mockReturnValueOnce(fakeNote);
    const res = await DELETE(makeRequest('DELETE'), routeCtx);
    expect(res.status).toBe(204);
  });

  it('calls deleteNote with userId and noteId', async () => {
    mockGetSession.mockResolvedValueOnce(fakeSession);
    mockGetNoteById.mockReturnValueOnce(fakeNote);
    await DELETE(makeRequest('DELETE'), routeCtx);
    expect(mockDeleteNote).toHaveBeenCalledWith('user-1', 'note-1');
  });
});
