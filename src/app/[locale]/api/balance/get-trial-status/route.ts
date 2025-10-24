import { NextRequest, NextResponse } from 'next/server';

import { getCustomerTrialStatus } from '@/features/account/controllers/get-balance';
import { withCORS } from '@/libs/with-cors';

export const POST = withCORS( async (req: NextRequest) => {
  const { userId } = await req.json();
  try {
    const trialStatus = await getCustomerTrialStatus({userId});
    return NextResponse.json({ trialStatus });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? 'Unknown error' }, { status: 500 });
  }
})
