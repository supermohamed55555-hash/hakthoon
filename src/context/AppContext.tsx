import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Language, 
  UserRole, 
  Project, 
  EgyptianManufacturer, 
  Quotation, 
  OrderItem, 
  ManufacturingCategory,
  OrderStatus
} from '../types';
import { EGYPTIAN_MANUFACTURERS, SAMPLE_PROJECTS, SAMPLE_QUOTATIONS, SAMPLE_ORDERS } from '../data/mockData';

interface NotificationMessage {
  id: string;
  type: 'success' | 'info' | 'warning';
  title: string;
  message: string;
  time: string;
}

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  activeView: string;
  setActiveView: (view: string) => void;
  projects: Project[];
  activeProject: Project;
  setActiveProject: (project: Project) => void;
  manufacturers: EgyptianManufacturer[];
  selectedCategoryFilter: ManufacturingCategory | 'all';
  setSelectedCategoryFilter: (cat: ManufacturingCategory | 'all') => void;
  quotations: Quotation[];
  orders: OrderItem[];
  isUploadOpen: boolean;
  setIsUploadOpen: (open: boolean) => void;
  isAskAiOpen: boolean;
  setIsAskAiOpen: (open: boolean) => void;
  notifications: NotificationMessage[];
  addNotification: (notif: Omit<NotificationMessage, 'id' | 'time'>) => void;
  addNewProject: (project: Project) => void;
  requestQuote: (projectId: string, manufacturerId: string) => void;
  acceptQuote: (quotationId: string) => void;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
  t: (en: string, ar: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [userRole, setUserRole] = useState<UserRole>('customer');
  const [activeView, setActiveView] = useState<string>('landing');
  const [projects, setProjects] = useState<Project[]>(SAMPLE_PROJECTS);
  const [activeProject, setActiveProject] = useState<Project>(SAMPLE_PROJECTS[0]);
  const [manufacturers, setManufacturers] = useState<EgyptianManufacturer[]>(EGYPTIAN_MANUFACTURERS);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<ManufacturingCategory | 'all'>('all');
  const [quotations, setQuotations] = useState<Quotation[]>(SAMPLE_QUOTATIONS);
  const [orders, setOrders] = useState<OrderItem[]>(SAMPLE_ORDERS);
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [isAskAiOpen, setIsAskAiOpen] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<NotificationMessage[]>([
    {
      id: 'notif-1',
      type: 'info',
      title: 'AI DFM Engine Ready',
      message: 'Upload STL, STEP, or Graphic artwork for automated manufacturing analysis.',
      time: 'Just now'
    }
  ]);

  // Update HTML dir and lang on language change
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const toggleLanguage = () => {
    setLanguage(prev => (prev === 'en' ? 'ar' : 'en'));
  };

  const addNotification = (notif: Omit<NotificationMessage, 'id' | 'time'>) => {
    const newNotif: NotificationMessage = {
      ...notif,
      id: `notif-${Date.now()}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setNotifications(prev => [newNotif, ...prev.slice(0, 9)]);
  };

  const addNewProject = (project: Project) => {
    setProjects(prev => [project, ...prev]);
    setActiveProject(project);
    setActiveView('analysis');
    addNotification({
      type: 'success',
      title: language === 'ar' ? 'تم اكتمال الفحص بالذكاء الاصطناعي' : 'AI DFM Analysis Completed',
      message: language === 'ar'
        ? `تم فحص الملف ${project.fileName} بنجاح وحساب التكلفة التقديرية بالجنيه المصري.`
        : `Inspected ${project.fileName} successfully. Cost estimated in EGP.`
    });
  };

  const requestQuote = (projectId: string, manufacturerId: string) => {
    const mfg = manufacturers.find(m => m.id === manufacturerId);
    const proj = projects.find(p => p.id === projectId) || activeProject;
    if (!mfg) return;

    const newQuo: Quotation = {
      id: `QUO-${Math.floor(100 + Math.random() * 900)}`,
      projectId: proj.id,
      projectName: proj.name,
      manufacturerId: mfg.id,
      manufacturerName: mfg.name,
      manufacturerCity: mfg.city,
      unitPriceEgp: proj.costEstimate.unitPriceEgp,
      totalPriceEgp: proj.costEstimate.totalPriceEgp,
      durationDays: mfg.leadTimeDays,
      material: proj.material,
      finishing: 'Standard Industrial QC & Deburr',
      validUntil: '2026-12-30',
      manufacturerNotes: 'RFQ received via Masna3ak AI. Design reviewed and within machine work envelope.',
      status: 'pending',
      submittedDate: new Date().toISOString().split('T')[0]
    };

    setQuotations(prev => [newQuo, ...prev]);
    addNotification({
      type: 'success',
      title: language === 'ar' ? 'تم إرسال طلب عرض السعر' : 'Quotation Request Sent',
      message: language === 'ar' 
        ? `تم إرسال ملف التصميم إلى ${mfg.nameAr}. ستصلك المراجعة قريباً.`
        : `Sent RFQ to ${mfg.name}. You will be notified once reviewed.`
    });
  };

  const acceptQuote = (quotationId: string) => {
    const quo = quotations.find(q => q.id === quotationId);
    if (!quo) return;

    setQuotations(prev => prev.map(q => q.id === quotationId ? { ...q, status: 'accepted' } : q));

    // Create an order
    const newOrder: OrderItem = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      orderNumber: `MSN-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      projectId: quo.projectId,
      projectName: quo.projectName,
      category: activeProject.category,
      customerId: 'usr-101',
      customerName: 'Engineering Prototype Client',
      manufacturerId: quo.manufacturerId,
      manufacturerName: quo.manufacturerName,
      manufacturerCity: quo.manufacturerCity,
      quantity: activeProject.quantity || 1,
      totalPriceEgp: quo.totalPriceEgp,
      status: 'confirmed',
      statusUpdatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      shippingPartner: 'Bosta Express Egypt',
      trackingCode: `BST-EG-${Math.floor(100000 + Math.random() * 900000)}`,
      paymentMethod: 'Paymob Card',
      paymentStatus: 'paid',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      estimatedDeliveryDate: '2026-12-08'
    };

    setOrders(prev => [newOrder, ...prev]);
    setActiveView('orders');
    addNotification({
      type: 'success',
      title: language === 'ar' ? 'تم تأكيد الطلب والانتقال للتصنيع' : 'Order Confirmed for Production',
      message: language === 'ar'
        ? `طلب رقم ${newOrder.orderNumber} معتمد، وبدأ المصنع في التجهيز.`
        : `Order ${newOrder.orderNumber} created. Manufacturer will begin production.`
    });
  };

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus, statusUpdatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16) } : o));
    addNotification({
      type: 'info',
      title: language === 'ar' ? 'تم تحديث حالة الطلب' : 'Order Status Updated',
      message: language === 'ar' ? `أصبحت حالة الطلب الآن: ${newStatus}` : `Order status changed to: ${newStatus}`
    });
  };

  const t = (en: string, ar: string) => (language === 'ar' ? ar : en);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        userRole,
        setUserRole,
        activeView,
        setActiveView,
        projects,
        activeProject,
        setActiveProject,
        manufacturers,
        selectedCategoryFilter,
        setSelectedCategoryFilter,
        quotations,
        orders,
        isUploadOpen,
        setIsUploadOpen,
        isAskAiOpen,
        setIsAskAiOpen,
        notifications,
        addNotification,
        addNewProject,
        requestQuote,
        acceptQuote,
        updateOrderStatus,
        t
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
