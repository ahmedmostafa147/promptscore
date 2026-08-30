import { useTranslations } from 'next-intl';

export default function HeroSection() {
  const t = useTranslations('Hero');

  return (
    <>
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/10 blur-[120px] rounded-full pointer-events-none"
        aria-hidden="true"
      />
      <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg mb-6 leading-tight max-w-4xl mx-auto">
        {t('title')} <span className="text-primary">{t('titleHighlight')}</span>
      </h1>
      <p className="font-body-base text-on-surface-variant text-lg md:text-xl max-w-2xl mx-auto mb-6">
        {t('subtitle')}
      </p>
    </>
  );
}
