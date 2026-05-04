import { auth } from '@/lib/auth';
import { getNoteById } from '@/lib/notes';
import NoteViewer from '@/components/NoteViewer';
import DeleteNoteButton from '@/components/DeleteNoteButton';
import ShareToggle from '@/components/ShareToggle';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect('/auth/login');

  const { id } = await params;
  const note = getNoteById(session.user.id, id);
  if (!note) notFound();

  const doc = JSON.parse(note.content_json);

  return (
    <main className='mx-auto max-w-2xl px-4 py-10'>
      <div className='flex items-start justify-between gap-4 mb-8'>
        <h1 className='text-3xl font-bold text-gray-900 dark:text-gray-100'>{note.title}</h1>
        <div className='flex shrink-0 gap-2'>
          <Link
            href='/dashboard'
            className='rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800'
          >
            ← Notes
          </Link>
          <Link
            href={`/notes/${id}/edit`}
            className='rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800'
          >
            Edit
          </Link>
          <DeleteNoteButton noteId={id} />
        </div>
      </div>
      <NoteViewer doc={doc} />
      <ShareToggle
        noteId={id}
        initialIsPublic={note.is_public === 1}
        initialSlug={note.public_slug}
      />
    </main>
  );
}
