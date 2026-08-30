import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';

import { LOCALE_DIRECTIONS, isLocale, routing } from '@/i18n/routing';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import '../globals.css';

const DESCRIPTION =
  'PromptScore helps teams score, rewrite, and improve AI prompts for text, image, and video workflows.';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${SITE_NAME} | Score and optimize AI prompts`,
  description: DESCRIPTION,
  keywords: [
    'prompt engineering',
    'AI prompts',
    'prompt optimizer',
    'LLM prompts',
    'prompt scoring',
    'image prompts',
    'video prompts',
  ],
  robots: { index: true, follow: true },
  alternates: {
    canonical: `/${routing.defaultLocale}`,
    languages: Object.fromEntries(routing.locales.map((locale) => [locale, `/${locale}`])),
  },
  openGraph: {
    title: `${SITE_NAME} | Score and optimize AI prompts`,
    description: DESCRIPTION,
    type: 'website',
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} | Score and optimize AI prompts`,
    description: DESCRIPTION,
    images: ['/og-image.png'],
  },
};

const STRUCTURED_DATA = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: SITE_NAME,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Web',
  description: DESCRIPTION,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  url: SITE_URL,
});

const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&family=Hanken+Grotesk:ital,wght@0,100..900;1,100..900&family=JetBrains+Mono:wght@100..800&family=Geist:wght@100..900&family=Aref+Ruqaa:wght@400;700&display=swap';

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  setRequestLocale(locale);

  return (
    <html lang={locale} dir={LOCALE_DIRECTIONS[locale]} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={FONT_URL} rel="stylesheet" />
      </head>
      <body className="font-body-base text-body-base selection:bg-primary/30 selection:text-primary">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }} />
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
