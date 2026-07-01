import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://promptscore.app';
  return [
    {
      url: `${baseUrl}/en`,
      lastModified: new Date(),
      alternates: { languages: { ar: `${baseUrl}/ar` } },
    },
    {
      url: `${baseUrl}/ar`,
      lastModified: new Date(),
      alternates: { languages: { en: `${baseUrl}/en` } },
    },
  ];
}
