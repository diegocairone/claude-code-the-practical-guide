import { auth } from '@/lib/auth';
import { deleteNote, getNoteById, updateNote } from '@/lib/notes';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const existing = getNoteById(session.user.id, id);
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const body = await request.json();
  const { title, content_json } = body;

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return NextResponse.json({ error: 'Title is required' }, { status: 400 });
  }
  if (!content_json || typeof content_json !== 'string') {
    return NextResponse.json({ error: 'content_json is required' }, { status: 400 });
  }

  const note = updateNote(session.user.id, id, {
    title: title.trim(),
    contentJson: content_json,
  });

  return NextResponse.json(note);
}

export async function DELETE(_request: Request, { params }: Params) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const existing = getNoteById(session.user.id, id);
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  deleteNote(session.user.id, id);
  return new NextResponse(null, { status: 204 });
}
