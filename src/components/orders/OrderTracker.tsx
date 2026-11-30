import React, { useState } from 'react';
import { 
  Package, 
  Truck, 
  CheckCircle2, 
  Clock, 
  CreditCard, 
  QrCode, 
  Building2, 
  ShieldCheck, 
  ArrowRight, 
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ORDER_STATUS_STEPS } from '../../data/mockData';
import { OrderStatus, OrderItem } from '../../types';

export const OrderTracker: React.FC = () => {
  const { orders, updateOrderStatus, t, language } = useApp();
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(orders[0] || null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedPaymentProvider, setSelectedPaymentProvider] = useState<'paymob' | 'fawry' | 'instapay'>('paymob');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  if (!selectedOrder) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center">
        <Package className="w-12 h-12 text-burgundy mx-auto mb-3" />
        <h2 className="text-lg font-heading font-bold text-charcoal">{t('No Orders Yet', 'لا توجد طلبات تصنيع حالياً')}</h2>
        <p className="text-xs text-charcoal-muted mt-1">{t('Accept a quotation to initiate manufacturing', 'قم بقبول أحد عروض الأسعار لبدء عملية التصنيع')}</p>
      </div>
    );
  }

  // Find current step index
  const currentStepIndex = ORDER_STATUS_STEPS.findIndex(s => s.key === selectedOrder.status);

  const handleSimulatePayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setIsPaymentModalOpen(false);
      updateOrderStatus(selectedOrder.id, 'confirmed');
    }, 1200);
  };

  const advanceStep = () => {
    if (currentStepIndex < ORDER_STATUS_STEPS.length - 1) {
      const nextStatus = ORDER_STATUS_STEPS[currentStepIndex + 1].key as OrderStatus;
      updateOrderStatus(selectedOrder.id, nextStatus);
      setSelectedOrder(prev => prev ? { ...prev, status: nextStatus } : null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
            {t('Active Manufacturing Work Order', 'أمر تشغيل وتصنيع ساري')}
          </span>
          <h1 className="text-xl font-heading font-extrabold text-charcoal mt-1 flex items-center gap-2">
            <span>{selectedOrder.projectName}</span>
            <span className="font-mono text-sm text-burgundy font-bold">#{selectedOrder.orderNumber}</span>
          </h1>
          <p className="text-xs text-charcoal-muted mt-0.5">
            {t('Manufacturer:', 'المصنع المسؤول:')} <span className="font-bold text-charcoal">{selectedOrder.manufacturerName}</span> ({selectedOrder.manufacturerCity})
          </p>
        </div>

        {/* Action button cluster */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPaymentModalOpen(true)}
            className="px-4 py-2 rounded-xl border border-outline-variant bg-canvas hover:bg-white text-xs font-bold text-charcoal flex items-center gap-2 transition-all shadow-xs"
          >
            <CreditCard className="w-4 h-4 text-burgundy" />
            <span>{t('Simulate Egyptian Payment', 'بوابة الدفع الإلكتروني (Paymob/فوري)')}</span>
          </button>

          <button
            onClick={advanceStep}
            disabled={currentStepIndex >= ORDER_STATUS_STEPS.length - 1}
            className="px-4 py-2 rounded-xl bg-burgundy hover:bg-burgundy-hover text-white text-xs font-bold transition-all shadow-subtle flex items-center gap-2 disabled:opacity-50"
            title="Advance production step for hackathon demo"
          >
            <span>{t('Advance Production Step (Demo)', 'تقديم مرحلة التصنيع (تجربة)')}</span>
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      {/* 8-Stage Precision Manufacturing Timeline */}
      <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle space-y-6">
        <h2 className="text-xs font-heading font-bold text-charcoal uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-burgundy" />
          <span>{t('Production & Logistics Lifecycle Tracking', 'تتبع دورة حياة التشغيل والشحن في مصر')}</span>
        </h2>

        {/* Stepper bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {ORDER_STATUS_STEPS.map((step, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;

            return (
              <div
                key={step.key}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  isCurrent
                    ? 'border-burgundy bg-burgundy-container text-burgundy font-bold shadow-xs ring-1 ring-burgundy/40'
                    : isCompleted
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-outline-variant bg-canvas text-charcoal-muted opacity-60'
                }`}
              >
                <div className="flex items-center justify-center mb-1.5">
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : isCurrent ? (
                    <span className="w-5 h-5 rounded-full bg-burgundy text-white font-mono text-xs flex items-center justify-center font-bold animate-pulse">
                      {step.stepNumber}
                    </span>
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-canvas-muted text-charcoal-muted font-mono text-xs flex items-center justify-center font-bold">
                      {step.stepNumber}
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-heading font-bold leading-tight">
                  {language === 'ar' ? step.labelAr : step.labelEn}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Details: Logistics & Commercial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Logistics & Dispatch Details */}
        <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle space-y-4">
          <h3 className="text-xs font-heading font-bold text-charcoal uppercase tracking-wider flex items-center gap-2">
            <Truck className="w-4 h-4 text-burgundy" />
            <span>{t('Egyptian Logistics & Delivery', 'بيانات الشحن والتوصيل المحلي')}</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-canvas border border-outline-variant flex items-center justify-between">
              <div>
                <span className="text-charcoal-muted block text-[10px] uppercase">{t('Courier Partner', 'شركة الشحن')}</span>
                <span className="font-bold text-charcoal font-heading">{selectedOrder.shippingPartner}</span>
              </div>
              <span className="font-mono text-xs font-bold text-burgundy bg-white px-2 py-1 rounded-md border border-outline-variant">
                {selectedOrder.trackingCode}
              </span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-outline-variant/60">
              <span className="text-charcoal-muted">{t('Destination', 'وجهة التسليم')}</span>
              <span className="font-semibold text-charcoal">Smart Village, Building B12, Giza</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-outline-variant/60">
              <span className="text-charcoal-muted">{t('Estimated Arrival', 'تاريخ الوصول المتوقع')}</span>
              <span className="font-mono font-bold text-charcoal">{selectedOrder.estimatedDeliveryDate}</span>
            </div>

            <div className="flex justify-between py-1.5">
              <span className="text-charcoal-muted">{t('Quality Inspection Certificate (QC)', 'شهادة فحص الجودة والأبعاد')}</span>
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Passed & Sealed</span>
              </span>
            </div>
          </div>
        </div>

        {/* Financial & Settlement Summary */}
        <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle space-y-4">
          <h3 className="text-xs font-heading font-bold text-charcoal uppercase tracking-wider flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-burgundy" />
            <span>{t('Financial Summary & Settlement (EGP)', 'الملخص المالي والفوترة')}</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-outline-variant/60">
              <span className="text-charcoal-muted">{t('Agreed Total Contract', 'إجمالي قيمة التعاقد')}</span>
              <span className="font-mono font-extrabold text-sm text-burgundy">
                {selectedOrder.totalPriceEgp.toLocaleString()} EGP
              </span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-outline-variant/60">
              <span className="text-charcoal-muted">{t('Payment Method', 'طريقة الدفع')}</span>
              <span className="font-semibold text-charcoal">{selectedOrder.paymentMethod}</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-outline-variant/60">
              <span className="text-charcoal-muted">{t('Payment Status', 'حالة السداد')}</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] uppercase">
                {selectedOrder.paymentStatus}
              </span>
            </div>

            <div className="flex justify-between py-1.5">
              <span className="text-charcoal-muted">{t('Escrow Protection', 'حماية الضمان المالي')}</span>
              <span className="text-charcoal font-semibold text-[11px]">
                {t('Funds released to workshop upon delivery QC', 'يتم تحويل المبلغ للورشة بعد فحص واستلام العميل')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Simulated Egyptian Payment Gateway Modal */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full border border-outline-variant shadow-elevated p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
              <div>
                <h3 className="font-heading font-bold text-sm text-charcoal">
                  {t('Egyptian Payment Gateway Demo', 'بوابة الدفع الإلكتروني في مصر')}
                </h3>
                <p className="text-[11px] text-charcoal-muted">Paymob • Fawry • InstaPay Simulation</p>
              </div>
              <button
                onClick={() => setIsPaymentModalOpen(false)}
                className="text-charcoal-muted hover:text-charcoal"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3">
              <div className="p-3 rounded-2xl bg-burgundy-container/40 border border-burgundy/20 flex justify-between items-center">
                <span className="text-xs font-semibold text-charcoal">{t('Total Amount Due:', 'المبلغ المطلوب سداده:')}</span>
                <span className="font-mono text-base font-extrabold text-burgundy">{selectedOrder.totalPriceEgp.toLocaleString()} EGP</span>
              </div>

              {/* Provider Choices */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setSelectedPaymentProvider('paymob')}
                  className={`w-full p-3 rounded-xl border text-left rtl:text-right flex items-center justify-between transition-all ${
                    selectedPaymentProvider === 'paymob'
                      ? 'border-burgundy bg-burgundy-container text-burgundy font-bold'
                      : 'border-outline-variant bg-canvas text-charcoal'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs">
                    <CreditCard className="w-4 h-4 text-blue-600" />
                    <span>Paymob (Visa / Mastercard / Meeza)</span>
                  </div>
                  {selectedPaymentProvider === 'paymob' && <CheckCircle2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPaymentProvider('fawry')}
                  className={`w-full p-3 rounded-xl border text-left rtl:text-right flex items-center justify-between transition-all ${
                    selectedPaymentProvider === 'fawry'
                      ? 'border-burgundy bg-burgundy-container text-burgundy font-bold'
                      : 'border-outline-variant bg-canvas text-charcoal'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs">
                    <Building2 className="w-4 h-4 text-amber-600" />
                    <span>Fawry Pay (كود فوري في المنافذ)</span>
                  </div>
                  {selectedPaymentProvider === 'fawry' && <CheckCircle2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPaymentProvider('instapay')}
                  className={`w-full p-3 rounded-xl border text-left rtl:text-right flex items-center justify-between transition-all ${
                    selectedPaymentProvider === 'instapay'
                      ? 'border-burgundy bg-burgundy-container text-burgundy font-bold'
                      : 'border-outline-variant bg-canvas text-charcoal'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs">
                    <QrCode className="w-4 h-4 text-purple-600" />
                    <span>InstaPay (تحويل لحظي بالرقم القومي / IPA)</span>
                  </div>
                  {selectedPaymentProvider === 'instapay' && <CheckCircle2 className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleSimulatePayment}
                disabled={isProcessingPayment}
                className="w-full py-3 rounded-2xl bg-burgundy hover:bg-burgundy-hover text-white font-bold text-xs flex items-center justify-center gap-2 shadow-elevated transition-all disabled:opacity-50"
              >
                {isProcessingPayment ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-sand" />
                    <span>{t('Processing with Egyptian Gateway...', 'جاري معالجة الدفع عبر البوابة المصرية...')}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t('Authorize Simulated Payment', 'تأكيد عملية الدفع التجريبية')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
