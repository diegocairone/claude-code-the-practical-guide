import { auth } from '@/lib/auth';
import { getNotesByUser } from '@/lib/notes';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect('/auth/login');

  const notes = getNotesByUser(session.user.id);

  return (
    <main className='mx-auto max-w-2xl px-4 py-10'>
      <div className='flex items-center justify-between mb-6'>
        <h1 className='text-2xl font-bold text-gray-900 dark:text-gray-100'>My notes</h1>
        <Link
          href='/notes/new'
          className='rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
        >
          New note
        </Link>
      </div>

      {notes.length === 0 ? (
        <p className='text-gray-500 dark:text-gray-400 text-sm'>
          No notes yet. Create your first one!
        </p>
      ) : (
        <ul className='space-y-2'>
          {notes.map((note) => (
            <li key={note.id}>
              <Link
                href={`/notes/${note.id}`}
                className='flex items-center justify-between rounded-lg border border-gray-200 dark:border-gray-700 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors'
              >
                <span className='font-medium text-gray-900 dark:text-gray-100 truncate'>
                  {note.title}
                </span>
                <span className='ml-4 shrink-0 text-xs text-gray-400 dark:text-gray-500'>
                  {new Date(note.updated_at).toLocaleDateString()}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
