'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DeleteNoteButton({ noteId }: { noteId: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  async function handleConfirm() {
    setIsDeleting(true);
    try {
      await fetch(`/api/notes/${noteId}`, { method: 'DELETE' });
      router.push('/dashboard');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <button
        onClick={() => dialogRef.current?.showModal()}
        className='rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-950'
      >
        Delete
      </button>

      <dialog
        ref={dialogRef}
        className='rounded-xl border border-gray-200 p-6 shadow-lg backdrop:bg-black/40 dark:border-gray-700 dark:bg-gray-900 w-full max-w-sm m-auto'
      >
        <h2 className='text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2'>
          Delete note?
        </h2>
        <p className='text-sm text-gray-500 dark:text-gray-400 mb-6'>
          This action cannot be undone.
        </p>
        <div className='flex justify-end gap-3'>
          <button
            onClick={() => dialogRef.current?.close()}
            className='rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isDeleting}
            className='rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50'
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </dialog>
    </>
  );
}
