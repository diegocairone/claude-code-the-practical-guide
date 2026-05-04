import { getNoteByPublicSlug } from '@/lib/notes';
import NoteViewer from '@/components/NoteViewer';
import { notFound } from 'next/navigation';

export default async function PublicNotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = getNoteByPublicSlug(slug);
  if (!note) notFound();

  const doc = JSON.parse(note.content_json);

  return (
    <main className='mx-auto max-w-2xl px-4 py-10'>
      <h1 className='text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8'>{note.title}</h1>
      <NoteViewer doc={doc} />
    </main>
  );
}
