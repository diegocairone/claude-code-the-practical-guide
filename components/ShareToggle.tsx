'use client';

import { useState } from 'react';

type Props = {
  noteId: string;
  initialIsPublic: boolean;
  initialSlug: string | null;
};

export default function ShareToggle({ noteId, initialIsPublic, initialSlug }: Props) {
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [slug, setSlug] = useState(initialSlug);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const publicUrl = slug ? `${window.location.origin}/p/${slug}` : null;

  async function toggle() {
    setLoading(true);
    const res = await fetch(`/api/notes/${noteId}/share`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublic: !isPublic }),
    });
    if (res.ok) {
      const note = await res.json();
      setIsPublic(note.is_public === 1);
      setSlug(note.public_slug);
    }
    setLoading(false);
  }

  async function copyLink() {
    if (!publicUrl) return;
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className='mt-8 rounded-lg border border-gray-200 dark:border-gray-700 p-4'>
      <div className='flex items-center justify-between'>
        <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>Public sharing</span>
        <button
          onClick={toggle}
          disabled={loading}
          aria-pressed={isPublic}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 ${
            isPublic ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
              isPublic ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {isPublic && publicUrl && (
        <div className='mt-3 flex items-center gap-2'>
          <input
            readOnly
            value={publicUrl}
            className='flex-1 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 font-mono'
          />
          <button
            onClick={copyLink}
            className='shrink-0 rounded border border-gray-300 dark:border-gray-600 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500'
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      )}
    </div>
  );
}
