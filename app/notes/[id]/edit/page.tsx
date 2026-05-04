import { auth } from '@/lib/auth';
import { getNoteById } from '@/lib/notes';
import NoteForm from '@/components/NoteForm';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';

export default async function EditNotePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect('/auth/login');

  const { id } = await params;
  const note = getNoteById(session.user.id, id);
  if (!note) notFound();

  return (
    <main className='mx-auto max-w-2xl px-4 py-10'>
      <h1 className='mb-8 text-2xl font-bold text-gray-900 dark:text-gray-100'>Edit note</h1>
      <NoteForm noteId={note.id} initialTitle={note.title} initialContentJson={note.content_json} />
    </main>
  );
}
