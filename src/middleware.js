import { NextResponse } from 'next/server';

// These path prefixes belong to the Next.js app itself — never treat them as restaurant slugs
const RESERVED_PATHS = new Set([
  '', 'login', 'forgot-password', 'reset-password', 'setup-password',
  '_next', 'api', 'favicon.ico',
]);

export function middleware(req) {
  const url = req.nextUrl;
  const hostname = req.headers.get('host') || '';
  const currentHost = hostname.split(':')[0].toLowerCase();

  const envRootDomain = (
    process.env.NEXT_PUBLIC_ROOT_DOMAIN ||
    process.env.ROOT_DOMAIN ||
    'localhost'
  ).toLowerCase();

  const isIpAddress = /^(\d{1,3}\.){3}\d{1,3}$/.test(currentHost) || currentHost.includes(':');
  const isLocalhost = currentHost === 'localhost' || currentHost === '127.0.0.1' || isIpAddress;

  // Shared free hosting (Vercel, Netlify, Render) has no wildcard DNS
  const isSharedHost =
    currentHost.endsWith('.vercel.app') ||
    currentHost.endsWith('.netlify.app') ||
    currentHost.endsWith('.onrender.com');

  const isForcedPathMode =
    process.env.NEXT_PUBLIC_ROUTING_MODE === 'path' ||
    process.env.ROUTING_MODE === 'path';

  // spice.localhost:3000 always works as a subdomain, whatever the routing mode says
  const isLocalSubdomain = currentHost.endsWith('.localhost');

  // ── 1. PATH-BASED ROUTING (Localhost, Vercel, Netlify, Render, or Forced Path Mode) ──
  // URL format: https://kuchaur-web.vercel.app/[subdomain]/menu/[id]
  // Next.js maps [subdomain] directly to the folder route parameter.
  // No host rewrites needed!
  if (!isLocalSubdomain && (isLocalhost || isSharedHost || isForcedPathMode)) {
    return NextResponse.next();
  }

  // ── 2. WILDCARD SUBDOMAIN ROUTING (Custom domain e.g. kuchaur.com) ───────────
  const isRootDomain = currentHost === envRootDomain || currentHost === `www.${envRootDomain}`;
  if (isRootDomain) {
    return NextResponse.next();
  }

  let subdomain = '';
  if (currentHost.endsWith(`.${envRootDomain}`)) {
    subdomain = currentHost.slice(0, -(envRootDomain.length + 1));
  } else if (currentHost.endsWith('.localhost')) {
    subdomain = currentHost.slice(0, -'.localhost'.length);
  } else {
    subdomain = currentHost.split('.')[0];
  }

  if (!subdomain || subdomain === 'www') {
    return NextResponse.next();
  }

  // Files from /public (the service worker, icons) are shared, and a path that already names the restaurant is complete
  const isFile = /\.(js|json|txt|xml|webmanifest|ico|png|jpe?g|svg|webp|gif|mp3|wav|woff2?)$/i.test(url.pathname);
  if (isFile || url.pathname === `/${subdomain}` || url.pathname.startsWith(`/${subdomain}/`)) {
    return NextResponse.next();
  }

  // Rewrite subdomain.kuchaur.com/menu/... → /[subdomain]/menu/...
  return NextResponse.rewrite(new URL(`/${subdomain}${url.pathname}${url.search}`, req.url));
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
