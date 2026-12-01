import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Language,
  UserRole,
  Project,
  EgyptianManufacturer,
  Quotation,
  OrderItem,
  ManufacturingCategory,
  OrderStatus,
  AuthUser,
  AppView,
  AuthMode,
} from '../types';
import { EGYPTIAN_MANUFACTURERS, SAMPLE_PROJECTS, SAMPLE_QUOTATIONS, SAMPLE_ORDERS } from '../data/mockData';
import { authApi, platformApi, getStoredToken, setStoredToken } from '../services/api';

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
  currentUser: AuthUser | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  authMode: AuthMode;
  setAuthMode: (mode: AuthMode) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  navigateTo: (view: AppView) => void;
  openAuth: (mode?: AuthMode) => void;
  loginWithCredentials: (email: string, password: string) => Promise<void>;
  registerAccount: (payload: {
    email: string;
    password: string;
    fullName: string;
    role: 'customer' | 'manufacturer';
    phone?: string;
    companyName?: string;
    governorate?: string;
    city?: string;
  }) => Promise<void>;
  logout: () => void;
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
  updateProjectEstimate: (projectId: string, payload: { material?: string; quantity?: number }) => Promise<void>;
  requestQuote: (projectId: string, manufacturerId: string) => void;
  sendQuoteRequests: (projectId: string, manufacturerIds: string[], customerNotes?: string) => Promise<void>;
  refreshWorkspaceData: () => Promise<void>;
  acceptQuote: (quotationId: string) => void;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
  t: (en: string, ar: string) => string;
}

