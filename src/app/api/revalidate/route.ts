import { type NextRequest, NextResponse } from 'next/server';
import { parseBody } from 'next-sanity/webhook';
import { revalidatePath } from 'next/cache';
import { serverEnv } from '@/env/serverEnv';
import { getBaseURL } from '@/lib/links';

// IndexNow (Bing, Yandex and others): the key file lives at /public/<key>.txt
const INDEXNOW_KEY = '326c06ff750a58bab1fd13f513970452';

async function pingIndexNow(paths: string[]) {
  if (process.env.VERCEL_ENV !== 'production') return;
  const base = getBaseURL().replace(/\/$/, '');
  const host = new URL(base).host;
  try {
    await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host,
        key: INDEXNOW_KEY,
        keyLocation: `${base}/${INDEXNOW_KEY}.txt`,
        urlList: paths.map((path) => `${base}${path}`),
      }),
    });
  } catch (err) {
    console.error('IndexNow ping failed', err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { isValidSignature, body } = await parseBody<{ _type: string; slug?: { current: string } }>(
      req,
      serverEnv.SANITY_REVALIDATE_SECRET
    );

    if (!isValidSignature) {
      return new NextResponse('Invalid Signature', { status: 401 });
    }

    if (!body?._type) {
      return new NextResponse('Bad Request', { status: 400 });
    }

    // Revalidate the homepage for any post change
    if (body._type === 'post') {
      revalidatePath('/');
      revalidatePath('/sitemap.xml'); // Update sitemap
      console.log('Revalidated homepage and sitemap due to post change');
      
      // Also revalidate the specific post page if slug exists
      if (body.slug?.current) {
         revalidatePath(`/blog/${body.slug.current}`);
         console.log(`Revalidated post: ${body.slug.current}`);
         await pingIndexNow([`/blog/${body.slug.current}`]);
      }
    }

    return NextResponse.json({
      status: 200,
      revalidated: true,
      now: Date.now(),
      body,
    });
  } catch (err: any) {
    console.error(err);
    return new NextResponse(err.message, { status: 500 });
  }
}
