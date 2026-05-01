import type { Metadata } from 'next';
import '../globals.css';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { ThemeProvider } from '@/components/ThemeProvider';

export function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'ar' }
  ];
}
export const metadata: Metadata = {
  title: 'PromptScore | Score and optimize AI prompts',
  description:
    'PromptScore helps teams score, rewrite, and improve AI prompts for text, image, and video workflows.',
  openGraph: {
    title: 'PromptScore | Score and optimize AI prompts',
    description:
      'Diagnose weak prompts, rewrite them with stronger structure, and compare before and after quality in one screen.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PromptScore | Score and optimize AI prompts',
    description:
      'Diagnose weak prompts, rewrite them with stronger structure, and compare before and after quality in one screen.',
  },
};

export default async function RootLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const messages = await getMessages();

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Manrope:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800&family=Tajawal:wght@400;500;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={locale === 'ar' ? 'font-arabic' : 'font-english'}>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            {children}
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
