// app/components/HeaderMenu.tsx  (Server Component)
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import { Navigation } from './navigation';

type NavLink = {href: string; labelKey: string; icon: string};

const links: NavLink[] = [
  {href: '/create',  labelKey: 'create',  icon: '/create.png'},
  {href: '/gallery', labelKey: 'gallery', icon: '/gallery.png'},
  {href: '/pricing', labelKey: 'pricing', icon: '/pricing.png'}
];

async function NavLinks({ vertical = false }: { vertical?: boolean }) {
  const t = await getTranslations('nav');
  return (
    <nav className={`flex ${vertical ? 'flex-col gap-6' : 'flex-row gap-8'}`}>
      {links.map(({ href, labelKey, icon }) => (
        <Link
          key={href}
          href={href}
          className='flex items-center rounded-full px-2 py-2 transition-all duration-300 hover:bg-purple-800 hover:px-6'
        >
          <img src={icon} alt={t(labelKey)} className='h-8 w-8 rounded-full' />
          <span className='ml-2 text-sm font-bold text-gray-300'>{t(labelKey)}</span>
        </Link>
      ))}
    </nav>
  );
}

export function HeaderMenu() {
  return (
    <header className='relative flex items-center justify-between'>
      {/* Desktop nav */}
      <div className='hidden md:block'>
        <NavLinks />
      </div>

      {/* Mobile toggle (checkbox hack) */}
      <input id='mobile-menu' type='checkbox' className='peer/mobile hidden' />

      {/* Mobile button */}
      <label
        htmlFor='mobile-menu'
        aria-label='Toggle menu'
        className='cursor-pointer rounded p-2 focus:outline-none focus:ring md:hidden'
      >
        {/* Simple hamburger / close using SVG */}
        <svg className='h-7 w-7 peer-checked/mobile:hidden' viewBox='0 0 24 24' fill='currentColor'>
          <path d='M3 6h18M3 12h18M3 18h18' stroke='currentColor' strokeWidth='2' strokeLinecap='round' />
        </svg>
        <svg className='hidden h-7 w-7 peer-checked/mobile:block' viewBox='0 0 24 24' fill='currentColor'>
          <path d='M6 6l12 12M18 6l-12 12' stroke='currentColor' strokeWidth='2' strokeLinecap='round' />
        </svg>
      </label>

      {/* Mobile drawer */}
      <aside
        className='
          fixed left-0 top-0 z-40 h-full w-64 -translate-x-full bg-black/90
          p-6 transition-transform duration-300
          peer-checked/mobile:translate-x-0
          md:hidden
        '
      >
        <NavLinks vertical />
        <br />
        <Navigation />
      </aside>

      {/* Click-to-close overlay */}
      <label
        htmlFor='mobile-menu'
        className='
          fixed inset-0 z-30 hidden cursor-pointer bg-black/50 peer-checked/mobile:block
          md:hidden
        '
        aria-hidden='true'
      />
    </header>
  );
}
