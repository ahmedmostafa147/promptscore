import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PromptScore — Optimize AI prompts for text, image, and video',
  description: 'Score and optimize AI prompts in seconds for text, image, and video workflows.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Syne:wght@400;600;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
