import type { Metadata } from 'next';
import '../globals.css';
import { getMessages } from 'next-intl/server';
import Providers from '@/components/Providers';

export function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'ar' }
  ];
}
export const metadata: Metadata = {
  metadataBase: new URL('https://promptscore.app'),
  title: 'PromptScore | Score and optimize AI prompts',
  description:
    'PromptScore helps teams score, rewrite, and improve AI prompts for text, image, and video workflows.',
  keywords: [
    'prompt engineering', 'AI prompts', 'prompt optimizer', 'LLM prompts',
    'ChatGPT prompts', 'Claude prompts', 'Gemini prompts', 'prompt scoring',
    'prompt quality', 'image prompts', 'video prompts', 'Midjourney prompts',
  ],
  robots: { index: true, follow: true },
  alternates: {
    canonical: 'https://promptscore.app/en',
    languages: { en: '/en', ar: '/ar' },
  },
  openGraph: {
    title: 'PromptScore | Score and optimize AI prompts',
    description:
      'Diagnose weak prompts, rewrite them with stronger structure, and compare before and after quality in one screen.',
    type: 'website',
    url: 'https://promptscore.app',
    siteName: 'PromptScore',
    locale: 'en_US',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'PromptScore — Score, diagnose, and fix your prompts' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PromptScore | Score and optimize AI prompts',
    description:
      'Diagnose weak prompts, rewrite them with stronger structure, and compare before and after quality in one screen.',
    images: ['/og-image.png'],
  },
};

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  return (
    <html lang="ar" dir="rtl" className="dark" suppressHydrationWarning>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,100..900;1,100..900&family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&family=Geist:wght@100..900&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body-base text-body-base selection:bg-primary/30 selection:text-primary" suppressHydrationWarning>
        <a href="#tool" className="skipLink">Skip to main content</a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'PromptScore',
            applicationCategory: 'DeveloperApplication',
            operatingSystem: 'Web',
            description: 'Score, diagnose, and optimize AI prompts for text, image, and video workflows.',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            url: 'https://promptscore.app',
          })}}
        />
        <Providers locale={locale} messages={messages as Record<string, unknown>}>
            {children}
        </Providers>
      </body>
    </html>
  );
}
