import { auth } from '@/lib/auth';
import { setNotePublic, getNoteById } from '@/lib/notes';
import { headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const note = getNoteById(session.user.id, id);
  if (!note) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const body = await req.json();
  const isPublic = Boolean(body.isPublic);

  const updated = setNotePublic(session.user.id, id, isPublic);
  return NextResponse.json(updated);
}
