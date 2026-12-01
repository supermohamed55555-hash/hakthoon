import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from '../utils/auth.js';

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dataDir = path.resolve(process.cwd(), 'server', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, 'masna3ak.db');
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  initializeSchema(db);
  seedInitialData(db);

  dbInstance = db;
  return db;
}

function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('customer', 'manufacturer', 'admin')),
      phone TEXT,
      company_name TEXT,
      governorate TEXT,
      city TEXT,
      preferred_language TEXT NOT NULL DEFAULT 'en',
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS manufacturers (
      id TEXT PRIMARY KEY,
      owner_profile_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      business_name TEXT NOT NULL,
      business_name_ar TEXT NOT NULL,
      badge_title TEXT NOT NULL,
      badge_title_ar TEXT NOT NULL,
      about TEXT NOT NULL,
      about_ar TEXT NOT NULL,
      governorate TEXT NOT NULL,
      governorate_ar TEXT NOT NULL,
      city TEXT NOT NULL,
      city_ar TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      min_order_qty INTEGER NOT NULL DEFAULT 1,
      indicative_starting_price_egp REAL NOT NULL DEFAULT 100,
      lead_time_days INTEGER NOT NULL DEFAULT 3,
      rating REAL NOT NULL DEFAULT 4.8,
      review_count INTEGER NOT NULL DEFAULT 0,
      approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
      is_demo INTEGER NOT NULL DEFAULT 1,
      contact_phone TEXT,
      contact_whatsapp TEXT,
      contact_email TEXT,
      banner_image_url TEXT,
      logo_emoji TEXT DEFAULT '🏭',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS manufacturer_services (
      id TEXT PRIMARY KEY,
      manufacturer_id TEXT NOT NULL REFERENCES manufacturers(id) ON DELETE CASCADE,
      category_slug TEXT NOT NULL,
      supported_formats_json TEXT NOT NULL DEFAULT '[]',
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS manufacturer_machines (
      id TEXT PRIMARY KEY,
      manufacturer_id TEXT NOT NULL REFERENCES manufacturers(id) ON DELETE CASCADE,
      machine_name TEXT NOT NULL,
      specs TEXT NOT NULL,
      max_envelope_mm TEXT,
      tolerance_mm REAL
    );

    CREATE TABLE IF NOT EXISTS manufacturer_materials (
      id TEXT PRIMARY KEY,
      manufacturer_id TEXT NOT NULL REFERENCES manufacturers(id) ON DELETE CASCADE,
      category_slug TEXT NOT NULL,
      material_name TEXT NOT NULL,
      unit_rate_egp REAL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      preferred_material TEXT,
      color TEXT,
      instructions TEXT,
      category_specs_json TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'analyzed',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS uploaded_files (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      uploader_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      original_filename TEXT NOT NULL,
      sanitized_filename TEXT NOT NULL,
      storage_path TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      detected_format TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      sha256_hash TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ai_analysis (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      engine_mode TEXT NOT NULL DEFAULT 'deterministic',
      manufacturability_score INTEGER NOT NULL,
      geometry_metrics_json TEXT NOT NULL,
      issues_json TEXT NOT NULL,
      recommended_method TEXT NOT NULL,
      recommended_method_ar TEXT,
      alternative_method TEXT,
      alternative_method_ar TEXT,
      recommendation_explanation TEXT,
      recommendation_explanation_ar TEXT,
      limitations_disclaimer TEXT NOT NULL,
      limitations_disclaimer_ar TEXT,
      tshirt_specs_json TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cost_estimates (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      currency TEXT NOT NULL DEFAULT 'EGP',
      material_cost_egp REAL NOT NULL,
      machine_time_cost_egp REAL NOT NULL,
      setup_cost_egp REAL NOT NULL,
      finishing_cost_egp REAL NOT NULL,
      volume_discount_egp REAL NOT NULL DEFAULT 0,
      unit_price_egp REAL NOT NULL,
      total_price_egp REAL NOT NULL,
      estimated_lead_days INTEGER NOT NULL,
      assumptions_json TEXT NOT NULL DEFAULT '{}',
      is_estimate INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS quotations (
      id TEXT PRIMARY KEY,
      quote_code TEXT UNIQUE NOT NULL,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      customer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      manufacturer_id TEXT NOT NULL REFERENCES manufacturers(id) ON DELETE CASCADE,
      requested_quantity INTEGER NOT NULL,
      customer_notes TEXT,
      unit_price_egp REAL,
      total_price_egp REAL,
      duration_days INTEGER,
      material TEXT,
      finishing TEXT,
      additional_fees_egp REAL DEFAULT 0,
      valid_until TEXT,
      manufacturer_notes TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT UNIQUE NOT NULL,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
      quotation_id TEXT REFERENCES quotations(id) ON DELETE SET NULL,
      customer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
      manufacturer_id TEXT NOT NULL REFERENCES manufacturers(id) ON DELETE RESTRICT,
      quantity INTEGER NOT NULL,
      final_price_egp REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending_confirmation',
      shipping_partner TEXT,
      tracking_code TEXT,
      delivery_address TEXT,
      estimated_delivery_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      provider TEXT NOT NULL,
      amount_egp REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      reference_code TEXT,
      is_simulated INTEGER NOT NULL DEFAULT 1,
      paid_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      manufacturer_id TEXT NOT NULL REFERENCES manufacturers(id) ON DELETE CASCADE,
      customer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      order_id TEXT REFERENCES orders(id) ON DELETE SET NULL,
      rating INTEGER NOT NULL,
      comment TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      type TEXT NOT NULL DEFAULT 'info',
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS pricing_rules (
      id TEXT PRIMARY KEY,
      category_slug TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      display_name_ar TEXT NOT NULL,
      base_setup_fee_egp REAL NOT NULL,
      machine_hour_rate_egp REAL NOT NULL,
      material_multiplier REAL NOT NULL DEFAULT 1.0,
      finishing_fee_egp REAL NOT NULL DEFAULT 50,
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedInitialData(db: DatabaseSync): void {
  const existingUsers = db.prepare('SELECT COUNT(*) as count FROM profiles').get() as { count: number };
  if (existingUsers.count > 0) return;

  const defaultPassHash = hashPassword('Masna3ak2026!');

  // 1. Seed Demo Profiles (Customer, Manufacturer, Admin)
  const insertProfile = db.prepare(`
    INSERT INTO profiles (id, email, password_hash, full_name, role, phone, company_name, governorate, city, is_demo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  insertProfile.run('usr-customer-1', 'customer@masna3ak.eg', defaultPassHash, 'Karim Mostafa', 'customer', '+20 10 2345 6789', 'AeroMech Startup', 'Cairo', 'Maadi');
  insertProfile.run('usr-mfg-1', 'nile.cnc@masna3ak.eg', defaultPassHash, 'Eng. Tarek El-Masry', 'manufacturer', '+20 15 389 4410', 'Nile Precision Engineering & CNC', 'Sharqia', '10th of Ramadan Zone B3');
  insertProfile.run('usr-mfg-2', 'cairo3d@masna3ak.eg', defaultPassHash, 'Eng. Salma Hassan', 'manufacturer', '+20 2 3539 1200', 'Cairo 3D Rapid Labs', 'Giza', '6th of October');
  insertProfile.run('usr-admin-1', 'admin@masna3ak.eg', defaultPassHash, 'Nourhan El-Sherif', 'admin', '+20 10 0000 0001', 'Masna3ak Platform Ops', 'Giza', 'Smart Village');

  // 2. Seed Pricing Rules
  const insertRule = db.prepare(`
    INSERT INTO pricing_rules (id, category_slug, display_name, display_name_ar, base_setup_fee_egp, machine_hour_rate_egp, material_multiplier, finishing_fee_egp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertRule.run('rule-3d', '3d-printing', '3D Printing', 'الطباعة ثلاثية الأبعاد', 60, 110, 1.0, 40);
  insertRule.run('rule-cnc', 'cnc-machining', 'CNC Machining', 'التشغيل والتفريز الآلي CNC', 350, 320, 1.35, 180);
  insertRule.run('rule-tshirt', 'tshirt-printing', 'T-shirt Printing', 'طباعة التيشرتات والملابس', 150, 85, 1.0, 20);

  // 3. Seed Demo Manufacturers across Egypt
  const insertMfg = db.prepare(`
    INSERT INTO manufacturers (
      id, owner_profile_id, business_name, business_name_ar, badge_title, badge_title_ar,
      about, about_ar, governorate, governorate_ar, city, city_ar, latitude, longitude,
      min_order_qty, indicative_starting_price_egp, lead_time_days, rating, review_count,
      approval_status, is_demo, contact_phone, contact_whatsapp, contact_email, banner_image_url, logo_emoji
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?)
  `);

  const insertService = db.prepare(`
    INSERT INTO manufacturer_services (id, manufacturer_id, category_slug, supported_formats_json)
    VALUES (?, ?, ?, ?)
  `);

  const insertMachine = db.prepare(`
    INSERT INTO manufacturer_machines (id, manufacturer_id, machine_name, specs, max_envelope_mm, tolerance_mm)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertMaterial = db.prepare(`
    INSERT INTO manufacturer_materials (id, manufacturer_id, category_slug, material_name, unit_rate_egp)
    VALUES (?, ?, ?, ?, ?)
  `);

  const demoMfgs = [
    {
      id: 'mfg-001',
      ownerId: 'usr-mfg-1',
      name: 'Nile Precision Engineering & CNC (Demo)',
      nameAr: 'شركة النيل للهندسة الدقيقة والتفريز (نموذج تجريبي)',
      badge: 'Demo Tier-1 CNC',
      badgeAr: 'ورشة نموذجية - فئة أولى',
      about: 'ISO-grade 5-axis CNC facility in 10th of Ramadan Industrial Zone. Specializing in aerospace, robotics, and hydraulic billet components with CMM inspection.',
      aboutAr: 'منشأة تشغيل آلي بالعاشر من رمضان متخصصة في التفريز خماسي المحاور لقطع الروبوتات والهيدروليك.',
      gov: 'Sharqia', govAr: 'الشرقية',
      city: '10th of Ramadan Zone B3', cityAr: 'العاشر من رمضان - المنطقة الصناعية B3',
      lat: 30.2952, lng: 31.7418,
      moq: 1, price: 480, lead: 4, rating: 4.95, reviews: 142, status: 'approved',
      phone: '+20 15 389 4410', wa: '+20 10 9823 4455', email: 'engineering@nileprecision-demo.eg',
      img: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
      logo: '⚙️',
      services: [{ cat: 'cnc-machining', fmts: ['STEP', 'STP', 'STL'] }],
      machines: [
        { name: 'DMG MORI DMU 50 (5-Axis)', specs: 'Tolerance ±0.005mm, Max 500x450x400mm', env: '500x450x400', tol: 0.005 },
        { name: 'Haas VF-2SS VMC', specs: '12,000 RPM, Renishaw probe inspected', env: '762x406x508', tol: 0.01 }
      ],
      materials: ['Aluminum 6061-T6', 'Aluminum 7075', 'Stainless Steel 316L', 'Brass C360', 'Delrin / POM']
    },
    {
      id: 'mfg-002',
      ownerId: 'usr-mfg-2',
      name: 'Cairo 3D Rapid Labs (Demo)',
      nameAr: 'مختبرات القاهرة للطباعة ثلاثية الأبعاد (نموذج تجريبي)',
      badge: 'Demo Additive Specialist',
      badgeAr: 'مركز طباعة ثلاثية الأبعاد تجريبي',
      about: 'Additive manufacturing print farm in 6th of October / Smart Village with 20+ industrial printers for engineering prototypes and carbon-fiber parts.',
      aboutAr: 'مزرعة طابعات ثلاثية الأبعاد في 6 أكتوبر والقرية الذكية للنماذج الهندسية وقطع ألياف الكربون.',
      gov: 'Giza', govAr: 'الجيزة',
      city: 'Smart Village / 6th of October', cityAr: 'القرية الذكية / 6 أكتوبر',
      lat: 30.0715, lng: 31.0169,
      moq: 1, price: 95, lead: 2, rating: 4.88, reviews: 215, status: 'approved',
      phone: '+20 2 3539 1200', wa: '+20 12 7744 8899', email: 'orders@cairo3dlabs-demo.eg',
      img: 'https://images.unsplash.com/photo-1631556097152-c39479bcffec?auto=format&fit=crop&w=800&q=80',
      logo: '🖨️',
      services: [{ cat: '3d-printing', fmts: ['STL', 'OBJ', '3MF'] }],
      machines: [
        { name: 'Bambu Lab X1-Carbon Farm (16 Units)', specs: 'Dual LIDAR, 0.08mm layer resolution', env: '256x256x256', tol: 0.08 },
        { name: 'Formlabs Form 3+ SLA', specs: '25-micron optical resin precision', env: '145x145x185', tol: 0.025 }
      ],
      materials: ['PLA+ High Speed', 'PETG Structural', 'ABS Industrial', 'Carbon Fiber Nylon (PA-CF)', 'Engineering Tough Resin', 'TPU 95A']
    },
    {
      id: 'mfg-003',
      ownerId: null,
      name: 'Al-Ahram Textile & Apparel Hub (Demo)',
      nameAr: 'مطابع الأهرام للملابس والطباعة الرقمية (نموذج تجريبي)',
      badge: 'Demo Egyptian Cotton Hub',
      badgeAr: 'خبير القطن المصري التجريبي',
      about: 'Apparel printing house in Shoubra El-Kheima specializing in DTG, DTF, and multi-color screen printing on 100% Egyptian combed cotton.',
      aboutAr: 'منشأة طباعة تيشرتات بشبرا الخيمة متخصصة في الطباعة المباشرة DTG وDTF والشاشة الحريرية على القطن المصري.',
      gov: 'Qalyubia', govAr: 'القليوبية',
      city: 'Shoubra El-Kheima Textile District', cityAr: 'شبرا الخيمة - مجمع النسيج',
      lat: 30.1286, lng: 31.2422,
      moq: 5, price: 140, lead: 3, rating: 4.82, reviews: 310, status: 'approved',
      phone: '+20 11 4455 6677', wa: '+20 11 4455 6677', email: 'production@ahram-textiles-demo.eg',
      img: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
      logo: '👕',
      services: [{ cat: 'tshirt-printing', fmts: ['PNG', 'JPG', 'SVG', 'PDF'] }],
      machines: [
        { name: 'Brother GTXpro B Industrial DTG', specs: '1200 DPI direct-to-garment digital print', env: '400x500', tol: 0.2 },
        { name: 'M&R Sportsman EX 8-Color Press', specs: 'High-volume screen printing up to 5,000/day', env: '450x550', tol: 0.3 }
      ],
      materials: ['100% Egyptian Combed Cotton (220 GSM)', 'Heavyweight French Terry (320 GSM)', 'Cotton-Polyester Active 65/35']
    },
    {
      id: 'mfg-004',
      ownerId: null,
      name: 'Delta Advanced Fabrication (Demo)',
      nameAr: 'دلتا للصناعات الهندسية ببرج العرب (نموذج تجريبي)',
      badge: 'Demo Multi-Process Shop',
      badgeAr: 'مجمع تصنيع متعدد العمليات',
      about: 'Full-service industrial shop in Borg El-Arab providing 4-axis CNC milling, surface anodizing, and SLA prototyping.',
      aboutAr: 'صرح صناعي ببرج العرب الجديدة يوفر التفريز الآلي والمعالجة السطحية والطباعة الصناعية بالليزر.',
      gov: 'Alexandria', govAr: 'الإسكندرية',
      city: 'Borg El-Arab Zone 4', cityAr: 'برج العرب - المنطقة الرابعة',
      lat: 30.8856, lng: 29.5752,
      moq: 1, price: 550, lead: 5, rating: 4.79, reviews: 88, status: 'approved',
      phone: '+20 3 459 8812', wa: '+20 10 1122 3344', email: 'sales@deltaindustrial-demo.eg',
      img: 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80',
      logo: '🏭',
      services: [
        { cat: 'cnc-machining', fmts: ['STEP', 'STP', 'STL'] },
        { cat: '3d-printing', fmts: ['STL', 'OBJ'] }
      ],
      machines: [
        { name: 'Hartford 4-Axis Machining Center', specs: 'X: 1020mm Y: 600mm Z: 600mm', env: '1020x600x600', tol: 0.01 },
        { name: 'Zeiss DuraMax CMM', specs: 'Optical 3D quality validation', env: '500x500x500', tol: 0.002 }
      ],
      materials: ['Aluminum 6061-T6', 'Stainless Steel 304', 'Brass C360', 'Carbon Fiber Nylon (PA-CF)']
    },
    {
      id: 'mfg-005',
      ownerId: null,
      name: 'Maadi Makers & Digital Fab (Demo)',
      nameAr: 'مختبر المعادي للتصنيع الرقمي (نموذج تجريبي)',
      badge: 'Demo Startup FabLab',
      badgeAr: 'مختبر رواد الأعمال التجريبي',
      about: 'Boutique prototyping studio in Degla, Maadi helping hardware startups and students iterate overnight.',
      aboutAr: 'استوديو تصنيع سريع في المعادي يخدم طلاب الهندسة والشركات الناشئة.',
      gov: 'Cairo', govAr: 'القاهرة',
      city: 'Degla, Maadi', cityAr: 'دجلة، المعادي',
      lat: 29.9585, lng: 31.2752,
      moq: 1, price: 85, lead: 1, rating: 4.91, reviews: 167, status: 'approved',
      phone: '+20 10 9988 7766', wa: '+20 10 9988 7766', email: 'hello@maadimakers-demo.eg',
      img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
      logo: '💡',
      services: [{ cat: '3d-printing', fmts: ['STL', 'OBJ', '3MF'] }],
      machines: [
        { name: 'Prusa MK4 Farm (8 Units)', specs: 'High-speed Input Shaping prototyping', env: '250x210x220', tol: 0.1 },
        { name: 'Elegoo Saturn 3 Ultra 12K', specs: '19x24 micron XY resin detail', env: '218x122x260', tol: 0.02 }
      ],
      materials: ['PLA+ High Speed', 'PETG Structural', 'Engineering Tough Resin']
    },
    {
      id: 'mfg-006',
      ownerId: null,
      name: 'Suez Gulf Metal Casting & CNC (Demo)',
      nameAr: 'خليج السويس للسباكة والتفريز المعدني (نموذج تجريبي)',
      badge: 'Pending Admin Approval',
      badgeAr: 'بانتظار اعتماد الإدارة',
      about: 'Heavy metal workshop in Ain Sokhna Industrial Belt offering CNC milling and custom bronze industrial spares.',
      aboutAr: 'ورشة تشغيل معادن ثقيلة بالمنطقة الصناعية بالسخنة.',
      gov: 'Suez', govAr: 'السويس',
      city: 'Ain Sokhna Zone', cityAr: 'العين السخنة',
      lat: 29.6002, lng: 32.3167,
      moq: 2, price: 390, lead: 4, rating: 4.65, reviews: 29, status: 'pending',
      phone: '+20 12 8877 6655', wa: '+20 12 8877 6655', email: 'ops@suezcnc-demo.eg',
      img: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
      logo: '🔧',
      services: [{ cat: 'cnc-machining', fmts: ['STEP', 'STP', 'STL'] }],
      machines: [{ name: 'Doosan DNM 4500 VMC', specs: 'Hardened steel & bronze tooling', env: '800x450x510', tol: 0.015 }],
      materials: ['Aluminum 6061-T6', 'Stainless Steel 316L', 'Brass C360']
    }
  ];

  for (const m of demoMfgs) {
    insertMfg.run(
      m.id, m.ownerId, m.name, m.nameAr, m.badge, m.badgeAr, m.about, m.aboutAr,
      m.gov, m.govAr, m.city, m.cityAr, m.lat, m.lng, m.moq, m.price, m.lead,
      m.rating, m.reviews, m.status, m.phone, m.wa, m.email, m.img, m.logo
    );
    m.services.forEach((s, idx) => {
      insertService.run(`${m.id}-svc-${idx}`, m.id, s.cat, JSON.stringify(s.fmts));
    });
    m.machines.forEach((mc, idx) => {
      insertMachine.run(`${m.id}-mac-${idx}`, m.id, mc.name, mc.specs, mc.env, mc.tol);
    });
    m.materials.forEach((mat, idx) => {
      const cat = m.services[0]?.cat || 'cnc-machining';
      insertMaterial.run(`${m.id}-mat-${idx}`, m.id, cat, mat, m.price);
    });
  }

  // 4. Seed Sample Projects, Analyses, Cost Estimates, Quotations, Orders
  const insertProject = db.prepare(`
    INSERT INTO projects (id, customer_id, title, description, category, quantity, preferred_material, color, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertFile = db.prepare(`
    INSERT INTO uploaded_files (id, project_id, uploader_id, original_filename, sanitized_filename, storage_path, mime_type, detected_format, size_bytes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertAnalysis = db.prepare(`
    INSERT INTO ai_analysis (
      id, project_id, engine_mode, manufacturability_score, geometry_metrics_json, issues_json,
      recommended_method, recommended_method_ar, alternative_method, alternative_method_ar,
      recommendation_explanation, recommendation_explanation_ar, limitations_disclaimer, limitations_disclaimer_ar, tshirt_specs_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertEstimate = db.prepare(`
    INSERT INTO cost_estimates (
      id, project_id, material_cost_egp, machine_time_cost_egp, setup_cost_egp,
      finishing_cost_egp, volume_discount_egp, unit_price_egp, total_price_egp, estimated_lead_days
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Sample Project 1: Drone Motor Arm
  insertProject.run('PRJ-8821', 'usr-customer-1', 'Aerospace Drone Motor Arm & Strut', 'High-strength structural mounting arm for autonomous quadcopter telemetry payload.', '3d-printing', 4, 'Carbon Fiber Nylon (PA-CF)', 'Matte Tactical Black', 'analyzed', '2026-11-28 14:20');
  insertFile.run('FILE-8821', 'PRJ-8821', 'usr-customer-1', 'Quadcopter_Motor_Arm_Rev3.stl', 'Quadcopter_Motor_Arm_Rev3.stl', 'demo://Quadcopter_Motor_Arm_Rev3.stl', 'model/stl', 'STL', 15518976);
  insertAnalysis.run(
    'ANA-8821', 'PRJ-8821', 'deterministic', 92,
    JSON.stringify({
      dimensions: { x: 145.2, y: 38.6, z: 22.0, unit: 'mm' },
      volumeCm3: 42.8, surfaceAreaCm2: 128.4, meshStatus: 'Watertight (Manifold)',
      triangleCount: 84320, nonManifoldEdges: 0, degenerateFaces: 0,
      overhangAreaPercentage: 18.4, minWallThicknessMm: 0.85, boundingBoxMm: '145.2 × 38.6 × 22.0 mm'
    }),
    JSON.stringify([
      {
        id: 'ISSUE-01', name: 'Thin Wall Section Near Motor Boss', titleAr: 'سُمك جدار نحيف قرب قاعدة المحرك',
        severity: 'warning', location: 'Motor Mount Flange (Z: +18mm)',
        description: 'Wall thickness measures 0.85 mm at the inner counterbore. Carbon Fiber Nylon prints optimally at minimum 1.20 mm.',
        descriptionAr: 'يبلغ سُمك الجدار الداخلي 0.85 مم فقط عند تجويف المحرك. يُوصى بحد أدنى 1.20 مم.',
        whyItMatters: 'High-RPM brushless motor vibrations can cause micro-fractures along layer orientation below 1.0 mm.',
        whyItMattersAr: 'اهتزازات المحرك قد تسبب شروخاً على مسار الطبقات.',
        suggestedCorrection: 'Thicken cylindrical wall to 1.40 mm or set 5 perimeters.',
        suggestedCorrectionAr: 'زيادة سُمك الجدار إلى 1.40 مم أو 5 محيطات للطباعة.',
        hotspotCoordinates: [1.8, 0.4, 0.9]
      }
    ]),
    'Industrial FDM 3D Printing (PA-CF)', 'الطباعة ثلاثية الأبعاد بألياف الكربون (FDM PA-CF)',
    '5-Axis CNC Milling (Aluminum 6061-T6)', 'التفريز الآلي CNC خماسي المحاور',
    'PA-CF provides 80% stiffness of aluminum at 1/3 the weight and 40% lower prototype cost.',
    'يوفر النايلون الكربوني صلابة عالية بثلث الوزن وتكلفة أقل للنماذج.',
    'Automated mesh check verified manifold geometry. Mechanical strength depends on print orientation and infill.',
    'الفحص الآلي يؤكد سلامة الشبكة؛ المتانة النهائية تعتمد على اتجاه الطبقات.',
    null
  );
  insertEstimate.run('EST-8821', 'PRJ-8821', 180, 260, 60, 40, 45, 495, 1980, 2);

  // Sample Project 2: CNC Manifold
  insertProject.run('PRJ-9042', 'usr-customer-1', 'Precision Hydraulic Valve Manifold Block', 'Custom CNC machined 6061 manifold with O-ring grooves and high-pressure ports.', 'cnc-machining', 10, 'Aluminum 6061-T6', 'Clear Anodized', 'quoted', '2026-11-29 09:15');
  insertFile.run('FILE-9042', 'PRJ-9042', 'usr-customer-1', 'Hydraulic_Manifold_Block_6061.step', 'Hydraulic_Manifold_Block_6061.step', 'demo://Hydraulic_Manifold_Block_6061.step', 'application/step', 'STEP', 33973862);
  insertAnalysis.run(
    'ANA-9042', 'PRJ-9042', 'deterministic', 78,
    JSON.stringify({
      dimensions: { x: 120.0, y: 95.0, z: 45.0, unit: 'mm' },
      volumeCm3: 312.4, surfaceAreaCm2: 448.2, meshStatus: 'Watertight (Manifold)',
      triangleCount: 142000, nonManifoldEdges: 0, degenerateFaces: 0,
      overhangAreaPercentage: 0, minWallThicknessMm: 3.2, boundingBoxMm: '120.0 × 95.0 × 45.0 mm'
    }),
    JSON.stringify([
      {
        id: 'CNC-ISSUE-01', name: 'Sharp Internal Pocket Corner (Radius < 1mm)', titleAr: 'زاوية داخلية حادة (نصف القطر < 1 مم)',
        severity: 'critical', location: 'Recessed sensor cavity',
        description: 'Square 90-degree internal corner detected inside deep pocket. Rotating cylindrical end-mills require corner fillets.',
        descriptionAr: 'تم رصد زاوية داخلية قائمة 90 درجة في تجويف عميق.',
        whyItMatters: 'Requires EDM machining, increasing cycle cost up to 3x.',
        whyItMattersAr: 'يتطلب تفريغاً كهربياً EDM مكلفاً.',
        suggestedCorrection: 'Add internal fillet radius R >= 2.0 mm.',
        suggestedCorrectionAr: 'إضافة نصف قطر داخلي لا يقل عن 2.0 مم.',
        hotspotCoordinates: [0.8, -0.6, 0.4]
      }
    ]),
    '4-Axis CNC Milling (Aluminum 6061-T6)', 'تفريز آلي CNC رباعي المحاور',
    'Metal 3D Printing (DMLS)', 'طباعة المعادن بالليزر',
    'Billet Aluminum CNC guarantees zero porosity under 210 bar hydraulic pressure.',
    'التفريز من سبيكة صلبة يضمن انعدام المسامية تحت الضغط المرتفع.',
    'STEP dimensional preview shown; thread pitch tolerances require 2D engineering drawing confirmation.',
    'مواصفات القلاووظ والخشونة تحتاج تأكيداً عبر المخطط الهندسي.',
    null
  );
  insertEstimate.run('EST-9042', 'PRJ-9042', 420, 780, 350, 180, 230, 1500, 15000, 5);

  // Sample Project 3: T-Shirt
  insertProject.run('PRJ-7719', 'usr-customer-1', 'Hackathon Cairo 2026 Official Tech Tee', 'Bilingual typography and circuitry vector artwork for attendee t-shirts.', 'tshirt-printing', 100, '100% Egyptian Combed Cotton (220 GSM)', 'Deep Space Navy', 'ordered', '2026-11-29 18:30');
  insertFile.run('FILE-7719', 'PRJ-7719', 'usr-customer-1', 'Masna3ak_Hackathon_Print.png', 'Masna3ak_Hackathon_Print.png', 'demo://Masna3ak_Hackathon_Print.png', 'image/png', 'PNG', 8598320);
  insertAnalysis.run(
    'ANA-7719', 'PRJ-7719', 'deterministic', 94,
    JSON.stringify({
      dimensions: { x: 300, y: 400, z: 0.2, unit: 'mm' },
      volumeCm3: 24.0, surfaceAreaCm2: 1200.0, meshStatus: 'Optimized',
      triangleCount: 0, nonManifoldEdges: 0, degenerateFaces: 0,
      overhangAreaPercentage: 0, minWallThicknessMm: 0.2, boundingBoxMm: '300 × 400 mm (Chest Print)'
    }),
    JSON.stringify([
      {
        id: 'TSHIRT-01', name: 'Semi-Transparent Drop Shadow on Dark Cotton', titleAr: 'ظلال شبه شفافة على القماش الداكن',
        severity: 'warning',
        description: 'Soft alpha transparency gradients on dark navy fabric may create white underbase halos.',
        descriptionAr: 'التدرجات الشفافة على القماش الداكن قد تسبب هالة بيضاء.',
        whyItMatters: 'White underbase ink shows beneath low-opacity pixels.',
        whyItMattersAr: 'طبقة الأساس البيضاء تظهر تحت الشفافيات الخفيفة.',
        suggestedCorrection: 'Convert alpha fades to halftone dithering.',
        suggestedCorrectionAr: 'تحويل التدرجات الشفافة إلى نقاط Halftone.'
      }
    ]),
    'Industrial DTG (Direct-to-Garment)', 'الطباعة المباشرة DTG',
    'DTF (Direct-to-Film) Transfer', 'الطباعة بالنقل الحراري DTF',
    'DTG preserves soft breathable cotton feel on 220 GSM Giza cotton.',
    'تقنية DTG تحافظ على نعومة وتهوية القطن المصري.',
    'Screen RGB preview may vary ±5% Delta-E from cured textile pigment.',
    'قد يختلف تشبع الألوان بنسبة طفيفة عن شاشات العرض.',
    JSON.stringify({
      imageResolution: '3600 × 4800 px (300 DPI)',
      dominantColors: ['#FFFFFF', '#7A0F2E', '#E8DCC6', '#24865B'],
      hasTransparency: true,
      recommendedTechnique: 'DTG (Direct-to-Garment)',
      vectorQuality: 'High'
    })
  );
  insertEstimate.run('EST-7719', 'PRJ-7719', 95, 45, 15, 10, 20, 145, 14500, 3);

  // 5. Seed Quotations
  const insertQuote = db.prepare(`
    INSERT INTO quotations (
      id, quote_code, project_id, customer_id, manufacturer_id, requested_quantity,
      unit_price_egp, total_price_egp, duration_days, material, finishing, valid_until, manufacturer_notes, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertQuote.run('QUO-301', 'QUO-301', 'PRJ-8821', 'usr-customer-1', 'mfg-002', 4, 460, 1840, 2, 'Bambu Lab PA-CF', 'Matte Vapor Smoothing + M3 Brass Inserts', '2026-12-15', 'Fresh PA-CF spools ready on Bambu X1C farm. 24h express option available.', 'pending');
  insertQuote.run('QUO-302', 'QUO-302', 'PRJ-8821', 'usr-customer-1', 'mfg-004', 4, 520, 2080, 3, 'PA-CF + Thermal Annealing', 'Oven annealed 80°C for 6h', '2026-12-12', 'Includes post-curing thermal stress relief cycle.', 'pending');
  insertQuote.run('QUO-303', 'QUO-303', 'PRJ-9042', 'usr-customer-1', 'mfg-001', 10, 1420, 14200, 4, 'Aluminum 6061-T6 Billet', 'Bead Blasted + Type II Anodized', '2026-12-20', 'Will machine internal corners with 2mm bull-nose cutter and include CMM report.', 'accepted');

  // 6. Seed Orders & Payments
  const insertOrder = db.prepare(`
    INSERT INTO orders (
      id, order_number, project_id, quotation_id, customer_id, manufacturer_id,
      quantity, final_price_egp, status, shipping_partner, tracking_code, delivery_address, estimated_delivery_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertOrder.run('ORD-5501', 'MSN-2026-0091', 'PRJ-9042', 'QUO-303', 'usr-customer-1', 'mfg-001', 10, 14200, 'in_production', 'Bosta Express Logistics', 'BST-EG-998231', 'Smart Village, Building B12, Giza', '2026-12-06');
  insertOrder.run('ORD-5502', 'MSN-2026-0084', 'PRJ-7719', null, 'usr-customer-1', 'mfg-003', 100, 14500, 'quality_check', 'Aramex Egypt Priority', 'ARM-EG-774021', 'Degla, Maadi, Cairo', '2026-12-03');

  const insertPayment = db.prepare(`
    INSERT INTO payments (id, order_id, provider, amount_egp, status, reference_code, is_simulated, paid_at)
    VALUES (?, ?, ?, ?, ?, ?, 1, datetime('now'))
  `);
  insertPayment.run('PAY-001', 'ORD-5501', 'paymob', 14200, 'paid', 'PMB-SIM-99210');
  insertPayment.run('PAY-002', 'ORD-5502', 'instapay', 14500, 'paid', 'IPA-SIM-77412');

  // 7. Seed Initial Notifications
  const insertNotif = db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, message)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertNotif.run('notif-1', 'usr-customer-1', 'success', 'Quotation Received (QUO-301)', 'Cairo 3D Rapid Labs submitted a binding quote of 1,840 EGP for Aerospace Drone Motor Arm.');
  insertNotif.run('notif-2', 'usr-customer-1', 'info', 'Order MSN-2026-0091 In Production', 'Nile Precision Engineering started 5-axis CNC machining for your manifold block.');
}
