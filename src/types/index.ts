export type ManufacturingCategory = '3d-printing' | 'cnc-machining' | 'tshirt-printing';

export type UserRole = 'customer' | 'manufacturer' | 'admin';

export type Language = 'en' | 'ar';

export type Severity = 'critical' | 'warning' | 'info';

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
  hotspotCoordinates?: [number, number, number]; // 3D coordinates on model for interactive markers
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
  geometry: GeometricAnalysis;
  issues: DfmIssue[];
  manufacturabilityScore: number; // 0 to 100
  recommendedMethod: string;
  recommendedMethodAr: string;
  alternativeMethod: string;
  alternativeMethodAr: string;
  recommendationExplanation: string;
  recommendationExplanationAr: string;
  limitationsDisclaimer: string;
  limitationsDisclaimerAr: string;
  // Specific for T-Shirt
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
  governorate: 'Cairo' | 'Giza' | 'Alexandria' | 'Sharqia' | 'Qalyubia' | 'Port Said' | 'Suez';
  governorateAr: string;
  city: string; // e.g., '10th of Ramadan', '6th of October', 'Borg El Arab', 'Maadi'
  cityAr: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  categories: ManufacturingCategory[];
  supportedMaterials: string[];
  supportedFormats: string[];
  machines: { name: string; specs: string }[];
  minOrderQty: number;
  indicativeStartingPriceEgp: number;
  matchScore?: number; // Calculated dynamically based on project specs
  matchReasons?: string[];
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
  manufacturerId: string;
  manufacturerName: string;
  manufacturerCity: string;
  unitPriceEgp: number;
  totalPriceEgp: number;
  durationDays: number;
  material: string;
  finishing: string;
  validUntil: string;
  manufacturerNotes: string;
  status: 'pending' | 'accepted' | 'rejected';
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
  shippingPartner: string; // 'Bosta Express' | 'Aramex Egypt' | 'Factory Pickup'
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
  analysis: AiAnalysisReportData;
  costEstimate: CostEstimateBreakdown;
  selectedManufacturerId?: string;
}
