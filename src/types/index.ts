export type ManufacturingCategory = '3d-printing' | 'cnc-machining' | 'tshirt-printing';

export type UserRole = 'customer' | 'manufacturer' | 'admin';

export type Language = 'en' | 'ar';

export type Severity = 'critical' | 'warning' | 'info';

export type AppView =
  | 'landing'
  | 'auth'
  | 'analysis'
  | 'marketplace'
  | 'quotations'
  | 'orders'
  | 'dashboard'
  | 'admin';

export type AuthMode = 'login' | 'signup' | 'forgot-password';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string | null;
  companyName?: string | null;
  governorate?: string | null;
  city?: string | null;
  preferredLanguage?: string;
  isDemo?: boolean;
  manufacturerId?: string | null;
}

export interface DfmIssue {
  id: string;
  name: string;
  severity: Severity;
  titleAr: string;
  location?: string;
  description: string;
  descriptionAr: string;
  whyItMatters: string;
  whyItMattersAr: string;
  suggestedCorrection: string;
  suggestedCorrectionAr: string;
  hotspotCoordinates?: [number, number, number];
}

export interface GeometricAnalysis {
  dimensions: { x: number; y: number; z: number; unit: 'mm' };
  volumeCm3: number;
  surfaceAreaCm2: number;
  meshStatus: 'Watertight (Manifold)' | 'Defective' | 'Repaired' | 'Optimized';
  triangleCount: number;
  nonManifoldEdges: number;
  degenerateFaces: number;
  overhangAreaPercentage: number;
  minWallThicknessMm: number;
  boundingBoxMm: string;
}

export interface AiAnalysisReportData {
  projectId: string;
  category: ManufacturingCategory;
  fileName: string;
  fileSizeBytes: number;
  uploadedAt: string;
  engineMode?: 'gemini-ai' | 'deterministic-fallback' | string;
  geometry: GeometricAnalysis;
  issues: DfmIssue[];
  manufacturabilityScore: number;
  recommendedMethod: string;
  recommendedMethodAr: string;
  alternativeMethod: string;
  alternativeMethodAr: string;
  recommendationExplanation: string;
  recommendationExplanationAr: string;
  limitationsDisclaimer: string;
  limitationsDisclaimerAr: string;
  tshirtSpecs?: {
    imageResolution: string;
    dominantColors: string[];
    hasTransparency: boolean;
    recommendedTechnique: 'DTG (Direct-to-Garment)' | 'DTF (Direct-to-Film)' | 'Screen Printing' | 'Sublimation';
    vectorQuality: 'High' | 'Medium' | 'Low (Pixelated)';
  };
}

export interface CostEstimateBreakdown {
  materialCostEgp: number;
  machineTimeCostEgp: number;
  setupCostEgp: number;
  finishingCostEgp: number;
  volumeDiscountEgp: number;
  unitPriceEgp: number;
  totalPriceEgp: number;
  estimatedLeadDays: number;
  currency: 'EGP';
}

export interface EgyptianManufacturer {
  id: string;
  name: string;
  nameAr: string;
  badgeTitle: string;
  badgeTitleAr: string;
  logo: string;
  bannerImage: string;
  governorate: 'Cairo' | 'Giza' | 'Alexandria' | 'Sharqia' | 'Qalyubia' | 'Port Said' | 'Suez' | string;
  governorateAr: string;
  city: string;
  cityAr: string;
  latitude?: number | null;
  longitude?: number | null;
  rating: number;
  reviewCount: number;
  verified: boolean;
  isDemo?: boolean;
  approvalStatus?: string;
  categories: ManufacturingCategory[];
  supportedMaterials: string[];
  supportedFormats: string[];
  machines: { name: string; specs: string }[];
  minOrderQty: number;
  indicativeStartingPriceEgp: number;
  matchScore?: number;
  distanceKm?: number | null;
  matchReasons?: string[];
  matchReasonsAr?: string[];
  leadTimeDays: number;
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
  };
  about: string;
  aboutAr: string;
}

export interface Quotation {
  id: string;
  projectId: string;
  projectName: string;
  projectCategory?: ManufacturingCategory;
  projectFileName?: string;
  hasRealFile?: boolean;
  manufacturerId: string;
  manufacturerName: string;
  manufacturerCity: string;
  requestedQuantity?: number;
  customerNotes?: string;
  unitPriceEgp: number;
  totalPriceEgp: number;
  additionalFeesEgp?: number;
  durationDays: number;
  material: string;
  finishing: string;
  validUntil: string;
  manufacturerNotes: string;
  status: 'requested' | 'pending' | 'accepted' | 'rejected';
  submittedDate: string;
}

export type OrderStatus =
  | 'pending_confirmation'
  | 'awaiting_payment'
  | 'confirmed'
  | 'in_production'
  | 'quality_check'
  | 'ready_for_delivery'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  id: string;
  orderNumber: string;
  projectId: string;
  projectName: string;
  category: ManufacturingCategory;
  customerId: string;
  customerName: string;
  manufacturerId: string;
  manufacturerName: string;
  manufacturerCity: string;
  quantity: number;
  totalPriceEgp: number;
  status: OrderStatus;
  statusUpdatedAt: string;
  shippingPartner: string;
  trackingCode: string;
  paymentMethod: 'Paymob Card' | 'Fawry Pay' | 'InstaPay' | 'Cash on Delivery';
  paymentStatus: 'paid' | 'pending' | 'refunded';
  createdAt: string;
  estimatedDeliveryDate: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  category: ManufacturingCategory;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  quantity: number;
  material: string;
  color?: string;
  status: 'analyzed' | 'quoted' | 'ordered';
  hasRealFile?: boolean;
  engineMode?: 'gemini-ai' | 'deterministic-fallback' | string;
  analysis: AiAnalysisReportData;
  costEstimate: CostEstimateBreakdown;
  selectedManufacturerId?: string;
}