const PROTECTED_VIEWS: AppView[] = ['dashboard', 'quotations', 'orders', 'admin'];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [userRole, setUserRole] = useState<UserRole>('customer');
  const [activeView, setActiveView] = useState<AppView>('landing');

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
      title: 'Masna3ak Workspace Ready',
      message: 'Sign in or explore live 3D CAD DFM inspection & Egyptian manufacturer matching.',
      time: 'Just now',
    },
  ]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const addNotification = useCallback((notif: Omit<NotificationMessage, 'id' | 'time'>) => {
    const newNotif: NotificationMessage = {
      ...notif,
      id: `notif-${Date.now()}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setNotifications((prev) => [newNotif, ...prev.slice(0, 9)]);
  }, []);

  const loadAuthenticatedData = useCallback(async () => {
    try {
      const [projRes, quoRes, ordRes] = await Promise.all([
        platformApi.getProjects(),
        platformApi.getQuotations(),
        platformApi.getOrders(),
      ]);
      if (projRes.projects.length > 0) {
        setProjects(projRes.projects);
        setActiveProject(projRes.projects[0]);
      } else {
        setProjects([]);
      }
      setQuotations(quoRes.quotations);
      setOrders(ordRes.orders);
    } catch {
      // Retain existing state if API call fails transiently
    }
  }, []);

  // Load public manufacturers + restore session on mount
  useEffect(() => {
    let mounted = true;
    const bootstrap = async () => {
      try {
        const mfgRes = await platformApi.getManufacturers();
        if (mounted && mfgRes.manufacturers.length > 0) {
          setManufacturers(mfgRes.manufacturers);
        }
      } catch {
        // Fallback to local mockData if backend isn't running
      }

      const token = getStoredToken();
      if (token) {
        try {
          const { user } = await authApi.me();
          if (mounted) {
            setCurrentUser(user);
            setUserRole(user.role);
            await loadAuthenticatedData();
          }
        } catch {
          setStoredToken(null);
        }
      }
      if (mounted) {
        setAuthLoading(false);
      }
    };
    bootstrap();
    return () => {
      mounted = false;
    };
  }, [loadAuthenticatedData]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  const navigateTo = (view: AppView) => {
    if (PROTECTED_VIEWS.includes(view) && !currentUser) {
      setAuthMode('login');
      setActiveView('auth');
      addNotification({
        type: 'warning',
        title: language === 'ar' ? 'تسجيل الدخول مطلوب' : 'Sign In Required',
        message:
          language === 'ar'
            ? 'يرجى تسجيل الدخول للوصول إلى لوحة التحكم والطلبات.'
            : 'Please sign in to access your protected workspace.',
      });
      return;
    }

    if (view === 'admin' && currentUser?.role !== 'admin') {
      addNotification({
        type: 'warning',
        title: language === 'ar' ? 'صلاحية غير كافية' : 'Admin Access Only',
        message:
          language === 'ar'
            ? 'هذه الصفحة مخصصة لمسؤولي منصة مصنعك فقط.'
            : 'Only platform administrators can access the admin panel.',
      });
      return;
    }

    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAuth = (mode: AuthMode = 'login') => {
    setAuthMode(mode);
    setActiveView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginWithCredentials = async (email: string, password: string) => {
    const { token, user } = await authApi.login(email, password);
    setStoredToken(token);
    setCurrentUser(user);
    setUserRole(user.role);
    await loadAuthenticatedData();
    setActiveView(user.role === 'admin' ? 'admin' : 'dashboard');
    addNotification({
      type: 'success',
      title: language === 'ar' ? `مرحباً ${user.fullName}` : `Welcome, ${user.fullName}`,
      message:
        language === 'ar'
          ? 'تم تسجيل الدخول بنجاح وتفعيل صلاحيات حسابك.'
          : `Signed in as ${user.role}. Workspace synchronized with database.`,
    });
  };

  const registerAccount = async (payload: {
    email: string;
    password: string;
    fullName: string;
    role: 'customer' | 'manufacturer';
    phone?: string;
    companyName?: string;
    governorate?: string;
    city?: string;
  }) => {
    const { token, user } = await authApi.signup(payload);
    setStoredToken(token);
    setCurrentUser(user);
    setUserRole(user.role);
    await loadAuthenticatedData();
    setActiveView('dashboard');
    addNotification({
      type: 'success',
      title: language === 'ar' ? 'تم إنشاء الحساب بنجاح' : 'Account Created',
      message:
        user.role === 'manufacturer'
          ? language === 'ar'
            ? 'تم تسجيل ورشتك بنجاح وهي الآن قيد مراجعة الإدارة.'
            : 'Manufacturer profile registered and queued for admin verification.'
          : language === 'ar'
          ? 'مرحباً بك في مصنعك! يمكنك الآن رفع تصاميمك.'
          : 'Welcome to Masna3ak! You can now upload CAD or apparel designs.',
    });
  };

  const logout = () => {
    setStoredToken(null);
    setCurrentUser(null);
    setUserRole('customer');
    setProjects(SAMPLE_PROJECTS);
    setActiveProject(SAMPLE_PROJECTS[0]);
    setQuotations(SAMPLE_QUOTATIONS);
    setOrders(SAMPLE_ORDERS);
    setActiveView('landing');
    addNotification({
      type: 'info',
      title: language === 'ar' ? 'تم تسجيل الخروج' : 'Signed Out',
      message: language === 'ar' ? 'تم إنهاء جلستك بأمان.' : 'Your session has been securely closed.',
    });
  };

  const addNewProject = (project: Project) => {
    setProjects((prev) => [project, ...prev]);
    setActiveProject(project);
    setActiveView('analysis');
    addNotification({
      type: 'success',
      title: language === 'ar' ? 'تم اكتمال الفحص بالذكاء الاصطناعي' : 'AI DFM Analysis Completed',
      message:
        language === 'ar'
          ? `تم فحص الملف ${project.fileName} بنجاح وحساب التكلفة التقديرية بالجنيه المصري.`
          : `Inspected ${project.fileName} successfully. Cost estimated in EGP.`,
    });
  };

  const updateProjectEstimate = async (projectId: string, payload: { material?: string; quantity?: number }) => {
    const res = await platformApi.recalculateEstimate(projectId, payload);
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, material: res.material, quantity: res.quantity, costEstimate: res.costEstimate }
          : p
      )
    );
    setActiveProject((prev) =>
      prev.id === projectId
        ? { ...prev, material: res.material, quantity: res.quantity, costEstimate: res.costEstimate }
        : prev
    );
    addNotification({
      type: 'success',
      title: language === 'ar' ? 'تم تحديث التكلفة التقديرية' : 'Cost Estimate Recalculated',
      message:
        language === 'ar'
          ? `التكلفة الجديدة: ${res.costEstimate.totalPriceEgp.toLocaleString()} ج.م (${res.quantity} قطعة).`
          : `Updated total estimate: ${res.costEstimate.totalPriceEgp.toLocaleString()} EGP (${res.quantity} units).`,
    });
  };

  const sendQuoteRequests = async (
    projectId: string,
    manufacturerIds: string[],
    customerNotes = ''
  ) => {
    if (!currentUser) {
      openAuth('login');
      return;
    }
    const res = await platformApi.createQuotationRequests({
      projectId,
      manufacturerIds,
      customerNotes,
    });
    setQuotations((prev) => [...res.quotations, ...prev]);
    addNotification({
      type: 'success',
      title: language === 'ar' ? 'تم إرسال طلبات التسعير' : 'Quotation Requests Dispatched',
      message:
        language === 'ar'
          ? `تم إرسال ${res.quotations.length} طلب عرض سعر وحفظه في قاعدة البيانات.`
          : `Sent ${res.quotations.length} RFQ(s) and saved to SQLite database.`,
    });
  };

  const refreshWorkspaceData = async () => {
    try {
      const mfgRes = await platformApi.getManufacturers();
      if (mfgRes.manufacturers.length > 0) {
        setManufacturers(mfgRes.manufacturers);
      }
    } catch {
      // ignore
    }
    if (currentUser) {
      await loadAuthenticatedData();
    }
  };

  const requestQuote = (projectId: string, manufacturerId: string) => {
    if (currentUser) {
      void sendQuoteRequests(projectId, [manufacturerId], '');
      return;
    }
    openAuth('login');
  };

  const acceptQuote = (quotationId: string) => {
    const quo = quotations.find((q) => q.id === quotationId);
    if (!quo) return;

    setQuotations((prev) => prev.map((q) => (q.id === quotationId ? { ...q, status: 'accepted' } : q)));

    const newOrder: OrderItem = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      orderNumber: `MSN-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      projectId: quo.projectId,
      projectName: quo.projectName,
      category: activeProject.category,
      customerId: currentUser?.id || 'usr-101',
      customerName: currentUser?.fullName || 'Engineering Prototype Client',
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
      estimatedDeliveryDate: '2026-12-08',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setActiveView('orders');
    addNotification({
      type: 'success',
      title: language === 'ar' ? 'تم تأكيد الطلب والانتقال للتصنيع' : 'Order Confirmed for Production',
      message:
        language === 'ar'
          ? `طلب رقم ${newOrder.orderNumber} معتمد، وبدأ المصنع في التجهيز.`
          : `Order ${newOrder.orderNumber} created. Manufacturer will begin production.`,
    });
  };

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: newStatus, statusUpdatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16) }
          : o
      )
    );
    addNotification({
      type: 'info',
      title: language === 'ar' ? 'تم تحديث حالة الطلب' : 'Order Status Updated',
      message: language === 'ar' ? `أصبحت حالة الطلب الآن: ${newStatus}` : `Order status changed to: ${newStatus}`,
    });
  };

  const t = (en: string, ar: string) => (language === 'ar' ? ar : en);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        currentUser,
        isAuthenticated: Boolean(currentUser),
        authLoading,
        authMode,
        setAuthMode,
        userRole,
        setUserRole,
        activeView,
        setActiveView,
        navigateTo,
        openAuth,
        loginWithCredentials,
        registerAccount,
        logout,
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
        updateProjectEstimate,
        requestQuote,
        sendQuoteRequests,
        refreshWorkspaceData,
        acceptQuote,
        updateOrderStatus,
        t,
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
