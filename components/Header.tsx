import Link from 'next/link';
import HeaderActions from './HeaderActions';

export default function Header() {
  return (
    <header className='sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-950/80'>
      <div className='mx-auto flex h-14 max-w-5xl items-center justify-between px-4'>
        <Link
          href='/dashboard'
          className='text-lg font-semibold tracking-tight text-gray-900 hover:text-gray-600 dark:text-gray-100 dark:hover:text-gray-400'
        >
          NextNotes
        </Link>
        <HeaderActions />
      </div>
    </header>
  );
}
