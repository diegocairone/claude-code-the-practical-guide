'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { signIn, signUp } from '@/lib/auth-client';

type Mode = 'login' | 'register';

export default function AuthForm({ defaultMode }: { defaultMode: Mode }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const mode = (searchParams.get('mode') as Mode | null) ?? defaultMode;
  const isLogin = mode === 'login';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (isLogin) {
      const { error } = await signIn.email({ email, password });
      if (error) {
        setError(error.message ?? 'Sign in failed');
        setLoading(false);
        return;
      }
    } else {
      const { error } = await signUp.email({ email, password, name: email });
      if (error) {
        setError(error.message ?? 'Registration failed');
        setLoading(false);
        return;
      }
    }

    router.push('/dashboard');
  }

  const toggleMode = isLogin ? 'register' : 'login';
  const toggleLabel = isLogin
    ? "Don't have an account? Register"
    : 'Already have an account? Sign in';

  return (
    <div className='flex min-h-screen items-center justify-center bg-background px-4'>
      <div className='w-full max-w-md rounded-lg border border-foreground/10 p-8 shadow-sm'>
        <h1 className='mb-6 text-2xl font-semibold'>{isLogin ? 'Sign in' : 'Create account'}</h1>

        <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
          <div className='flex flex-col gap-1'>
            <label htmlFor='email' className='text-sm font-medium'>
              Email
            </label>
            <input
              id='email'
              type='email'
              required
              autoComplete='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='rounded-md border border-foreground/20 bg-transparent px-3 py-2 text-sm outline-none focus:border-foreground/50 focus:ring-1 focus:ring-foreground/30'
            />
          </div>

          <div className='flex flex-col gap-1'>
            <label htmlFor='password' className='text-sm font-medium'>
              Password
            </label>
            <input
              id='password'
              type='password'
              required
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className='rounded-md border border-foreground/20 bg-transparent px-3 py-2 text-sm outline-none focus:border-foreground/50 focus:ring-1 focus:ring-foreground/30'
            />
          </div>

          {error && <p className='text-sm text-red-500'>{error}</p>}

          <button
            type='submit'
            disabled={loading}
            className='mt-2 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-80 disabled:opacity-50'
          >
            {loading ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className='mt-6 text-center text-sm text-foreground/60'>
          <Link href={`?mode=${toggleMode}`} className='underline hover:text-foreground'>
            {toggleLabel}
          </Link>
        </p>
      </div>
    </div>
  );
}
