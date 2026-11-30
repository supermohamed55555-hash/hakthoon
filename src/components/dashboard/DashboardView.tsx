import React, { useState } from 'react';
import { 
  Layers, 
  Upload, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Coins, 
  FileText, 
  ArrowRight, 
  User, 
  Cpu, 
  ShieldCheck, 
  TrendingUp, 
  Eye, 
  Send, 
  Check, 
  X,
  Plus,
  Building2,
  Box,
  Shirt
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Project, OrderStatus } from '../../types';

export const DashboardView: React.FC = () => {
  const { 
    userRole, 
    projects, 
    setActiveProject, 
    setActiveView, 
    setIsUploadOpen, 
    quotations, 
    orders, 
    updateOrderStatus,
    t, 
    language 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'orders' | 'capacity'>('overview');

  // Customer Dashboard
  if (userRole === 'customer') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
        {/* Welcome Banner */}
        <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-burgundy-container text-burgundy flex items-center justify-center font-heading font-black text-lg">
              KM
            </div>
            <div>
              <h1 className="text-xl font-heading font-extrabold text-charcoal">
                {t('Welcome back, Karim Mostafa', 'أهلاً بك مجدداً، كريم مصطفى')}
              </h1>
              <p className="text-xs text-charcoal-muted mt-0.5">
                {t('AeroMech Startup • Cairo, Egypt • Customer Account', 'شركة إيروميك للروبوتات • القاهرة، مصر • حساب عميل')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsUploadOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-burgundy text-white hover:bg-burgundy-hover font-bold text-xs flex items-center gap-2 shadow-subtle transition-all"
            >
              <Upload className="w-4 h-4 text-sand" />
              <span>{t('Upload New CAD Design', 'رفع تصميم هندسي جديد')}</span>
            </button>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
            <span className="text-xs text-charcoal-muted block">{t('Total Projects', 'إجمالي المشاريع')}</span>
            <span className="font-heading font-extrabold text-2xl text-charcoal mt-1 block">
              {projects.length}
            </span>
            <span className="text-[10px] text-emerald-700 font-bold mt-1 block">
              100% {t('AI Inspected', 'تم فحصها بالكامل')}
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
            <span className="text-xs text-charcoal-muted block">{t('Pending Quotations', 'عروض أسعار معلقة')}</span>
            <span className="font-heading font-extrabold text-2xl text-charcoal mt-1 block">
              {quotations.filter(q => q.status === 'pending').length}
            </span>
            <span className="text-[10px] text-amber-700 font-bold mt-1 block">
              {t('From 10th of Ramadan & Giza', 'من ورش العاشر وأكتوبر')}
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
            <span className="text-xs text-charcoal-muted block">{t('In-Production Orders', 'أوامر تصنيع قيد التنفيذ')}</span>
            <span className="font-heading font-extrabold text-2xl text-charcoal mt-1 block">
              {orders.length}
            </span>
            <span className="text-[10px] text-burgundy font-bold mt-1 block">
              {t('Track live status', 'متابعة مراحل الإنتاج')}
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
            <span className="text-xs text-charcoal-muted block">{t('Manufacturing Value', 'قيمة التصنيع المنفذة')}</span>
            <span className="font-heading font-extrabold text-2xl text-charcoal font-mono mt-1 block">
              28,700 <span className="text-xs font-normal text-charcoal-muted">EGP</span>
            </span>
            <span className="text-[10px] text-charcoal-muted mt-1 block">
              {t('Paid via Paymob & InstaPay', 'سددت عبر بوابات الدفع المصرية')}
            </span>
          </div>
        </div>

        {/* Recent Projects Table */}
        <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-heading font-bold text-charcoal">
              {t('Recent Engineering Projects & CAD Designs', 'أحدث المشاريع والتصاميم المرفوعة')}
            </h2>
            <button
              onClick={() => setActiveView('analysis')}
              className="text-xs font-bold text-burgundy hover:underline"
            >
              {t('View All', 'عرض الكل')}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left rtl:text-right text-xs">
              <thead>
                <tr className="border-b border-outline-variant text-charcoal-muted font-semibold uppercase text-[10px]">
                  <th className="pb-3">{t('Project', 'المشروع')}</th>
                  <th className="pb-3">{t('Category', 'التصنيف')}</th>
                  <th className="pb-3">{t('Uploaded', 'تاريخ الرفع')}</th>
                  <th className="pb-3">{t('AI DFM Score', 'درجة الفحص')}</th>
                  <th className="pb-3">{t('Est. Price (EGP)', 'السعر التقديري')}</th>
                  <th className="pb-3 text-right rtl:text-left">{t('Actions', 'الإجراء')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {projects.map((proj) => (
                  <tr key={proj.id} className="hover:bg-canvas transition-colors">
                    <td className="py-3 font-semibold text-charcoal">
                      <div className="font-bold">{proj.name}</div>
                      <div className="text-[10px] text-charcoal-muted font-mono">{proj.fileName}</div>
                    </td>
                    <td className="py-3 capitalize text-charcoal-muted">{proj.category.replace('-', ' ')}</td>
                    <td className="py-3 text-charcoal-muted font-mono text-[11px]">{proj.uploadedAt}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        {proj.analysis.manufacturabilityScore}%
                      </span>
                    </td>
                    <td className="py-3 font-mono font-bold text-charcoal">
                      {proj.costEstimate.totalPriceEgp.toLocaleString()} EGP
                    </td>
                    <td className="py-3 text-right rtl:text-left">
                      <button
                        onClick={() => {
                          setActiveProject(proj);
                          setActiveView('analysis');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-burgundy-container text-burgundy font-bold text-xs hover:bg-burgundy hover:text-white transition-colors"
                      >
                        {t('Inspect 3D', 'معاينة 3D')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Orders List */}
        <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-heading font-bold text-charcoal">
              {t('Active Orders & Workshop Fulfillment', 'الطلبات الجارية والتوريد من الورش')}
            </h2>
            <button
              onClick={() => setActiveView('orders')}
              className="text-xs font-bold text-burgundy hover:underline"
            >
              {t('Track Live Logistics', 'تتبع الشحن المباشر')}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {orders.map((order) => (
              <div key={order.id} className="p-4 rounded-2xl bg-canvas border border-outline-variant space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-burgundy">{order.orderNumber}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                    {order.status.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-sm text-charcoal">{order.projectName}</h3>
                <div className="text-xs text-charcoal-muted flex justify-between">
                  <span>{order.manufacturerName}</span>
                  <span className="font-mono font-bold text-charcoal">{order.totalPriceEgp.toLocaleString()} EGP</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Manufacturer Portal / Dashboard
  if (userRole === 'manufacturer') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
        {/* Manufacturer Header */}
        <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-heading font-black text-lg">
              ⚙️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-heading font-extrabold text-charcoal">
                  Nile Precision Engineering & CNC Portal
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  {t('Verified Tier-1 Workshop', 'ورشة معتمدة - فئة أولى')}
                </span>
              </div>
              <p className="text-xs text-charcoal-muted mt-0.5">
                10th of Ramadan Zone B3, Sharqia Governorate • DMG MORI 5-Axis Fleet
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-canvas border border-outline-variant text-xs font-mono font-bold text-charcoal">
              Available Spindle Capacity: 65%
            </span>
          </div>
        </div>

        {/* 4 Performance Indicators */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
            <span className="text-xs text-charcoal-muted block">{t('Incoming RFQ Requests', 'طلبات التسعير الواردة')}</span>
            <span className="font-heading font-extrabold text-2xl text-charcoal mt-1 block">5</span>
            <span className="text-[10px] text-amber-700 font-bold mt-1 block">3 new today</span>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
            <span className="text-xs text-charcoal-muted block">{t('Active Machining Orders', 'أوامر جارية على الماكينات')}</span>
            <span className="font-heading font-extrabold text-2xl text-charcoal mt-1 block">4</span>
            <span className="text-[10px] text-emerald-700 font-bold mt-1 block">On schedule</span>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
            <span className="text-xs text-charcoal-muted block">{t('Monthly Revenue (EGP)', 'إيرادات الشهر الحالي')}</span>
            <span className="font-heading font-extrabold text-2xl text-charcoal font-mono mt-1 block">
              142,500 <span className="text-xs font-normal text-charcoal-muted">EGP</span>
            </span>
            <span className="text-[10px] text-emerald-700 font-bold mt-1 block">+24% vs last month</span>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
            <span className="text-xs text-charcoal-muted block">{t('Quality Pass Rate', 'معدل اجتياز فحص الجودة')}</span>
            <span className="font-heading font-extrabold text-2xl text-emerald-700 mt-1 block">99.2%</span>
            <span className="text-[10px] text-charcoal-muted mt-1 block">ISO 9001 certified</span>
          </div>
        </div>

        {/* Incoming Customer Quotation Requests for Nile Precision */}
        <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle space-y-4">
          <h2 className="text-sm font-heading font-bold text-charcoal flex items-center justify-between">
            <span>{t('Incoming RFQs & Customer CAD Models to Review', 'طلبات عروض الأسعار ونماذج التصاميم الواردة')}</span>
            <span className="text-xs text-charcoal-muted font-normal">Auto-checked by Masna3ak DFM Engine</span>
          </h2>

          <div className="space-y-3">
            {projects.map((proj) => (
              <div key={proj.id} className="p-4 rounded-2xl bg-canvas border border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-burgundy">{proj.id}</span>
                    <h3 className="font-heading font-bold text-sm text-charcoal">{proj.name}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      DFM {proj.analysis.manufacturabilityScore}%
                    </span>
                  </div>
                  <div className="text-xs text-charcoal-muted flex items-center gap-4">
                    <span>File: <strong className="font-mono text-charcoal">{proj.fileName}</strong></span>
                    <span>Quantity: <strong className="font-mono text-charcoal">{proj.quantity} pcs</strong></span>
                    <span>Material: <strong className="text-charcoal">{proj.material}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setActiveProject(proj);
                      setActiveView('analysis');
                    }}
                    className="px-3 py-1.5 rounded-xl border border-outline-variant bg-white text-xs font-bold text-charcoal hover:bg-canvas"
                  >
                    {t('Inspect 3D Geometry', 'فحص النموذج 3D')}
                  </button>

                  <button
                    onClick={() => {
                      setActiveProject(proj);
                      setActiveView('quotations');
                    }}
                    className="px-4 py-1.5 rounded-xl bg-burgundy hover:bg-burgundy-hover text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t('Submit Binding Quote', 'تقديم عرض سعر')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Admin Dashboard
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold">
              {t('Masna3ak Platform Operations', 'إدارة منصة مصنعك')}
            </span>
          </div>
          <h1 className="text-xl font-heading font-extrabold text-charcoal mt-1">
            {t('Administrative Control & Egyptian Workshop Audit', 'لوحة التحكم والتدقيق على المصانع المصرية')}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-purple-50 text-purple-800 text-xs font-mono font-bold border border-purple-200">
            System Status: 100% Operational
          </span>
        </div>
      </div>

      {/* Admin KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
          <span className="text-xs text-charcoal-muted block">{t('Total Registered Users', 'إجمالي المستخدمين')}</span>
          <span className="font-heading font-extrabold text-2xl text-charcoal mt-1 block">1,480</span>
          <span className="text-[10px] text-emerald-700 font-bold mt-1 block">+18% this week</span>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
          <span className="text-xs text-charcoal-muted block">{t('Egyptian Manufacturers', 'المصانع والورش المسجلة')}</span>
          <span className="font-heading font-extrabold text-2xl text-charcoal mt-1 block">48</span>
          <span className="text-[10px] text-purple-700 font-bold mt-1 block">6 governorates</span>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
          <span className="text-xs text-charcoal-muted block">{t('Estimated Pipeline Value', 'إجمالي قيمة عروض الأسعار')}</span>
          <span className="font-heading font-extrabold text-2xl text-charcoal font-mono mt-1 block">
            640,000 <span className="text-xs font-normal text-charcoal-muted">EGP</span>
          </span>
          <span className="text-[10px] text-emerald-700 font-bold mt-1 block">Across all orders</span>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
          <span className="text-xs text-charcoal-muted block">{t('Defect Prevention Rate', 'معدل تجنب عيوب التصنيع')}</span>
          <span className="font-heading font-extrabold text-2xl text-emerald-700 mt-1 block">94.8%</span>
          <span className="text-[10px] text-charcoal-muted mt-1 block">Filtered by AI DFM check</span>
        </div>
      </div>

      {/* Pending Workshop Approvals Table */}
      <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle space-y-4">
        <h2 className="text-sm font-heading font-bold text-charcoal">
          {t('Egyptian Workshop Verification Queue (CMM / ISO Compliance)', 'طلبات اعتماد المصانع والورش الجديدة')}
        </h2>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-canvas border border-outline-variant flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-xs text-charcoal">Suez Gulf Metal Casting & CNC</h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                  Under Audit
                </span>
              </div>
              <p className="text-[11px] text-charcoal-muted mt-0.5">
                Ain Sokhna Industrial Belt, Suez • 4-axis HAAS CNC & Bronze Casting
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors">
                {t('Approve Workshop', 'اعتماد الورشة')}
              </button>
              <button className="px-3 py-1.5 rounded-lg bg-canvas-muted text-charcoal-muted font-bold text-xs hover:bg-red-50 hover:text-red-600 transition-colors">
                {t('Reject', 'رفض')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
