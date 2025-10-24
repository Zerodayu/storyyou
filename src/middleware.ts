import { type NextRequest, type NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';

import { updateSession } from '@/libs/supabase/supabase-middleware-client';

import { routing } from './i18n/routing';

const handleI18n = createMiddleware(routing);

export async function middleware(request: NextRequest) {
  const response = handleI18n(request) as NextResponse;
  return await updateSession(request, response);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    '/((?!_next|api|.*\\..*).*)'
  ],
};
