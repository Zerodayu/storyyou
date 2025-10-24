'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';

export type UiStory = { id: string; story_name: string };

export default function ResponsiveStoriesLayout({ stories, children }: { stories: UiStory[]; children: ReactNode }) {
  const pathname = usePathname();

  const isViewingStory = /^\/story\/[^/]+\/view\/?$/.test(pathname ?? '');
  const activeId = pathname?.match(/^\/story\/([^/]+)\/view/)?.[1];

  const t = useTranslations();

  return (
    <div className='min-h-[50vh] md:flex'>
      {/* Left Sidebar (List) */}
      <aside className={['p-4 md:w-1/5 md:max-w-sm', isViewingStory ? 'hidden md:block' : 'block'].join(' ')}>
        <h2 className='mb-6 mt-8 text-xl font-bold'>{t('storyPage.yourStories')}</h2>
        <ul className='space-y-2'>
          {stories.map((story) => {
            const href = `/story/${story.id}/view`;
            const isActive = story.id === activeId;
            return (
              <li key={story.id}>
                <Link
                  href={href}
                  className={[
                    'block rounded p-2 hover:bg-purple-500',
                    isActive ? 'bg-purple-600 text-white' : 'text-white',
                  ].join(' ')}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {story.story_name}
                </Link>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Right Preview Area */}
      <main className={['flex-1 p-6', isViewingStory ? 'block' : 'hidden', 'md:block'].join(' ')}>
        <div className='mb-4 md:hidden'>
          <Link href='/story' className='underline'>
            {`← ${t('storyPage.backToStories')}`}
          </Link>
        </div>
        {children}
      </main>
    </div>
  );
}
