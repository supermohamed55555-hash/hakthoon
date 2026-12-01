import { Router, type Response } from 'express';
import { getDb } from '../db/database.js';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../utils/auth.js';

const router = Router();

/** GET /api/health — System health check and capability flags. */
router.get('/health', (_req, res: Response) => {
  const db = getDb();
  const mfgCount = (db.prepare('SELECT COUNT(*) as c FROM manufacturers').get() as { c: number }).c;
  const projectCount = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  res.json({
    status: 'ok',
    database: 'sqlite (connected)',
    manufacturersCount: mfgCount,
    projectsCount: projectCount,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

/** GET /api/projects — Role-scoped projects list for authenticated users. */
router.get('/projects', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  const user = req.user!;

  const rows =
    user.role === 'admin' || user.role === 'manufacturer'
      ? db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all()
      : db.prepare('SELECT * FROM projects WHERE customer_id = ? ORDER BY created_at DESC').all(user.userId);

  const hydrated = (rows as Record<string, unknown>[]).map((p) => {
    const file = db
      .prepare('SELECT * FROM uploaded_files WHERE project_id = ? LIMIT 1')
      .get(p.id as string) as Record<string, unknown> | undefined;

    const analysis = db
      .prepare('SELECT * FROM ai_analysis WHERE project_id = ? ORDER BY created_at DESC LIMIT 1')
      .get(p.id as string) as Record<string, unknown> | undefined;

    const estimate = db
      .prepare('SELECT * FROM cost_estimates WHERE project_id = ? ORDER BY created_at DESC LIMIT 1')
      .get(p.id as string) as Record<string, unknown> | undefined;

    return {
      id: p.id,
      name: p.title,
      description: p.description || '',
      category: p.category,
      fileName: file?.original_filename || 'design.stl',
      fileSize: file ? `${((file.size_bytes as number) / (1024 * 1024)).toFixed(1)} MB` : '0 MB',
      uploadedAt: p.created_at,
      quantity: p.quantity,
      material: p.preferred_material || 'Standard',
      color: p.color || undefined,
      status: p.status,
      hasRealFile: Boolean(file && typeof file.storage_path === 'string' && !String(file.storage_path).startsWith('demo://')),
      engineMode: analysis?.engine_mode || 'deterministic-fallback',
      analysis: analysis
        ? {
            projectId: p.id,
            category: p.category,
            fileName: file?.original_filename || 'design.stl',
            fileSizeBytes: file?.size_bytes || 0,
            uploadedAt: p.created_at,
            engineMode: analysis.engine_mode || 'deterministic-fallback',
            geometry: JSON.parse(analysis.geometry_metrics_json as string),
            issues: JSON.parse(analysis.issues_json as string),
            manufacturabilityScore: analysis.manufacturability_score,
            recommendedMethod: analysis.recommended_method,
            recommendedMethodAr: analysis.recommended_method_ar,
            alternativeMethod: analysis.alternative_method,
            alternativeMethodAr: analysis.alternative_method_ar,
            recommendationExplanation: analysis.recommendation_explanation,
            recommendationExplanationAr: analysis.recommendation_explanation_ar,
            limitationsDisclaimer: analysis.limitations_disclaimer,
            limitationsDisclaimerAr: analysis.limitations_disclaimer_ar,
            tshirtSpecs: analysis.tshirt_specs_json ? JSON.parse(analysis.tshirt_specs_json as string) : undefined,
          }
        : null,
      costEstimate: estimate
        ? {
            materialCostEgp: estimate.material_cost_egp,
            machineTimeCostEgp: estimate.machine_time_cost_egp,
            setupCostEgp: estimate.setup_cost_egp,
            finishingCostEgp: estimate.finishing_cost_egp,
            volumeDiscountEgp: estimate.volume_discount_egp,
            unitPriceEgp: estimate.unit_price_egp,
            totalPriceEgp: estimate.total_price_egp,
            estimatedLeadDays: estimate.estimated_lead_days,
            currency: 'EGP',
          }
        : null,
    };
  });

  res.json({ projects: hydrated });
});

/** GET /api/quotations — Role-scoped quotations list. */
router.get('/quotations', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  const user = req.user!;

  const baseSelect = `
    SELECT q.*, p.title as project_name, p.category as project_category,
           m.business_name as manufacturer_name, m.city as manufacturer_city,
           uf.original_filename as project_file_name, uf.storage_path as file_storage_path
    FROM quotations q
    JOIN projects p ON p.id = q.project_id
    JOIN manufacturers m ON m.id = q.manufacturer_id
    LEFT JOIN uploaded_files uf ON uf.project_id = p.id
  `;

  let rows: Record<string, unknown>[];
  if (user.role === 'admin') {
    rows = db.prepare(`${baseSelect} ORDER BY q.created_at DESC`).all() as Record<string, unknown>[];
  } else if (user.role === 'manufacturer' && user.manufacturerId) {
    rows = db
      .prepare(`${baseSelect} WHERE q.manufacturer_id = ? ORDER BY q.created_at DESC`)
      .all(user.manufacturerId) as Record<string, unknown>[];
  } else {
    rows = db
      .prepare(`${baseSelect} WHERE q.customer_id = ? ORDER BY q.created_at DESC`)
      .all(user.userId) as Record<string, unknown>[];
  }

  const quotations = rows.map((q) => ({
    id: q.id,
    projectId: q.project_id,
    projectName: q.project_name,
    projectCategory: q.project_category,
    projectFileName: q.project_file_name || 'design.stl',
    hasRealFile: Boolean(q.file_storage_path && !String(q.file_storage_path).startsWith('demo://')),
    manufacturerId: q.manufacturer_id,
    manufacturerName: q.manufacturer_name,
    manufacturerCity: q.manufacturer_city,
    requestedQuantity: q.requested_quantity,
    customerNotes: q.customer_notes || '',
    unitPriceEgp: q.unit_price_egp || 0,
    totalPriceEgp: q.total_price_egp || 0,
    additionalFeesEgp: q.additional_fees_egp || 0,
    durationDays: q.duration_days || 3,
    material: q.material || 'Standard',
    finishing: q.finishing || 'Standard Finish',
    validUntil: q.valid_until || '2026-12-30',
    manufacturerNotes: q.manufacturer_notes || '',
    status: q.status,
    submittedDate: q.created_at,
  }));

  res.json({ quotations });
});

/** GET /api/orders — Role-scoped orders list. */
router.get('/orders', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  const user = req.user!;

  const baseQuery = `
    SELECT o.*, p.title as project_name, p.category, pr.full_name as customer_name,
           m.business_name as manufacturer_name, m.city as manufacturer_city,
           pay.provider as payment_provider, pay.status as payment_status
    FROM orders o
    JOIN projects p ON p.id = o.project_id
    JOIN profiles pr ON pr.id = o.customer_id
    JOIN manufacturers m ON m.id = o.manufacturer_id
    LEFT JOIN payments pay ON pay.order_id = o.id
  `;

  let rows: Record<string, unknown>[];
  if (user.role === 'admin') {
    rows = db.prepare(`${baseQuery} ORDER BY o.created_at DESC`).all() as Record<string, unknown>[];
  } else if (user.role === 'manufacturer' && user.manufacturerId) {
    rows = db
      .prepare(`${baseQuery} WHERE o.manufacturer_id = ? ORDER BY o.created_at DESC`)
      .all(user.manufacturerId) as Record<string, unknown>[];
  } else {
    rows = db
      .prepare(`${baseQuery} WHERE o.customer_id = ? ORDER BY o.created_at DESC`)
      .all(user.userId) as Record<string, unknown>[];
  }

  const orders = rows.map((o) => ({
    id: o.id,
    orderNumber: o.order_number,
    projectId: o.project_id,
    projectName: o.project_name,
    category: o.category,
    customerId: o.customer_id,
    customerName: o.customer_name,
    manufacturerId: o.manufacturer_id,
    manufacturerName: o.manufacturer_name,
    manufacturerCity: o.manufacturer_city,
    quantity: o.quantity,
    totalPriceEgp: o.final_price_egp,
    status: o.status,
    statusUpdatedAt: o.updated_at,
    shippingPartner: o.shipping_partner || 'Bosta Express Logistics',
    trackingCode: o.tracking_code || 'PENDING',
    paymentMethod:
      o.payment_provider === 'instapay'
        ? 'InstaPay'
        : o.payment_provider === 'fawry'
        ? 'Fawry Pay'
        : 'Paymob Card',
    paymentStatus: o.payment_status || 'pending',
    createdAt: o.created_at,
    estimatedDeliveryDate: o.estimated_delivery_date || '2026-12-10',
  }));

  res.json({ orders });
});

/** PATCH /api/orders/:id/status — Update order lifecycle stage (Manufacturer or Admin). */
router.patch(
  '/orders/:id/status',
  requireAuth,
  requireRole('manufacturer', 'admin'),
  (req: AuthenticatedRequest, res: Response) => {
    const orderId = String(req.params.id);
    const { status } = req.body ?? {};
    const validStatuses = [
      'pending_confirmation',
      'awaiting_payment',
      'confirmed',
      'in_production',
      'quality_check',
      'ready_for_delivery',
      'shipped',
      'delivered',
      'cancelled',
    ];
    if (!validStatuses.includes(String(status))) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }

    const db = getDb();
    const order = db.prepare('SELECT id, manufacturer_id FROM orders WHERE id = ?').get(orderId) as
      | { id: string; manufacturer_id: string }
      | undefined;

    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (req.user!.role === 'manufacturer' && order.manufacturer_id !== req.user!.manufacturerId) {
      res.status(403).json({ error: 'You can only update orders assigned to your workshop.' });
      return;
    }

    db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(
      String(status),
      orderId
    );
    res.json({ id: orderId, status });
  }
);

export default router;
