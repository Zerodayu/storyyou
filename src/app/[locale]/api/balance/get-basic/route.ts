import { NextRequest, NextResponse } from 'next/server';

import { getCustomerBasicBalance } from '@/features/account/controllers/get-balance';
import { withCORS } from '@/libs/with-cors';

export const POST = withCORS( async (req: NextRequest) => {
  const { userId } = await req.json();
  try {
    const balance = await getCustomerBasicBalance({userId});
    return NextResponse.json({ balance });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? 'Unknown error' }, { status: 500 });
  }
})
