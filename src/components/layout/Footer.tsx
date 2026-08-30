import { useTranslations } from 'next-intl';

const LINKS = ['privacy', 'terms', 'contact'] as const;

export default function Footer() {
  const t = useTranslations('Footer');

  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex max-w-page flex-col gap-6 px-gutter py-gutter-lg text-small md:flex-row md:items-center md:justify-between md:px-gutter-lg">
        <div className="flex flex-col gap-1.5">
          <span className="font-semibold text-ink">PromptScore</span>
          <p className="max-w-xs text-ink-faint">{t('tagline')}</p>
        </div>

        <nav className="flex flex-wrap gap-5" aria-label={t('linksTitle')}>
          {LINKS.map((link) => (
            <a key={link} href="#" className="text-ink-muted transition-colors hover:text-accent">
              {t(`links.${link}`)}
            </a>
          ))}
        </nav>

        <p className="text-ink-faint">{t('copyright', { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}
