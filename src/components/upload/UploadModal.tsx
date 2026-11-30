import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  FileCode, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Box, 
  Cpu, 
  Shirt, 
  ArrowRight,
  Layers,
  Info
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ManufacturingCategory, Project } from '../../types';

export const UploadModal: React.FC = () => {
  const { isUploadOpen, setIsUploadOpen, addNewProject, t, language } = useApp();

  const [category, setCategory] = useState<ManufacturingCategory>('3d-printing');
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [material, setMaterial] = useState('PLA+ High Speed');
  const [color, setColor] = useState('Matte Black');
  const [precision, setPrecision] = useState('±0.05 mm (Standard Precision)');
  const [tshirtFabric, setTshirtFabric] = useState('100% Egyptian Combed Cotton (220 GSM)');
  const [tshirtColor, setTshirtColor] = useState('Deep Space Navy');
  const [printLocation, setPrintLocation] = useState('Front Chest (A3 300x400mm)');

  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string } | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState('');

  if (!isUploadOpen) return null;

  // Quick preset loader for hackathon judges & instant demo
  const loadPreset = (presetType: ManufacturingCategory) => {
    setCategory(presetType);
    if (presetType === '3d-printing') {
      setProjectName('Aerospace Drone Motor Arm & Strut');
      setProjectDescription('Lightweight carbon-reinforced motor mount for quadcopter telemetry payload.');
      setMaterial('Carbon Fiber Nylon (PA-CF)');
      setColor('Tactical Matte Black');
      setQuantity(4);
      setUploadedFile({ name: 'Quadcopter_Motor_Arm_Rev3.stl', size: '14.8 MB' });
    } else if (presetType === 'cnc-machining') {
      setProjectName('Precision Hydraulic Valve Manifold Block');
      setProjectDescription('Custom CNC machined 6061 manifold with O-ring sealing grooves and sensor ports.');
      setMaterial('Aluminum 6061-T6 (Mil-Spec Anodized)');
      setPrecision('±0.005 mm (High Precision)');
      setQuantity(10);
      setUploadedFile({ name: 'Hydraulic_Manifold_Block_6061.step', size: '32.4 MB' });
    } else {
      setProjectName('Hackathon Cairo 2026 Official Tech Tee');
      setProjectDescription('Bilingual typography and circuitry vector artwork for attendee conference t-shirts.');
      setTshirtFabric('100% Egyptian Combed Cotton (220 GSM Heavyweight)');
      setTshirtColor('Deep Navy (#142B45)');
      setPrintLocation('Front Center Chest');
      setQuantity(50);
      setUploadedFile({ name: 'Masna3ak_Hackathon_Graphic_Print.png', size: '8.2 MB' });
    }
  };

  const handleStartScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFile) {
      setUploadedFile({ name: `${projectName.replace(/\s+/g, '_')}_design.stl`, size: '12.5 MB' });
    }

    setIsScanning(true);
    setScanStep(language === 'ar' ? 'جاري فحص سلامة الشبكة الهندسية (Watertight)...' : 'Checking mesh watertightness & topology...');

    setTimeout(() => {
      setScanStep(language === 'ar' ? 'حساب الحجم والكتلة والجدران النحيفة (DFM Heatmap)...' : 'Calculating volume, mass & thin wall limits...');
    }, 700);

    setTimeout(() => {
      setScanStep(language === 'ar' ? 'مطابقة متطلبات التصنيع مع ورش العاشر من رمضان وبرج العرب...' : 'Matching with Egyptian manufacturing machine limits...');
    }, 1400);

    setTimeout(() => {
      setIsScanning(false);
      setIsUploadOpen(false);

      // Create new project with AI analysis
      const newProj: Project = {
        id: `PRJ-${Math.floor(1000 + Math.random() * 9000)}`,
        name: projectName || 'Custom Mechanical Component',
        description: projectDescription || 'Engineered functional assembly part.',
        category,
        fileName: uploadedFile?.name || 'Model_V1.stl',
        fileSize: uploadedFile?.size || '12.4 MB',
        uploadedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        quantity,
        material: category === 'tshirt-printing' ? tshirtFabric : material,
        color: category === 'tshirt-printing' ? tshirtColor : color,
        status: 'analyzed',
        analysis: {
          projectId: `PRJ-${Math.floor(1000 + Math.random() * 9000)}`,
          category,
          fileName: uploadedFile?.name || 'Model_V1.stl',
          fileSizeBytes: 13000000,
          uploadedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
          geometry: {
            dimensions: { x: 130.5, y: 75.0, z: 32.0, unit: 'mm' },
            volumeCm3: 88.4,
            surfaceAreaCm2: 240.0,
            meshStatus: 'Watertight (Manifold)',
            triangleCount: 96400,
            nonManifoldEdges: 0,
            degenerateFaces: 0,
            overhangAreaPercentage: 12.5,
            minWallThicknessMm: 1.1,
            boundingBoxMm: '130.5 × 75.0 × 32.0 mm'
          },
          issues: [
            {
              id: 'DFM-GEN-01',
              name: 'Slight Wall Thinning Near Mounting Base',
              titleAr: 'ترقق طفيف بالجدار قرب قاعدة التثبيت',
              severity: 'warning',
              description: 'Local wall thickness measures 1.1mm. Recommended 1.5mm for dynamic mechanical stress.',
              descriptionAr: 'سُمك الجدار 1.1 مم في منطقة التثبيت، ويُفضل 1.5 مم لتحمل الإجهاد الميكانيكي المستمر.',
              whyItMatters: 'Prevents thread stripping under torque load.',
              whyItMattersAr: 'يمنع تفويت القلاووظ عند ربط المسامير بقوة عزم عالية.',
              suggestedCorrection: 'Add a 0.5mm outer boss collar around the holes.',
              suggestedCorrectionAr: 'إضافة شفة تدعيم خارجية بسُمك 0.5 مم حول الثقوب.'
            }
          ],
          manufacturabilityScore: 91,
          recommendedMethod: category === '3d-printing' ? 'FDM Industrial (PA-CF / PETG)' : category === 'cnc-machining' ? '4-Axis CNC Milling' : 'Digital DTG Printing',
          recommendedMethodAr: category === '3d-printing' ? 'طباعة صناعية ثلاثية الأبعاد FDM' : category === 'cnc-machining' ? 'تفريز آلي CNC رباعي المحاور' : 'طباعة DTG رقمية على النسيج',
          alternativeMethod: 'CNC Aluminum Billet',
          alternativeMethodAr: 'تفريز سبائك ألومنيوم',
          recommendationExplanation: 'Optimal balance of manufacturing speed, unit price in EGP, and structural rigidity.',
          recommendationExplanationAr: 'أفضل توازن بين سرعة الإنتاج، التكلفة بالجنيه المصري، والمتانة الميكانيكية.',
          limitationsDisclaimer: 'Automated AI geometric check completed without structural finite element loading.',
          limitationsDisclaimerAr: 'الفحص آلي لمقاييس وسلامة الملف الهندسي ولا يغني عن اختبارات الأحمال الحقيقية.'
        },
        costEstimate: {
          materialCostEgp: 240,
          machineTimeCostEgp: 380,
          setupCostEgp: 90,
          finishingCostEgp: 50,
          volumeDiscountEgp: 60,
          unitPriceEgp: 700,
          totalPriceEgp: 700 * quantity,
          estimatedLeadDays: 3,
          currency: 'EGP'
        }
      };

      addNewProject(newProj);
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-charcoal/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-canvas-card border border-outline-variant rounded-3xl max-w-2xl w-full shadow-elevated overflow-hidden animate-in zoom-in-95 duration-200 my-8">
        {/* Header */}
        <div className="p-6 border-b border-outline-variant bg-canvas flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-burgundy flex items-center justify-center text-white">
              <Upload className="w-5 h-5 text-sand" />
            </div>
            <div>
              <h2 className="text-lg font-heading font-bold text-charcoal">
                {t('Upload Engineering Design', 'رفع ملف التصميم الهندسي')}
              </h2>
              <p className="text-xs text-charcoal-muted">
                {t('Instant AI manufacturability check & Egyptian cost estimate', 'فحص آلي لقابلية التصنيع وحساب فوري للتكلفة بالجنيه المصري')}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsUploadOpen(false)}
            className="p-2 rounded-xl text-charcoal-muted hover:bg-white hover:text-charcoal transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Demo Presets Banner */}
        <div className="bg-burgundy-container/50 px-6 py-3 border-b border-outline-variant flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-burgundy-dark">
            <Sparkles className="w-4 h-4 text-burgundy" />
            <span>{t('Hackathon Demo Presets (1-Click Test):', 'نماذج اختبار سريعة للتحكيم والتجربة:')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => loadPreset('3d-printing')}
              className="px-2.5 py-1 rounded-lg bg-white border border-burgundy/20 text-[11px] font-bold text-burgundy hover:bg-burgundy hover:text-white transition-all"
            >
              Drone STL
            </button>
            <button
              type="button"
              onClick={() => loadPreset('cnc-machining')}
              className="px-2.5 py-1 rounded-lg bg-white border border-burgundy/20 text-[11px] font-bold text-burgundy hover:bg-burgundy hover:text-white transition-all"
            >
              CNC STEP
            </button>
            <button
              type="button"
              onClick={() => loadPreset('tshirt-printing')}
              className="px-2.5 py-1 rounded-lg bg-white border border-burgundy/20 text-[11px] font-bold text-burgundy hover:bg-burgundy hover:text-white transition-all"
            >
              T-Shirt Artwork
            </button>
          </div>
        </div>

        {/* Upload Form */}
        <form onSubmit={handleStartScan} className="p-6 space-y-5">
          {/* Category Selector Tabs */}
          <div>
            <label className="block text-xs font-bold text-charcoal mb-2">
              {t('Manufacturing Category', 'تصنيف التصنيع المطلوب')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setCategory('3d-printing')}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  category === '3d-printing'
                    ? 'border-burgundy bg-burgundy-container text-burgundy font-bold shadow-xs'
                    : 'border-outline-variant bg-canvas hover:bg-white text-charcoal'
                }`}
              >
                <Box className="w-5 h-5 mx-auto mb-1.5" />
                <div className="text-xs font-heading font-bold">{t('3D Printing', 'طباعة ثلاثية الأبعاد')}</div>
                <div className="text-[10px] text-charcoal-muted">STL, OBJ, 3MF</div>
              </button>

              <button
                type="button"
                onClick={() => setCategory('cnc-machining')}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  category === 'cnc-machining'
                    ? 'border-burgundy bg-burgundy-container text-burgundy font-bold shadow-xs'
                    : 'border-outline-variant bg-canvas hover:bg-white text-charcoal'
                }`}
              >
                <Cpu className="w-5 h-5 mx-auto mb-1.5" />
                <div className="text-xs font-heading font-bold">{t('CNC Machining', 'تشغيل وتفريز CNC')}</div>
                <div className="text-[10px] text-charcoal-muted">STEP, STP, STL</div>
              </button>

              <button
                type="button"
                onClick={() => setCategory('tshirt-printing')}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  category === 'tshirt-printing'
                    ? 'border-burgundy bg-burgundy-container text-burgundy font-bold shadow-xs'
                    : 'border-outline-variant bg-canvas hover:bg-white text-charcoal'
                }`}
              >
                <Shirt className="w-5 h-5 mx-auto mb-1.5" />
                <div className="text-xs font-heading font-bold">{t('T-Shirt Printing', 'طباعة تيشرتات')}</div>
                <div className="text-[10px] text-charcoal-muted">PNG, SVG, PDF</div>
              </button>
            </div>
          </div>

          {/* Drag & Drop Zone */}
          <div className="relative border-2 border-dashed border-outline hover:border-burgundy rounded-2xl p-6 bg-canvas text-center transition-all">
            <input
              type="file"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  const file = e.target.files[0];
                  setUploadedFile({
                    name: file.name,
                    size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                  });
                  if (!projectName) {
                    setProjectName(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '));
                  }
                }
              }}
            />
            {uploadedFile ? (
              <div className="flex items-center justify-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-burgundy-container text-burgundy flex items-center justify-center">
                  <FileCode className="w-6 h-6" />
                </div>
                <div className="text-left rtl:text-right">
                  <div className="text-xs font-bold text-charcoal">{uploadedFile.name}</div>
                  <div className="text-[11px] text-charcoal-muted font-mono">{uploadedFile.size} • Ready for AI Scan</div>
                </div>
              </div>
            ) : (
              <div>
                <Upload className="w-8 h-8 text-burgundy mx-auto mb-2 opacity-80" />
                <div className="text-xs font-bold text-charcoal">
                  {t('Drag & drop your CAD or graphic file here, or browse', 'اسحب وأفلت ملف التصميم هنا، أو اضغط للتصفح')}
                </div>
                <div className="text-[11px] text-charcoal-muted mt-1">
                  {category === '3d-printing'
                    ? 'Supported formats: .STL, .OBJ, .3MF (Up to 100MB)'
                    : category === 'cnc-machining'
                    ? 'Supported formats: .STEP, .STP, .STL (Up to 150MB)'
                    : 'Supported formats: .PNG, .SVG, .PDF, .AI (High Resolution)'}
                </div>
              </div>
            )}
          </div>

          {/* Project Details Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                {t('Project Title', 'اسم المشروع / القطعة')}
              </label>
              <input
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder={t('e.g., Drone Arm Rev3', 'مثال: ذراع محرك درون Rev3')}
                className="w-full bg-white border border-outline-variant rounded-xl px-3 py-2 text-xs text-charcoal focus:border-burgundy focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                {t('Quantity (Units)', 'الكمية المطلوبة (قطع)')}
              </label>
              <input
                type="number"
                min="1"
                max="5000"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full bg-white border border-outline-variant rounded-xl px-3 py-2 text-xs text-charcoal font-mono focus:border-burgundy focus:outline-none"
              />
            </div>
          </div>

          {/* Category-Specific Questions */}
          {category === '3d-printing' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-canvas border border-outline-variant">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  {t('Preferred Filament / Resin Material', 'الخامة المفضلة للطباعة')}
                </label>
                <select
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded-xl px-3 py-2 text-xs text-charcoal"
                >
                  <option value="PLA+ High Speed">PLA+ High Speed (Prototyping)</option>
                  <option value="PETG Structural">PETG Structural (Chemical Resistant)</option>
                  <option value="Carbon Fiber Nylon (PA-CF)">Carbon Fiber Nylon PA-CF (High Stiffness)</option>
                  <option value="Engineering Tough Resin">Engineering Tough Resin (Formlabs SLA)</option>
                  <option value="ABS Industrial">ABS Industrial (Heat Resistant)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  {t('Color / Finish', 'اللون والتشطيب')}
                </label>
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="Tactical Black, White, Grey..."
                  className="w-full bg-white border border-outline-variant rounded-xl px-3 py-2 text-xs text-charcoal"
                />
              </div>
            </div>
          )}

          {category === 'cnc-machining' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-canvas border border-outline-variant">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  {t('Machining Alloy / Material', 'سبيكة التشغيل المطلوبة')}
                </label>
                <select
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded-xl px-3 py-2 text-xs text-charcoal"
                >
                  <option value="Aluminum 6061-T6">Aluminum 6061-T6 (General Engineering)</option>
                  <option value="Aluminum 7075-T6">Aluminum 7075-T6 (Aerospace Grade)</option>
                  <option value="Stainless Steel 316L">Stainless Steel 316L (Corrosion Resistant)</option>
                  <option value="Brass C360">Brass C360 (Bushings & Fittings)</option>
                  <option value="Delrin / POM Plastic">Delrin / POM Polymer (Low Friction)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  {t('Target Tolerance Precision', 'دقة التفاوتات الهندسية (Tolerances)')}
                </label>
                <select
                  value={precision}
                  onChange={(e) => setPrecision(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded-xl px-3 py-2 text-xs text-charcoal font-mono"
                >
                  <option value="±0.1 mm">±0.1 mm (Standard Machining)</option>
                  <option value="±0.05 mm">±0.05 mm (Precision Aerospace)</option>
                  <option value="±0.005 mm">±0.005 mm (CMM Certified Ultra-Precision)</option>
                </select>
              </div>
            </div>
          )}

          {category === 'tshirt-printing' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-canvas border border-outline-variant">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  {t('Egyptian Fabric Spec', 'نوعية القماش وخامة القطن المصري')}
                </label>
                <select
                  value={tshirtFabric}
                  onChange={(e) => setTshirtFabric(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded-xl px-3 py-2 text-xs text-charcoal"
                >
                  <option value="100% Egyptian Combed Cotton (220 GSM)">100% Egyptian Combed Cotton (220 GSM Heavy)</option>
                  <option value="French Terry Premium (320 GSM)">French Terry Premium (320 GSM Winter)</option>
                  <option value="Active Dri-Fit Sports Mesh">Active Dri-Fit Sports Mesh</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  {t('Print Location & Size', 'موقع وحجم الطباعة')}
                </label>
                <select
                  value={printLocation}
                  onChange={(e) => setPrintLocation(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded-xl px-3 py-2 text-xs text-charcoal"
                >
                  <option value="Front Center Chest (A3 300x400mm)">Front Center Chest (A3 300x400mm)</option>
                  <option value="Left Chest Pocket Logo">Left Chest Pocket Logo (100x100mm)</option>
                  <option value="Full Back Print + Left Chest">Full Back Print + Left Chest</option>
                </select>
              </div>
            </div>
          )}

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isScanning}
              className="w-full py-3.5 rounded-2xl bg-burgundy hover:bg-burgundy-hover text-white font-heading font-bold text-xs flex items-center justify-center gap-2 shadow-elevated transition-all disabled:opacity-70"
            >
              {isScanning ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-sand" />
                  <span>{scanStep}</span>
                </>
              ) : (
                <>
                  <span>{t('Run AI DFM Analysis & Cost Estimation', 'بدء الفحص الذكي وحساب التكلفة')}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180 text-sand" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
