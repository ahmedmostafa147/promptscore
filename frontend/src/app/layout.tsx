import type { Metadata } from 'next';
import './globals.css';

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Manrope:wght@400;500;600;700;800&family=Syne:wght@400;600;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
