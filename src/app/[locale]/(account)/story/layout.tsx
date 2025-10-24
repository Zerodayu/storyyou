import { ReactNode } from 'react';

import { getStories } from '@/features/story/controllers/get-stories';

import ResponsiveStoriesLayout, { UiStory } from './responsive-stories-layout';

export default async function StoriesLayout({ children }: { children: ReactNode }) {
  const raw = await getStories();

  // Keep only stories with a concrete string id and normalize the name.
  const stories: UiStory[] = (Array.isArray(raw) ? raw : [])
    .filter((s): s is { id: string; story_name?: string | null } => typeof s?.id === 'string' && s.id.length > 0)
    .map((s) => ({
      id: s.id, // now guaranteed string
      story_name: s.story_name?.trim() || 'Unnamed story',
    }));

  return <ResponsiveStoriesLayout stories={stories}>{children}</ResponsiveStoriesLayout>;
}
