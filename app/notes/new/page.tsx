import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import NoteForm from '@/components/NoteForm';

export default async function NewNotePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect('/auth/login');

  return (
    <main className='mx-auto max-w-2xl px-4 py-10'>
      <h1 className='mb-8 text-2xl font-bold text-gray-900 dark:text-gray-100'>New note</h1>
      <NoteForm />
    </main>
  );
}
