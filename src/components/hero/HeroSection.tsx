import React from 'react';

export default function HeroSection() {
  return (
    <>
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/10 blur-[120px] rounded-full pointer-events-none"></div>
      <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg mb-6 leading-tight max-w-4xl mx-auto">
        حسّن مطالباتك للجيل القادم من <span className="text-primary">الذكاء الاصطناعي</span>
      </h1>
      <p className="font-body-base text-on-surface-variant text-lg md:text-xl max-w-2xl mx-auto mb-12">
        تقييم ذكي، نتائج دقيقة، وتحكم كامل في مخرجاتك البرمجية واللغوية عبر منصة الجيل الجديد.
      </p>
    </>
  );
}
