import { NextRequest, NextResponse } from 'next/server';

import { getStoryStatus } from '@/features/story/controllers/get-story-status';
import { withCORS } from '@/libs/with-cors';

export const POST = withCORS( async (req: NextRequest) => {
  const { storyId } = await req.json();
  try {
    const status = await getStoryStatus(storyId);
    return NextResponse.json({ status });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? 'Unknown error' }, { status: 500 });
  }
})
