'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import EditorToolbar from './EditorToolbar';

type Props = {
  noteId?: string;
  initialTitle?: string;
  initialContentJson?: string;
};

export default function NoteForm({ noteId, initialTitle, initialContentJson }: Props) {
  const [title, setTitle] = useState(initialTitle ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit],
    content: initialContentJson ? JSON.parse(initialContentJson) : '',
    editorProps: {
      attributes: {
        class:
          'min-h-[240px] px-4 py-3 focus:outline-none prose prose-sm max-w-none dark:prose-invert',
        'aria-label': 'Note content',
        'aria-required': 'true',
      },
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editor) return;
    setError(null);

    const content_json = JSON.stringify(editor.getJSON());
    const isEdit = !!noteId;

    setIsSubmitting(true);
    try {
      const res = await fetch(isEdit ? `/api/notes/${noteId}` : '/api/notes', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content_json }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? 'Something went wrong');
        return;
      }

      const note = await res.json();
      router.push(`/notes/${note.id}`);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className='flex flex-col gap-6' noValidate>
      <div className='flex flex-col gap-1.5'>
        <label htmlFor='title' className='text-sm font-medium text-gray-700 dark:text-gray-300'>
          Title
        </label>
        <input
          id='title'
          type='text'
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder='Untitled note'
          required
          aria-required='true'
          className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100'
        />
      </div>

      <div className='flex flex-col gap-1.5'>
        <span id='content-label' className='text-sm font-medium text-gray-700 dark:text-gray-300'>
          Content
        </span>
        <div
          role='textbox'
          aria-labelledby='content-label'
          className='rounded-lg border border-gray-300 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900'
        >
          <EditorToolbar editor={editor} />
          <EditorContent editor={editor} />
        </div>
      </div>

      {error && (
        <p role='alert' className='text-sm text-red-600 dark:text-red-400'>
          {error}
        </p>
      )}

      <div className='flex gap-3'>
        <button
          type='submit'
          disabled={isSubmitting || !title.trim()}
          className='rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
        >
          {isSubmitting ? 'Saving…' : 'Save note'}
        </button>
        <button
          type='button'
          onClick={() => router.back()}
          className='rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
