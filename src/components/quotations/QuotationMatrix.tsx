import React from 'react';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Building2, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  Coins, 
  AlertCircle 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const QuotationMatrix: React.FC = () => {
  const { quotations, acceptQuote, activeProject, t, language, setActiveView } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-burgundy-container text-burgundy text-[11px] font-bold">
            {t('Step 4 of 5: Quotation Comparison', 'المرحلة الرابعة: مقارنة عروض الأسعار')}
          </span>
          <h1 className="text-xl font-heading font-extrabold text-charcoal mt-1">
            {t('Official Workshop Quotations', 'عروض الأسعار الرسمية المستلمة')}
          </h1>
          <p className="text-xs text-charcoal-muted mt-0.5">
            {t(
              'Compare binding bids from Egyptian workshops. The manufacturer price is authoritative for final production.',
              'قارن العروض الرسمية من المصانع المصرية. سعر الورشة هو السعر النهائي المعتمد للتنفيذ.'
            )}
          </p>
        </div>

        {/* AI Estimate Anchor Badge */}
        <div className="p-4 rounded-2xl bg-canvas border border-outline-variant flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-burgundy-container text-burgundy flex items-center justify-center">
            <Coins className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-charcoal-muted uppercase block">{t('AI Baseline Estimate', 'تقدير الذكاء الاصطناعي الأولي')}</span>
            <span className="font-mono font-bold text-sm text-charcoal">{activeProject.costEstimate.totalPriceEgp.toLocaleString()} EGP</span>
          </div>
        </div>
      </div>

      {/* Quotation Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quotations.map((quo) => {
          const isAccepted = quo.status === 'accepted';
          return (
            <div
              key={quo.id}
              className={`rounded-3xl bg-white border transition-all flex flex-col justify-between overflow-hidden ${
                isAccepted
                  ? 'border-emerald-600 shadow-elevated ring-2 ring-emerald-500/20'
                  : 'border-outline-variant hover:border-burgundy shadow-subtle'
              }`}
            >
              <div>
                {/* Card Top */}
                <div className="p-5 border-b border-outline-variant bg-canvas flex items-start justify-between">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-burgundy block">{quo.id}</span>
                    <h3 className="font-heading font-bold text-sm text-charcoal mt-0.5">{quo.manufacturerName}</h3>
                    <p className="text-xs text-charcoal-muted flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-sand-dark" />
                      {quo.manufacturerCity}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold capitalize ${
                      isAccepted
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {isAccepted ? t('Contract Awarded', 'تم التعاقد') : t('Pending Decision', 'في انتظار الاختيار')}
                  </span>
                </div>

                {/* Price Display */}
                <div className="p-5 space-y-4">
                  <div className="p-4 rounded-2xl bg-burgundy-container/40 border border-burgundy/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-charcoal-muted block uppercase tracking-wider">
                        {t('Offered Total Price', 'إجمالي العرض المقترح')}
                      </span>
                      <span className="text-xl font-heading font-black text-burgundy font-mono">
                        {quo.totalPriceEgp.toLocaleString()} EGP
                      </span>
                    </div>
                    <div className="text-right rtl:text-left">
                      <span className="text-[10px] text-charcoal-muted block">{t('Unit Price', 'سعر القطعة')}</span>
                      <span className="text-xs font-mono font-bold text-charcoal">{quo.unitPriceEgp} EGP</span>
                    </div>
                  </div>

                  {/* Technical Scope Breakdown */}
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between py-1 border-b border-outline-variant/60">
                      <span className="text-charcoal-muted flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-burgundy" />
                        {t('Lead Time', 'مدة التنفيذ')}
                      </span>
                      <span className="font-bold text-charcoal font-mono">{quo.durationDays} {t('Days', 'أيام')}</span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-outline-variant/60">
                      <span className="text-charcoal-muted">{t('Material Grade', 'مواصفة الخامة')}</span>
                      <span className="font-semibold text-charcoal">{quo.material}</span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-outline-variant/60">
                      <span className="text-charcoal-muted">{t('Surface Finishing', 'المعالجة السطحية')}</span>
                      <span className="font-semibold text-charcoal">{quo.finishing}</span>
                    </div>

                    <div className="flex items-center justify-between py-1">
                      <span className="text-charcoal-muted">{t('Quote Valid Until', 'صلاحية العرض')}</span>
                      <span className="font-mono text-charcoal-muted text-[11px]">{quo.validUntil}</span>
                    </div>
                  </div>

                  {/* Workshop Engineer Notes */}
                  <div className="p-3 rounded-xl bg-canvas border border-outline-variant text-xs text-charcoal-muted">
                    <span className="font-bold text-charcoal text-[11px] block mb-0.5">
                      {t('Workshop Engineer Note:', 'ملاحظة مهندس الورشة:')}
                    </span>
                    <p className="leading-snug italic">"{quo.manufacturerNotes}"</p>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="p-5 pt-0">
                {isAccepted ? (
                  <button
                    onClick={() => setActiveView('orders')}
                    className="w-full py-3 rounded-2xl bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-emerald-800 transition-colors shadow-xs"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t('View Active Order & Timeline', 'متابعة مراحل الإنتاج والتصنيع')}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => acceptQuote(quo.id)}
                    className="w-full py-3 rounded-2xl bg-burgundy hover:bg-burgundy-hover text-white font-heading font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-subtle hover:shadow-elevated"
                  >
                    <span>{t('Accept Quote & Create Order', 'قبول العرض وبدء التصنيع')}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180 text-sand" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
