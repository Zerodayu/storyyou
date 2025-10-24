import { NextRequest, NextResponse } from 'next/server';

import { getSessionUser } from '@/features/account/controllers/get-session';
import { createStory } from '@/features/story/controllers/create-story';
import { generateStoryText } from '@/features/story/controllers/generate-story-text';
import { withCORS } from '@/libs/with-cors';

export const POST = withCORS( async (req: NextRequest) => {
  const { storyName, hobbies, userPicture, storyDetail, storyLanguage } = await req.json();
  const user = await getSessionUser();

  let data;

  try {
    data = await createStory({
      user_id: user?.id,
      story_name: storyName,
      hobbies: hobbies,
      user_picture: userPicture,
      story_detail: storyDetail,
      story_lang: storyLanguage,
      story_status: 'pending',
    });

    // do the background job

    // Call the supabase edge function
    generateStoryText({
      storyId: data.id,
      storyName: data.story_name ?? '',
      storyDetail: data.story_detail ?? '',
      hobbies: data.hobbies ?? [],
      storyLanguage,
    });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  } finally {
    return NextResponse.json({ data });
  }
})
