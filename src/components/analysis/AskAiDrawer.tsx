import React, { useState } from 'react';
import { 
  X, 
  Send, 
  Sparkles, 
  HelpCircle, 
  Cpu, 
  Lightbulb, 
  TrendingDown, 
  Wrench, 
  CheckCircle,
  FileCheck,
  Bot
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AskAiDrawer: React.FC = () => {
  const { isAskAiOpen, setIsAskAiOpen, activeProject, language, t } = useApp();

  const [inputQuery, setInputQuery] = useState('');
  const [messages, setMessages] = useState<Array<{ sender: 'ai' | 'user'; text: string; time: string }>>([
    {
      sender: 'ai',
      text: language === 'ar'
        ? `مرحباً بك! أنا مهندس الذكاء الاصطناعي لفحص التصاميم في منصة مصنعك. قمت بفحص ملفك الهندسي "${activeProject.fileName}" وتحليل مقاييسه (${activeProject.analysis.geometry.boundingBoxMm}). كيف أستطيع مساعدتك اليوم؟`
        : `Welcome! I am Masna3ak's AI Manufacturing & DFM Assistant. I have analyzed your design file "${activeProject.fileName}" with bounding envelope (${activeProject.analysis.geometry.boundingBoxMm}). How can I assist you with printability, cost reduction, or machining trade-offs?`,
      time: 'Just now'
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const presetQuestions = [
    {
      en: 'How can I reduce manufacturing cost?',
      ar: 'كيف يمكنني تقليل تكلفة التصنيع الإجمالية؟',
      icon: TrendingDown
    },
    {
      en: 'Why is my design flagged with a warning?',
      ar: 'لماذا تم تحديد تنبيه أو مشكلة في تصميمي؟',
      icon: HelpCircle
    },
    {
      en: 'Which Egyptian workshop material is best for this part?',
      ar: 'ما هي أفضل خامة مناسبة لهذه القطعة في ورش مصر؟',
      icon: Wrench
    },
    {
      en: 'Can this part be made with CNC machining instead?',
      ar: 'هل يمكن إنتاج هذه القطعة بالتشغيل الآلي CNC كبديل؟',
      icon: Cpu
    }
  ];

  const handleSend = (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim()) return;

    const userMsg = {
      sender: 'user' as const,
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInputQuery('');
    setIsTyping(true);

    // Simulate intelligent AI DFM Copilot tailored directly to the active project
    setTimeout(() => {
      let aiResponseText = '';
      const lower = textToSend.toLowerCase();

      if (lower.includes('cost') || lower.includes('تكلفة') || lower.includes('reduce') || lower.includes('تقليل')) {
        aiResponseText = language === 'ar'
          ? `بناءً على مقاييس القطعة الحالية (${activeProject.analysis.geometry.volumeCm3} cm³):
1. تقليل سُمك الجدران غير الحاملة إلى 1.5 مم يوفر 22% من وزن الخامة.
2. طلب كمية 20 قطعة بدلاً من ${activeProject.quantity} يمنحك خصماً فورياً بنسبة 18% من ورش العاشر من رمضان ومدينة 6 أكتوبر.
3. التبديل إلى تشطيب خشن قياسي (Standard As-Machined / Deburred) بدلاً من الطلاء الأنودي يوفر 180 ج.م للقطعة الواحدة.`
          : `Based on your part metrics (${activeProject.analysis.geometry.volumeCm3} cm³ volume):
1. Reducing non-load bearing wall thickness to 1.5mm saves ~22% material stock.
2. Increasing batch quantity from ${activeProject.quantity} to 20 units triggers tier-2 volume discounts with our 10th of Ramadan and 6th of October partners (~18% unit price reduction).
3. Selecting standard deburred finish instead of Mil-Spec hard anodizing saves ~180 EGP per part.`;
      } else if (lower.includes('warning') || lower.includes('تنبيه') || lower.includes('مشكلة') || lower.includes('issue')) {
        const primaryIssue = activeProject.analysis.issues[0];
        aiResponseText = language === 'ar'
          ? `المشكلة الرئيسية التي رصدها الذكاء الاصطناعي هي: "${primaryIssue.titleAr}".
- التفسير: ${primaryIssue.descriptionAr}
- التأثير الفعلي: ${primaryIssue.whyItMattersAr}
- الحل المقترح: ${primaryIssue.suggestedCorrectionAr}`
          : `The primary issue detected in your CAD geometry is: "${primaryIssue.name}".
- Detail: ${primaryIssue.description}
- Why it matters: ${primaryIssue.whyItMatters}
- Suggested fix: ${primaryIssue.suggestedCorrection}`;
      } else if (lower.includes('material') || lower.includes('خامة') || lower.includes('مادة')) {
        aiResponseText = language === 'ar'
          ? `بالنسبة لمتطلبات ${activeProject.name}:
- الخامة الموصى بها حالياً: ${activeProject.material}.
- البديل الاقتصادي المتوفر فوراً بمصر: ألومنيوم 6061-T6 للتفريز، أو نايلون كربوني (PA-CF) للطباعة ثلاثية الأبعاد، حيث تتوفر بكثرة في السوق المحلي بأسعار تنافسية وثبات حراري حتى 120 درجة مئوية.`
          : `For ${activeProject.name}:
- Currently selected: ${activeProject.material}.
- Best Egyptian workshop availability: Aluminum 6061-T6 for CNC or Carbon Fiber Nylon (PA-CF) for additive manufacturing. Both are widely stocked across Cairo and Borg El-Arab industrial hubs with fast turnaround.`;
      } else {
        aiResponseText = language === 'ar'
          ? `قمت بمراجعة استفسارك بخصوص ${activeProject.name}. القطعة قابلة للتصنيع بنسبة ${activeProject.analysis.manufacturabilityScore}% لدى ورش ومصانع مصر المسجلة. يمكنك إرسال طلب عرض سعر مباشر لثلاث ورش مختلفة لمقارنة مدة التنفيذ والتكلفة.`
          : `I reviewed your query regarding ${activeProject.name}. Your model has an AI manufacturability score of ${activeProject.analysis.manufacturabilityScore}%. It is ready to dispatch for competitive RFQs to our verified Egyptian manufacturing network.`;
      }

      setMessages(prev => [
        ...prev,
        {
          sender: 'ai',
          text: aiResponseText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setIsTyping(false);
    }, 800);
  };

  if (!isAskAiOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-canvas-card border-l border-outline-variant shadow-elevated flex flex-col animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="p-4 border-b border-outline-variant bg-burgundy text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <Bot className="w-5 h-5 text-sand" />
          </div>
          <div>
            <div className="font-heading font-bold text-sm flex items-center gap-2">
              <span>{t('AI Engineering Copilot', 'مساعد الذكاء الاصطناعي الهندسي')}</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <p className="text-white/70 text-xs font-mono">
              {activeProject.fileName}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAskAiOpen(false)}
          className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Preset Fast-Prompt Chips */}
      <div className="p-3 bg-canvas-muted/70 border-b border-outline-variant flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {presetQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(language === 'ar' ? q.ar : q.en)}
            className="shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-outline-variant text-[11px] font-medium text-charcoal hover:border-burgundy hover:text-burgundy transition-all"
          >
            <q.icon className="w-3 h-3 text-burgundy" />
            <span>{language === 'ar' ? q.ar : q.en}</span>
          </button>
        ))}
      </div>

      {/* Message History List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'ai' && (
              <div className="w-7 h-7 rounded-lg bg-burgundy-container text-burgundy flex items-center justify-center shrink-0 mt-1">
                <Sparkles className="w-4 h-4" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-burgundy text-white rounded-br-xs'
                  : 'bg-canvas border border-outline-variant text-charcoal rounded-bl-xs shadow-subtle'
              }`}
            >
              <div className="whitespace-pre-line">{msg.text}</div>
              <div
                className={`text-[10px] mt-1.5 ${
                  msg.sender === 'user' ? 'text-white/70 text-right' : 'text-charcoal-muted'
                }`}
              >
                {msg.time}
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-2 items-center text-xs text-charcoal-muted font-mono italic">
            <Sparkles className="w-4 h-4 text-burgundy animate-spin" />
            <span>{t('Analyzing CAD geometry & pricing rules...', 'جاري تحليل هندسة النموذج وقواعد التسعير...')}</span>
          </div>
        )}
      </div>

      {/* Input Composer */}
      <div className="p-3 border-t border-outline-variant bg-white">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={t('Ask about tolerances, materials, Egyptian workshops...', 'اسأل عن خامات التصنيع، التفاوتات، والورش في مصر...')}
            className="flex-1 bg-canvas border border-outline-variant rounded-xl px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-burgundy focus:ring-1 focus:ring-burgundy transition-all"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim()}
            className="bg-burgundy text-white p-2.5 rounded-xl hover:bg-burgundy-hover disabled:opacity-50 transition-all shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
