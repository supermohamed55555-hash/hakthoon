import React, { useState, useEffect } from 'react';
import {
  Factory,
  FileText,
  Download,
  Send,
  XCircle,
  CheckCircle2,
  Plus,
  Trash2,
  Save,
  Sparkles,
  Package,
  Wrench,
  Building2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { platformApi } from '../../services/api';
import { EgyptianManufacturer, OrderStatus, Quotation } from '../../types';
import { ORDER_STATUS_STEPS } from '../../data/mockData';

type PortalTab = 'requests' | 'orders' | 'profile' | 'capabilities';

export const ManufacturerPortal: React.FC = () => {
  const {
    quotations,
    orders,
    projects,
    setActiveProject,
    navigateTo,
    refreshWorkspaceData,
    addNotification,
    t,
    language,
  } = useApp();

  const [tab, setTab] = useState<PortalTab>('requests');
  const [profile, setProfile] = useState<EgyptianManufacturer | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  // Quote submission drawer/form state
  const [activeQuoteId, setActiveQuoteId] = useState<string | null>(null);
  const [unitPriceEgp, setUnitPriceEgp] = useState<number>(450);
  const [additionalFeesEgp, setAdditionalFeesEgp] = useState<number>(0);
  const [durationDays, setDurationDays] = useState<number>(3);
  const [quoteMaterial, setQuoteMaterial] = useState<string>('Aluminum 6061-T6');
  const [quoteFinishing, setQuoteFinishing] = useState<string>('Bead Blasted + Anodized');
  const [validUntil, setValidUntil] = useState<string>('2026-12-30');
  const [quoteNotes, setQuoteNotes] = useState<string>('');

  // Capabilities state
  const [capCategories, setCapCategories] = useState<string[]>([]);
  const [capFormats, setCapFormats] = useState<string[]>([]);
  const [capMachines, setCapMachines] = useState<Array<{ name: string; specs: string }>>([]);
  const [capMaterials, setCapMaterials] = useState<string[]>([]);
  const [newMachineName, setNewMachineName] = useState('');
  const [newMachineSpecs, setNewMachineSpecs] = useState('');
  const [newMaterial, setNewMaterial] = useState('');

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const res = await platformApi.getMyManufacturerProfile();
        if (active) {
          setProfile(res.manufacturer);
          setCapCategories(res.manufacturer.categories);
          setCapFormats(res.manufacturer.supportedFormats);
          setCapMachines(res.manufacturer.machines);
          setCapMaterials(res.manufacturer.supportedMaterials);
        }
      } catch {
        // Not linked or unavailable
      } finally {
        if (active) setLoadingProfile(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const totalRequests = quotations.length;
  const pendingRequests = quotations.filter((q) => q.status === 'requested' || q.status === 'pending').length;
  const activeOrdersCount = orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'delivered').length;
  const revenueEgp = orders.reduce((acc, o) => acc + (o.totalPriceEgp || 0), 0);

  const openRespondForm = (q: Quotation) => {
    setActiveQuoteId(q.id);
    setUnitPriceEgp(q.unitPriceEgp > 0 ? q.unitPriceEgp : 480);
    setAdditionalFeesEgp(q.additionalFeesEgp || 0);
    setDurationDays(q.durationDays || 3);
    setQuoteMaterial(q.material || 'Aluminum 6061-T6');
    setQuoteFinishing(q.finishing || 'Standard Industrial QC');
    setValidUntil(q.validUntil || '2026-12-30');
    setQuoteNotes(q.manufacturerNotes || '');
  };

  const draftAiQuoteNote = (q: Quotation) => {
    setQuoteNotes(
      `Inspected ${q.projectName} (${q.requestedQuantity || 1} pcs) against our machine envelope in ${
        profile?.city || 'Egypt'
      }. Ready to machine in ${quoteMaterial} with ${quoteFinishing} within ${durationDays} business days, including dimensional QC.`
    );
  };

  const handleSubmitQuote = async (e: React.FormEvent, quoteId: string) => {
    e.preventDefault();
    setSaving(true);
    try {
      await platformApi.respondToQuotation(quoteId, {
        action: 'submit',
        unitPriceEgp,
        durationDays,
        material: quoteMaterial,
        finishing: quoteFinishing,
        additionalFeesEgp,
        validUntil,
        manufacturerNotes: quoteNotes,
      });
      await refreshWorkspaceData();
      setActiveQuoteId(null);
      addNotification({
        type: 'success',
        title: t('Binding Quotation Submitted', 'تم إرسال عرض السعر الرسمي'),
        message: t('Customer can now review and accept your offer.', 'يمكن للعميل الآن مراجعة العرض واعتماده.'),
      });
    } catch (err) {
      addNotification({
        type: 'warning',
        title: 'Error',
        message: err instanceof Error ? err.message : 'Failed to submit quotation.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRejectQuote = async (quoteId: string) => {
    setSaving(true);
    try {
      await platformApi.respondToQuotation(quoteId, {
        action: 'reject',
        manufacturerNotes: 'Declined due to current machine scheduling capacity.',
      });
      await refreshWorkspaceData();
      addNotification({
        type: 'info',
        title: t('Request Rejected', 'تم رفض الطلب'),
        message: t('Quotation request marked as rejected.', 'تم تحديث حالة الطلب إلى مرفوض.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadFile = async (projectId: string, fileName: string) => {
    try {
      const { buffer, contentType } = await platformApi.fetchProjectFileBuffer(projectId);
      const blob = new Blob([buffer], { type: contentType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      addNotification({
        type: 'warning',
        title: t('File Download Notice', 'تنبيه التنزيل'),
        message: err instanceof Error ? err.message : 'Demo records use procedural 3D models without binary files.',
      });
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await platformApi.updateOrderStatusApi(orderId, status);
      await refreshWorkspaceData();
      addNotification({
        type: 'success',
        title: t('Order Status Updated', 'تم تحديث حالة الطلب'),
        message: `Order ${orderId} → ${status}`,
      });
    } catch (err) {
      addNotification({
        type: 'warning',
        title: 'Update Failed',
        message: err instanceof Error ? err.message : 'Could not update order status.',
      });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const res = await platformApi.updateManufacturerProfile({
        name: profile.name,
        nameAr: profile.nameAr,
        about: profile.about,
        aboutAr: profile.aboutAr,
        governorate: profile.governorate,
        city: profile.city,
        minOrderQty: profile.minOrderQty,
        indicativeStartingPriceEgp: profile.indicativeStartingPriceEgp,
        leadTimeDays: profile.leadTimeDays,
        contactPhone: profile.contact.phone,
        contactWhatsapp: profile.contact.whatsapp,
        contactEmail: profile.contact.email,
      });
      setProfile(res.manufacturer);
      await refreshWorkspaceData();
      addNotification({
        type: 'success',
        title: t('Business Profile Saved', 'تم حفظ بيانات المصنع'),
        message: t('Workshop profile updated in SQLite database.', 'تم تحديث بيانات المصنع في قاعدة البيانات.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCapabilities = async () => {
    setSaving(true);
    try {
      const res = await platformApi.updateManufacturerCapabilities({
        categories: capCategories,
        supportedFormats: capFormats,
        machines: capMachines,
        supportedMaterials: capMaterials,
      });
      setProfile(res.manufacturer);
      await refreshWorkspaceData();
      addNotification({
        type: 'success',
        title: t('Capabilities Updated', 'تم تحديث قدرات التصنيع'),
        message: t('Matching engine will now rank your shop using these capabilities.', 'تم تحديث الماكينات والخامات بنجاح.'),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Top Portal Header */}
      <div className="p-6 rounded-2xl bg-white border border-outline-variant shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-burgundy text-white flex items-center justify-center text-xl">
            <Factory className="w-6 h-6 text-sand" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-heading font-extrabold text-charcoal">
                {profile ? (language === 'ar' ? profile.nameAr : profile.name) : t('Manufacturer Portal', 'بوابة المصنع')}
              </h1>
              {profile && (
                <span className="px-2.5 py-0.5 rounded-full bg-sand text-sand-dark text-[10px] font-bold uppercase">
                  {profile.approvalStatus}
                </span>
              )}
            </div>
            <p className="text-xs text-charcoal-muted mt-0.5">
              {profile
                ? `${profile.city}, ${profile.governorate} • MOQ ${profile.minOrderQty} pcs`
                : loadingProfile
                ? 'Loading workshop profile...'
                : 'Manufacturer Workspace'}
            </p>
          </div>
        </div>

        {/* Portal Tab Switcher */}
        <div className="flex flex-wrap gap-1.5 bg-canvas p-1 rounded-xl border border-outline-variant">
          {[
            { id: 'requests' as const, en: 'Quotation Requests', ar: 'طلبات التسعير', icon: FileText },
            { id: 'orders' as const, en: 'Orders', ar: 'الطلبات', icon: Package },
            { id: 'profile' as const, en: 'Business Profile', ar: 'بيانات المصنع', icon: Building2 },
            { id: 'capabilities' as const, en: 'Capabilities', ar: 'الماكينات والخامات', icon: Wrench },
          ].map((tb) => (
            <button
              key={tb.id}
              type="button"
              onClick={() => setTab(tb.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-heading font-semibold flex items-center gap-1.5 transition-colors ${
                tab === tb.id ? 'bg-burgundy text-white' : 'text-charcoal-muted hover:text-charcoal'
              }`}
            >
              <tb.icon className="w-3.5 h-3.5" />
              <span>{t(tb.en, tb.ar)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 5 Overview KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-outline-variant shadow-subtle">
          <span className="text-xs text-charcoal-muted block">{t('Total RFQs', 'إجمالي الطلبات')}</span>
          <span className="font-mono font-bold text-2xl text-charcoal mt-1 block">{totalRequests}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-outline-variant shadow-subtle">
          <span className="text-xs text-charcoal-muted block">{t('Pending RFQs', 'طلبات معلقة')}</span>
          <span className="font-mono font-bold text-2xl text-burgundy mt-1 block">{pendingRequests}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-outline-variant shadow-subtle">
          <span className="text-xs text-charcoal-muted block">{t('Active Orders', 'طلبات جارية')}</span>
          <span className="font-mono font-bold text-2xl text-charcoal mt-1 block">{activeOrdersCount}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-outline-variant shadow-subtle">
          <span className="text-xs text-charcoal-muted block">{t('Completed Orders', 'طلبات مكتملة')}</span>
          <span className="font-mono font-bold text-2xl text-mfg-success mt-1 block">{completedOrdersCount}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-outline-variant shadow-subtle col-span-2 md:col-span-1">
          <span className="text-xs text-charcoal-muted block">{t('Revenue Summary', 'إجمالي الإيرادات')}</span>
          <span dir="ltr" className="font-mono font-bold text-xl text-charcoal mt-1 block tabular-nums">
            {revenueEgp.toLocaleString()} EGP
          </span>
        </div>
      </div>

      {/* TAB 1: Quotation Requests */}
      {tab === 'requests' && (
        <div className="space-y-4">
          {quotations.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white border border-outline-variant text-center text-xs text-charcoal-muted">
              {t('No incoming quotation requests yet.', 'لا توجد طلبات تسعير واردة حالياً.')}
            </div>
          ) : (
            quotations.map((q) => {
              const linkedProj = projects.find((p) => p.id === q.projectId);
              const isEditing = activeQuoteId === q.id;

              return (
                <div key={q.id} className="p-5 rounded-2xl bg-white border border-outline-variant shadow-subtle space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-burgundy">{q.id}</span>
                        <h3 className="font-heading font-bold text-sm text-charcoal">{q.projectName}</h3>
                        <span className="px-2 py-0.5 rounded-full bg-canvas border border-outline-variant text-[10px] font-mono uppercase">
                          {q.status}
                        </span>
                      </div>
                      <div className="text-xs text-charcoal-muted flex flex-wrap items-center gap-3">
                        <span>Qty: <strong className="font-mono text-charcoal">{q.requestedQuantity || 1} pcs</strong></span>
                        <span>Material: <strong className="text-charcoal">{q.material}</strong></span>
                        <span>File: <strong className="font-mono text-charcoal">{q.projectFileName || 'CAD File'}</strong></span>
                      </div>
                      {q.customerNotes && (
                        <p className="text-xs text-charcoal-muted italic">
                          Customer note: "{q.customerNotes}"
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {linkedProj && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveProject(linkedProj);
                            navigateTo('analysis');
                          }}
                          className="px-3 py-2 rounded-xl border border-outline-variant bg-canvas hover:bg-white text-xs font-heading font-semibold text-charcoal"
                        >
                          {t('Inspect 3D', 'معاينة 3D')}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDownloadFile(q.projectId, q.projectFileName || 'design.stl')}
                        className="px-3 py-2 rounded-xl border border-outline-variant bg-canvas hover:bg-white text-xs font-heading font-semibold text-charcoal flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5 text-burgundy" />
                        <span>{t('Download Design', 'تنزيل التصميم')}</span>
                      </button>

                      {q.status !== 'accepted' && q.status !== 'rejected' && (
                        <>
                          <button
                            type="button"
                            onClick={() => openRespondForm(q)}
                            className="px-4 py-2 rounded-xl bg-burgundy hover:bg-burgundy-hover text-white text-xs font-heading font-bold flex items-center gap-1.5"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{t('Submit Quote', 'تقديم عرض سعر')}</span>
                          </button>

                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleRejectQuote(q.id)}
                            className="px-3 py-2 rounded-xl bg-mfg-error-bg text-mfg-error text-xs font-heading font-bold flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{t('Reject', 'رفض')}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Binding Quote Submission Form */}
                  {isEditing && (
                    <form
                      onSubmit={(e) => handleSubmitQuote(e, q.id)}
                      className="p-4 rounded-xl bg-canvas border border-outline-variant space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-heading font-bold text-burgundy">
                          {t('Submit Official Manufacturer Quotation (EGP)', 'إرسال عرض السعر الرسمي (ج.م)')}
                        </h4>
                        <button
                          type="button"
                          onClick={() => draftAiQuoteNote(q)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-burgundy/30 text-[11px] font-heading font-bold text-burgundy flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>{t('Draft Engineering Note', 'توليد ملاحظة هندسية')}</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">{t('Unit Price (EGP)', 'سعر القطعة')}</label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={unitPriceEgp}
                            onChange={(e) => setUnitPriceEgp(Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-lg bg-white border border-outline-variant font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">{t('Additional Fees (EGP)', 'رسوم إضافية')}</label>
                          <input
                            type="number"
                            min={0}
                            value={additionalFeesEgp}
                            onChange={(e) => setAdditionalFeesEgp(Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-lg bg-white border border-outline-variant font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">{t('Duration (Days)', 'المدة (أيام)')}</label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={durationDays}
                            onChange={(e) => setDurationDays(Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-lg bg-white border border-outline-variant font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">{t('Valid Until', 'صالح حتى')}</label>
                          <input
                            type="date"
                            value={validUntil}
                            onChange={(e) => setValidUntil(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-white border border-outline-variant font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">{t('Material Spec', 'الخامة')}</label>
                          <input
                            type="text"
                            value={quoteMaterial}
                            onChange={(e) => setQuoteMaterial(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-white border border-outline-variant"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">{t('Finishing Details', 'التشطيب')}</label>
                          <input
                            type="text"
                            value={quoteFinishing}
                            onChange={(e) => setQuoteFinishing(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-white border border-outline-variant"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold mb-1">{t('Manufacturer Notes', 'ملاحظات المصنع')}</label>
                        <textarea
                          rows={2}
                          value={quoteNotes}
                          onChange={(e) => setQuoteNotes(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-white border border-outline-variant text-xs"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
                        <div className="text-xs font-mono font-bold text-charcoal">
                          {t('Total Quote:', 'الإجمالي:')}{' '}
                          <span className="text-burgundy">
                            {Math.round(unitPriceEgp * (q.requestedQuantity || 1) + additionalFeesEgp).toLocaleString()} EGP
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveQuoteId(null)}
                            className="px-3 py-1.5 rounded-lg border border-outline-variant bg-white text-xs font-semibold"
                          >
                            {t('Cancel', 'إلغاء')}
                          </button>
                          <button
                            type="submit"
                            disabled={saving}
                            className="px-4 py-1.5 rounded-lg bg-burgundy text-white text-xs font-bold"
                          >
                            {saving ? t('Saving...', 'جاري الحفظ...') : t('Send Binding Quote', 'إرسال العرض النهائي')}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: Orders Management */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white border border-outline-variant text-center text-xs text-charcoal-muted">
              {t('No production orders assigned yet.', 'لا توجد أوامر تصنيع حالياً.')}
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="p-5 rounded-2xl bg-white border border-outline-variant shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-burgundy">{ord.orderNumber}</span>
                    <h3 className="font-heading font-bold text-sm text-charcoal">{ord.projectName}</h3>
                  </div>
                  <div className="text-xs text-charcoal-muted flex flex-wrap gap-3">
                    <span>Client: <strong className="text-charcoal">{ord.customerName}</strong></span>
                    <span>Qty: <strong className="font-mono text-charcoal">{ord.quantity} pcs</strong></span>
                    <span dir="ltr" className="font-mono font-bold text-charcoal">{ord.totalPriceEgp.toLocaleString()} EGP</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs text-charcoal-muted">{t('Production Status:', 'الحالة:')}</label>
                  <select
                    value={ord.status}
                    onChange={(e) => handleOrderStatusChange(ord.id, e.target.value as OrderStatus)}
                    className="px-3 py-2 rounded-xl bg-canvas border border-outline-variant text-xs font-heading font-bold text-charcoal"
                  >
                    {ORDER_STATUS_STEPS.map((st) => (
                      <option key={st.key} value={st.key}>
                        {language === 'ar' ? st.labelAr : st.labelEn}
                      </option>
                    ))}
                    <option value="cancelled">{t('Cancelled', 'ملغي')}</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: Business Profile Editor */}
      {tab === 'profile' && profile && (
        <form onSubmit={handleSaveProfile} className="p-6 rounded-2xl bg-white border border-outline-variant shadow-subtle space-y-4">
          <h2 className="text-sm font-heading font-bold text-charcoal">
            {t('Edit Workshop Business Profile', 'تعديل بيانات المصنع / الورشة')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold mb-1">{t('Business Name (EN)', 'اسم المصنع (EN)')}</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-canvas border border-outline-variant"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">{t('Business Name (AR)', 'اسم المصنع (AR)')}</label>
              <input
                type="text"
                value={profile.nameAr}
                onChange={(e) => setProfile({ ...profile, nameAr: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-canvas border border-outline-variant"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">{t('Governorate', 'المحافظة')}</label>
              <select
                value={profile.governorate}
                onChange={(e) => setProfile({ ...profile, governorate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-canvas border border-outline-variant"
              >
                {['Cairo', 'Giza', 'Sharqia', 'Alexandria', 'Qalyubia', 'Suez'].map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">{t('Industrial Zone / City', 'المدينة / المنطقة الصناعية')}</label>
              <input
                type="text"
                value={profile.city}
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-canvas border border-outline-variant"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">{t('Minimum Order Qty', 'الحد الأدنى للطلب')}</label>
              <input
                type="number"
                min={1}
                value={profile.minOrderQty}
                onChange={(e) => setProfile({ ...profile, minOrderQty: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-canvas border border-outline-variant font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">{t('Indicative Starting Price (EGP)', 'السعر المبدئي (ج.م)')}</label>
              <input
                type="number"
                min={10}
                value={profile.indicativeStartingPriceEgp}
                onChange={(e) => setProfile({ ...profile, indicativeStartingPriceEgp: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-canvas border border-outline-variant font-mono"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-semibold mb-1">{t('About Facility', 'نبذة عن المصنع')}</label>
            <textarea
              rows={3}
              value={profile.about}
              onChange={(e) => setProfile({ ...profile, about: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-canvas border border-outline-variant"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-burgundy hover:bg-burgundy-hover text-white text-xs font-heading font-bold flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? t('Saving...', 'جاري الحفظ...') : t('Save Profile Changes', 'حفظ التعديلات')}</span>
          </button>
        </form>
      )}

      {/* TAB 4: Manufacturing Capabilities */}
      {tab === 'capabilities' && (
        <div className="p-6 rounded-2xl bg-white border border-outline-variant shadow-subtle space-y-6 text-xs">
          <div className="space-y-2">
            <h3 className="font-heading font-bold text-charcoal">{t('Supported Categories', 'التصنيفات المدعومة')}</h3>
            <div className="flex flex-wrap gap-2">
              {['3d-printing', 'cnc-machining', 'tshirt-printing'].map((cat) => {
                const active = capCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setCapCategories((prev) => (active ? prev.filter((c) => c !== cat) : [...prev, cat]))
                    }
                    className={`px-3 py-1.5 rounded-xl border font-heading font-bold ${
                      active ? 'bg-burgundy text-white border-burgundy' : 'bg-canvas text-charcoal border-outline-variant'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-heading font-bold text-charcoal">{t('Supported CAD / Print File Formats', 'صيغ الملفات المدعومة')}</h3>
            <div className="flex flex-wrap gap-2">
              {['STL', 'OBJ', '3MF', 'STEP', 'STP', 'PNG', 'JPG', 'SVG', 'PDF'].map((fmt) => {
                const active = capFormats.includes(fmt);
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() =>
                      setCapFormats((prev) => (active ? prev.filter((f) => f !== fmt) : [...prev, fmt]))
                    }
                    className={`px-2.5 py-1 rounded-lg border font-mono font-bold ${
                      active ? 'bg-burgundy-container text-burgundy border-burgundy' : 'bg-canvas text-charcoal-muted border-outline-variant'
                    }`}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Machines Manager */}
          <div className="space-y-2">
            <h3 className="font-heading font-bold text-charcoal">{t('Available Machines', 'الماكينات المتاحة')}</h3>
            <div className="space-y-2">
              {capMachines.map((mc, i) => (
                <div key={i} className="p-3 rounded-xl bg-canvas border border-outline-variant flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-charcoal">{mc.name}</div>
                    <div className="font-mono text-charcoal-muted">{mc.specs}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCapMachines((prev) => prev.filter((_, idx) => idx !== i))}
                    className="p-1.5 text-mfg-error hover:bg-mfg-error-bg rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <input
                type="text"
                value={newMachineName}
                onChange={(e) => setNewMachineName(e.target.value)}
                placeholder={t('Machine name (e.g. Haas VF-2)', 'اسم الماكينة')}
                className="px-3 py-2 rounded-xl bg-canvas border border-outline-variant"
              />
              <input
                type="text"
                value={newMachineSpecs}
                onChange={(e) => setNewMachineSpecs(e.target.value)}
                placeholder={t('Specs / Tolerance', 'المواصفات والدقة')}
                className="px-3 py-2 rounded-xl bg-canvas border border-outline-variant"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newMachineName.trim()) return;
                  setCapMachines((prev) => [...prev, { name: newMachineName.trim(), specs: newMachineSpecs.trim() }]);
                  setNewMachineName('');
                  setNewMachineSpecs('');
                }}
                className="px-3 py-2 rounded-xl bg-canvas border border-outline hover:border-burgundy font-bold flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4 text-burgundy" />
                <span>{t('Add Machine', 'إضافة ماكينة')}</span>
              </button>
            </div>
          </div>

          {/* Materials Manager */}
          <div className="space-y-2">
            <h3 className="font-heading font-bold text-charcoal">{t('Stocked Materials', 'الخامات المتوفرة')}</h3>
            <div className="flex flex-wrap gap-2">
              {capMaterials.map((mat) => (
                <span key={mat} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-canvas border border-outline-variant font-mono">
                  {mat}
                  <button
                    type="button"
                    onClick={() => setCapMaterials((prev) => prev.filter((m) => m !== mat))}
                    className="text-mfg-error font-bold"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2 max-w-md pt-1">
              <input
                type="text"
                value={newMaterial}
                onChange={(e) => setNewMaterial(e.target.value)}
                placeholder={t('Add material (e.g. Titanium Grade 5)', 'إضافة خامة')}
                className="flex-1 px-3 py-2 rounded-xl bg-canvas border border-outline-variant"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newMaterial.trim()) return;
                  setCapMaterials((prev) => [...new Set([...prev, newMaterial.trim()])]);
                  setNewMaterial('');
                }}
                className="px-3 py-2 rounded-xl bg-canvas border border-outline hover:border-burgundy font-bold"
              >
                {t('Add', 'إضافة')}
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveCapabilities}
            className="px-5 py-2.5 rounded-xl bg-burgundy hover:bg-burgundy-hover text-white font-heading font-bold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{saving ? t('Saving...', 'جاري الحفظ...') : t('Save Capabilities to Database', 'حفظ قدرات المصنع')}</span>
          </button>
        </div>
      )}
    </div>
  );
};
