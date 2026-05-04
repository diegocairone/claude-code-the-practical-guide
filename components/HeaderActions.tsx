'use client';

import { useSession, signOut } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function HeaderActions() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted || isPending || !session) return null;

  async function handleSignOut() {
    await signOut({
      fetchOptions: { onSuccess: () => router.push('/auth/login') },
    });
  }

  return (
    <button
      onClick={handleSignOut}
      className='rounded-md px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
    >
      Log out
    </button>
  );
}
