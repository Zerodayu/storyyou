import { NextRequest, NextResponse } from 'next/server';

import { getCustomerBasicBalance, getCustomerHobbyBalance,getCustomerProBalance } from '@/features/account/controllers/get-balance';
import { withCORS } from '@/libs/with-cors';

export const POST = withCORS( async (req: NextRequest) => {
  const { userId } = await req.json();
  try {
    const basic = await getCustomerBasicBalance({userId});
    const pro = await getCustomerProBalance({userId});
    const hobby = await getCustomerHobbyBalance({userId});

    const total = basic + pro + hobby;
    return NextResponse.json({ balance: total });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? 'Unknown error' }, { status: 500 });
  }
})
