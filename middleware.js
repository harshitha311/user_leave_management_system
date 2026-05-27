import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request) {
  const token = request.cookies.get('token')?.value;
  const path = request.nextUrl.pathname;

  // Public pages that don't require authentication
  const publicPaths = [
    '/login',
    '/loginForm',
    '/user/signinpage',  // <-- allow sign-in page
    '/user/register',    // <-- allow register page
    '/',
  ];

  // Allow public pages without token
  if (publicPaths.includes(path)) {
    return NextResponse.next();
  }

  // Allow Next.js internals
  if (path.startsWith('/_next')) return NextResponse.next();
  // Allow API routes
  if (path.startsWith('/api')) return NextResponse.next();

  // Redirect to /login if no token and not on a public path
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const verified = await jwtVerify(
      token,
      new TextEncoder().encode(process.env.JWT_SECRET)
    );

    // Restrict /admin to admins only
    if (path.startsWith('/admin') && verified.payload.role !== 'admin') {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    return NextResponse.next();
  } catch (error) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.gif$|.*\\.svg$|.*\\.webp$|.*\\.ico$).*)',
  ],
};
