import { NextRequest, NextResponse } from 'next/server';

import { generateStoryImages } from '@/features/story/controllers/generate-story-images';
import { withCORS } from '@/libs/with-cors';

export const POST = withCORS( async (req: NextRequest) => {
  console.log('🚗Received request to generate images');
  const { storyId } = await req.json();
  console.log('Received storyId:', storyId);
  try {
    const results = await generateStoryImages({ storyId });

    console.log('ImageGeneration Start:', results)

    return NextResponse.json({ message: 'Story images generation started.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? 'Unknown error' }, { status: 500 });
  }
})
