import { auth } from '@/lib/auth';
import { createNote } from '@/lib/notes';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { title, content_json } = body;

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return NextResponse.json({ error: 'Title is required' }, { status: 400 });
  }
  if (!content_json || typeof content_json !== 'string') {
    return NextResponse.json({ error: 'content_json is required' }, { status: 400 });
  }

  const note = createNote({
    userId: session.user.id,
    title: title.trim(),
    contentJson: content_json,
  });

  return NextResponse.json(note, { status: 201 });
}
