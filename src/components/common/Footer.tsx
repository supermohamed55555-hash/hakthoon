import React from 'react';
import { Layers, MapPin, Mail, Phone, ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { t, setActiveView } = useApp();

  return (
    <footer className="bg-charcoal text-white border-t border-charcoal/80 pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-burgundy flex items-center justify-center text-white">
                <Layers className="w-5 h-5 text-sand" />
              </div>
              <div className="font-heading font-black text-lg tracking-tight">
                Masna3ak<span className="text-sand">.</span>
              </div>
            </div>
            <p className="text-xs text-white/70 leading-relaxed">
              {t(
                'AI-Powered On-Demand Manufacturing Marketplace in Egypt. Transforming digital CAD models into manufactured physical reality.',
                'منصة تصنيع حسب الطلب مدعومة بالذكاء الاصطناعي في مصر. نحول تصاميمك الرقمية إلى منتجات حقيقية على أرض الواقع.'
              )}
            </p>
            <div className="text-[11px] text-white/50 font-mono">
              Industrial Tech Design System • Egypt 2026
            </div>
          </div>

          {/* Capabilities */}
          <div className="space-y-3">
            <h4 className="text-xs font-heading font-bold text-sand uppercase tracking-wider">
              {t('Manufacturing Disciplines', 'تقنيات التصنيع')}
            </h4>
            <ul className="space-y-2 text-xs text-white/70">
              <li><button onClick={() => setActiveView('analysis')} className="hover:text-white transition-colors">{t('3D Printing (FDM, SLA, SLS)', 'طباعة ثلاثية الأبعاد')}</button></li>
              <li><button onClick={() => setActiveView('analysis')} className="hover:text-white transition-colors">{t('CNC Machining & Milling', 'تفريز وتشغيل CNC')}</button></li>
              <li><button onClick={() => setActiveView('analysis')} className="hover:text-white transition-colors">{t('Custom T-Shirt & Apparel Hub', 'طباعة تيشرتات وملابس')}</button></li>
              <li><span className="text-white/40">{t('Sheet Metal & Laser Cut (Upcoming)', 'قص ليزر وثني صاج (قريباً)')}</span></li>
            </ul>
          </div>

          {/* Egyptian Industrial Zones */}
          <div className="space-y-3">
            <h4 className="text-xs font-heading font-bold text-sand uppercase tracking-wider">
              {t('Egyptian Industrial Hubs', 'المناطق الصناعية في مصر')}
            </h4>
            <ul className="space-y-2 text-xs text-white/70">
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-sand" /> 10th of Ramadan City (مدينة العاشر من رمضان)</li>
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-sand" /> 6th of October Industrial Zones (مدينة 6 أكتوبر)</li>
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-sand" /> Borg El-Arab, Alexandria (برج العرب الجديدة)</li>
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-sand" /> Shoubra El-Kheima & Helwan (شبرا الخيمة وحلوان)</li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div className="space-y-3">
            <h4 className="text-xs font-heading font-bold text-sand uppercase tracking-wider">
              {t('Contact & Engineering Support', 'الدعم الفني والهندسي')}
            </h4>
            <div className="space-y-2 text-xs text-white/70">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-sand" />
                <span>support@masna3ak.eg</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-sand" />
                <span>+20 2 3539 1200</span>
              </div>
              <div className="text-[11px] text-white/50 mt-2">
                Smart Village, Building B12, Cairo-Alexandria Desert Road, Giza, Egypt
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <div>
            © 2026 Masna3ak (مصنعك) Inc. {t('All rights reserved.', 'جميع الحقوق محفوظة.')}
          </div>
          <div className="flex items-center gap-6">
            <span>Cairo • Alexandria • 10th of Ramadan</span>
            <span className="font-mono text-sand">EGP Gateway Enabled</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
