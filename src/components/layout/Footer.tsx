import { useTranslations } from 'next-intl';

const LINKS = ['privacy', 'terms', 'contact'] as const;

export default function Footer() {
  const t = useTranslations('Footer');

  return (
    <footer className="bg-transparent text-secondary font-body-sm text-body-sm w-full py-margin-desktop border-t border-outline-variant/20">
      <div className="flex flex-col md:flex-row justify-between items-center px-margin-desktop max-w-container-max mx-auto gap-8">
        <div className="flex flex-col items-center md:items-start gap-4">
          <span className="font-headline-md text-headline-md text-on-surface">PromptScore</span>
          <p className="text-on-surface-variant opacity-80 max-w-xs text-center md:text-start">
            {t('tagline')}
          </p>
        </div>

        <nav className="flex flex-col gap-4" aria-label={t('linksTitle')}>
          <span className="font-bold text-on-surface">{t('linksTitle')}</span>
          {LINKS.map((link) => (
            <a
              key={link}
              href="#"
              className="text-on-surface-variant hover:text-primary transition-colors opacity-80 hover:opacity-100"
            >
              {t(`links.${link}`)}
            </a>
          ))}
        </nav>

        <p className="opacity-80 text-center md:text-end">{t('copyright', { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}
