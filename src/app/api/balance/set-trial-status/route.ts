import { NextRequest, NextResponse } from 'next/server';

import { getCustomerTrialStatus } from '@/features/account/controllers/get-balance';
import { setTrialStatus } from '@/features/account/controllers/set-trial-status';
import { setTrialBalance } from '@/features/account/controllers/update-user-balance';
import { withCORS } from '@/libs/with-cors';

export const POST = withCORS( async (req: NextRequest) => {
  const { userId } = await req.json();
  try {
    await setTrialBalance({userId});
    return NextResponse.json({ trialStatus: false });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? 'Unknown error' }, { status: 500 });
  }
})
