import { useTranslations } from 'next-intl';
import { PromptType } from './tool-types';

interface PromptInputProps {
  type: PromptType;
  setType: (t: PromptType) => void;
  prompt: string;
  setPrompt: (v: string) => void;
  loading: boolean;
  onAnalyze: () => void;
  onLoadExample: () => void;
  onToggleAdvanced?: () => void;
  showAdvanced?: boolean;
}

export default function PromptInput({
  prompt, setPrompt, loading, onAnalyze, onToggleAdvanced, showAdvanced
}: PromptInputProps) {
  const t = useTranslations('Tool');

  return (
    <div className="relative max-w-3xl mx-auto mt-16 mb-16 group">
      <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-3xl group-hover:bg-primary/10 transition-all duration-700"></div>
      
      {/* Floating Micro-labels */}
      <div className="absolute -top-4 -right-4 md:-right-8 bg-surface-container-high border border-primary/20 px-4 py-2 rounded-full flex items-center gap-2 float-animation z-10">
        <span className="material-symbols-outlined text-primary text-sm">auto_awesome</span>
        <span className="font-label-code text-label-code text-primary">تحسين تلقائي v2.0</span>
      </div>
      <div className="absolute -bottom-6 -left-4 md:-left-8 bg-surface-container-high border border-primary/20 px-4 py-2 rounded-full flex items-center gap-2 float-animation z-10" style={{ animationDelay: '1.5s' }}>
        <span className="material-symbols-outlined text-secondary text-sm">verified_user</span>
        <span className="font-label-code text-label-code text-secondary">دقة 99.8%</span>
      </div>
      
      <div className="glass-card rounded-[2rem] p-1 md:p-1 overflow-hidden relative">
        <div className="bg-surface-container-lowest/60 rounded-[1.8rem] p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-error/50"></div>
              <div className="w-3 h-3 rounded-full bg-secondary/50"></div>
              <div className="w-3 h-3 rounded-full bg-primary/50"></div>
            </div>
            <span className="font-label-code text-label-code text-on-surface-variant opacity-50 uppercase tracking-widest">
              PROMPT_LAB_2026
            </span>
          </div>
          
          <textarea
            className="w-full bg-transparent border-none focus:ring-0 text-on-surface font-body-base text-lg md:text-xl resize-none min-h-[180px] placeholder:text-on-surface-variant/30"
            dir="auto"
            placeholder={t('types.text.placeholder')}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          
          <div className="flex flex-col md:flex-row items-center justify-between mt-8 pt-6 border-t border-outline-variant/10 gap-4">
            <div className="flex gap-3">
              <button 
                type="button"
                onClick={onToggleAdvanced}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors font-label-code text-label-code ${showAdvanced ? 'bg-primary/20 text-primary' : 'bg-surface-container-high text-on-surface-variant hover:text-primary'}`}
              >
                <span className="material-symbols-outlined text-[18px]">settings_ethernet</span>
                نمط المعالج
              </button>
              
              <button 
                type="button"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container-high text-on-surface-variant font-label-code text-label-code hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">history</span>
                السجل
              </button>
            </div>
            
            <button 
              onClick={onAnalyze}
              disabled={loading}
              className={`w-full md:w-auto text-on-primary font-bold px-10 py-4 rounded-xl flex items-center justify-center gap-3 transition-all ${loading ? 'bg-surface-container-high opacity-70 cursor-not-allowed' : 'bg-primary accent-glow hover:scale-[1.02] active:scale-95'}`}
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin">sync</span>
                  {t('analyzing')}
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>analytics</span>
                  {t('analyzeBtn')}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
