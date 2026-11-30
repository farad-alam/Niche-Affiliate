import '../globals.css';

import { draftMode } from 'next/headers';
import Footer from '@/components/layout/Footer';
import Header from '@/components/layout/Header';
import Main from '@/components/layout/Main';
import { SanityLive } from '@/lib/sanity/client/live';
import Script from 'next/script';
import { handleError } from './client-utils';

const DraftModeToast = dynamic(
  () => import('@/components/modules/DraftModeToast')
);
const Toaster = dynamic(() => import('sonner').then((mod) => mod.Toaster));
const VisualEditing = dynamic(() =>
  import('next-sanity').then((mod) => mod.VisualEditing)
);

import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import Alert from '@/components/layout/Alert';
import { sanityFetch } from '@/lib/sanity/client/live';
import ReactDOM from 'react-dom';
import { settingsQuery } from '@/lib/sanity/queries/queries';


export async function generateMetadata(): Promise<Metadata> {
  const { data: settings } = await sanityFetch({
    query: settingsQuery,
  });

  return {
    icons: settings?.favicon?.asset?.url
      ? {
          icon: settings.favicon.asset.url,
          shortcut: settings.favicon.asset.url,
          apple: settings.favicon.asset.url,
        }
      : undefined,
    verification: settings?.googleSiteVerificationId
      ? {
          google: settings.googleSiteVerificationId,
        }
      : undefined,
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isEnabled: isDraftMode } = await draftMode();
  const { data: settings } = await sanityFetch({
    query: settingsQuery,
  });
  
  // Preconnect to Sanity CDN for faster image loading
  // @ts-ignore
  if (typeof ReactDOM !== 'undefined' && typeof ReactDOM.preconnect === 'function') {
     // @ts-ignore
     ReactDOM.preconnect('https://cdn.sanity.io');
  }

  return (
    <body
      className={`font-inter bg-white text-black`}
      suppressHydrationWarning={true}
    >
      <section className="min-h-screen">
        <Alert />
        {/* The <Toaster> component is responsible for rendering toast notifications used in /app/client-utils.ts and /app/components/DraftModeToast.tsx */}
        <Toaster />
        {isDraftMode && (
          <>
            <DraftModeToast />
            {/*  Enable Visual Editing, only to be rendered when Draft Mode is enabled */}
            <VisualEditing />
          </>
        )}
        {settings?.googleAnalyticsId && (
          <>
            {/* Load Google Analytics after the page is idle so it does not block rendering. */}
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${settings.googleAnalyticsId}`}
              strategy="lazyOnload"
            />
            <Script id="ga-init" strategy="lazyOnload">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${settings.googleAnalyticsId}');`}
            </Script>
          </>
        )}
        {/* The <SanityLive> component is responsible for making all sanityFetch calls in your application live, so should always be rendered. */}
        <SanityLive onError={handleError} />
        <Header />
        <Main>{children}</Main>
        <Footer />
      </section>
    </body>
  );
}
