import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-transparent text-secondary font-body-sm text-body-sm w-full py-margin-desktop border-t border-outline-variant/20 flat no shadows">
      <div className="flex flex-col md:flex-row justify-between items-center px-margin-desktop max-w-container-max mx-auto gap-8">
        <div className="flex flex-col items-center md:items-start gap-4">
          <span className="font-headline-md text-headline-md text-on-surface">PromptScore</span>
          <p className="text-on-surface-variant opacity-80 max-w-xs text-center md:text-right">منصة الجيل القادم لهندسة الأوامر الرقمية بروح الطبيعة.</p>
        </div>
        <div className="flex gap-12">
          <div className="flex flex-col gap-4">
            <span className="font-bold text-on-surface">الروابط</span>
            <a className="text-on-surface-variant hover:text-primary transition-colors opacity-80 hover:opacity-100" href="#">الخصوصية</a>
            <a className="text-on-surface-variant hover:text-primary transition-colors opacity-80 hover:opacity-100" href="#">الشروط</a>
            <a className="text-on-surface-variant hover:text-primary transition-colors opacity-80 hover:opacity-100" href="#">اتصل بنا</a>
          </div>
        </div>
        <div className="text-center md:text-left">
          <p className="opacity-80">© 2026 PromptScore. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
}
