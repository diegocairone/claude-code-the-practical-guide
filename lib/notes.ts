import { nanoid } from 'nanoid';
import { get, query, run } from './db';

export type Note = {
  id: string;
  user_id: string;
  title: string;
  content_json: string;
  is_public: number;
  public_slug: string | null;
  created_at: string;
  updated_at: string;
};

export function createNote({
  userId,
  title,
  contentJson,
}: {
  userId: string;
  title: string;
  contentJson: string;
}): Note {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  run(
    `INSERT INTO notes (id, user_id, title, content_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, userId, title, contentJson, now, now],
  );

  return get<Note>('SELECT * FROM notes WHERE id = ?', [id])!;
}

export function getNotesByUser(userId: string): Note[] {
  return query<Note>('SELECT * FROM notes WHERE user_id = ? ORDER BY updated_at DESC', [userId]);
}

export function getNoteById(userId: string, noteId: string): Note | undefined {
  return get<Note>('SELECT * FROM notes WHERE id = ? AND user_id = ?', [noteId, userId]);
}

export function updateNote(
  userId: string,
  noteId: string,
  data: { title?: string; contentJson?: string },
): Note | undefined {
  const now = new Date().toISOString();
  if (data.title !== undefined && data.contentJson !== undefined) {
    run(
      'UPDATE notes SET title = ?, content_json = ?, updated_at = ? WHERE id = ? AND user_id = ?',
      [data.title, data.contentJson, now, noteId, userId],
    );
  } else if (data.title !== undefined) {
    run('UPDATE notes SET title = ?, updated_at = ? WHERE id = ? AND user_id = ?', [
      data.title,
      now,
      noteId,
      userId,
    ]);
  } else if (data.contentJson !== undefined) {
    run('UPDATE notes SET content_json = ?, updated_at = ? WHERE id = ? AND user_id = ?', [
      data.contentJson,
      now,
      noteId,
      userId,
    ]);
  }
  return get<Note>('SELECT * FROM notes WHERE id = ? AND user_id = ?', [noteId, userId]);
}

export function deleteNote(userId: string, noteId: string): void {
  run('DELETE FROM notes WHERE id = ? AND user_id = ?', [noteId, userId]);
}

export function setNotePublic(
  userId: string,
  noteId: string,
  isPublic: boolean,
): Note | undefined {
  const slug = isPublic ? nanoid(16) : null;
  run(
    'UPDATE notes SET is_public = ?, public_slug = ?, updated_at = ? WHERE id = ? AND user_id = ?',
    [isPublic ? 1 : 0, slug, new Date().toISOString(), noteId, userId],
  );
  return get<Note>('SELECT * FROM notes WHERE id = ? AND user_id = ?', [noteId, userId]);
}

export function getNoteByPublicSlug(slug: string): Note | undefined {
  return get<Note>('SELECT * FROM notes WHERE public_slug = ? AND is_public = 1', [slug]);
}
