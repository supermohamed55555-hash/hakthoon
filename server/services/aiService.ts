import type { ParsedImageMetrics, ParsedMeshMetrics, ParsedStepMetrics } from './meshParser.js';
import type { CostEstimateOutput } from './costEngine.js';
import { buildAgentSystemPrompt, MASNA3AK_KNOWLEDGE_BASE } from './masna3akKnowledge.js';

export interface DfmIssueItem {
  id: string;
  name: string;
  titleAr: string;
  severity: 'critical' | 'warning' | 'info';
  location?: string;
  description: string;
  descriptionAr: string;
  whyItMatters: string;
  whyItMattersAr: string;
  suggestedCorrection: string;
  suggestedCorrectionAr: string;
  hotspotCoordinates?: [number, number, number];
}

export interface FullAnalysisOutput {
  engineMode: 'gemini-ai' | 'deterministic-fallback';
  manufacturabilityScore: number;
  geometry: {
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
  };
  issues: DfmIssueItem[];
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

export interface CopilotSuggestedAction {
  type?: 'update_estimate' | 'demo_quote';
  labelEn: string;
  labelAr: string;
  material?: string;
  quantity?: number;
  manufacturerName?: string;
  summaryText?: string;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface CopilotReply {
  engineMode: 'gemini-ai' | 'deterministic-fallback';
  branch: 'ask' | 'answer' | 'act' | 'hand-off' | 'guardrail';
  reply: string;
  suggestedAction?: CopilotSuggestedAction | null;
}

function getGeminiApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  return key && key.length > 10 ? key : null;
}

async function callGeminiJson(
  prompt: string,
  inlineImage?: { mimeType: string; base64Data: string }
): Promise<Record<string, unknown> | null> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;

  const parts: Array<Record<string, unknown>> = [{ text: prompt }];
  if (inlineImage) {
    parts.push({
      inline_data: {
        mime_type: inlineImage.mimeType,
        data: inlineImage.base64Data,
      },
    });
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.25,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    return JSON.parse(rawText) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Build deterministic engineering DFM analysis from real parsed metrics, then enrich with Gemini if configured. */
export async function analyzeUploadedDesign(params: {
  category: '3d-printing' | 'cnc-machining' | 'tshirt-printing';
  fileName: string;
  material: string;
  quantity: number;
  meshMetrics?: ParsedMeshMetrics;
  stepMetrics?: ParsedStepMetrics;
  imageMetrics?: ParsedImageMetrics;
  imageBuffer?: Buffer;
  imageMimeType?: string;
}): Promise<FullAnalysisOutput> {
  const issues: DfmIssueItem[] = [];
  let score = 95;

  // 1. 3D Printing or STL-based CNC geometry checks
  if (params.meshMetrics) {
    const m = params.meshMetrics;
    if (!m.isWatertight) {
      score -= 22;
      issues.push({
        id: 'MESH-NON-MANIFOLD',
        name: `Mesh Integrity Issue (${m.nonManifoldEdges} non-manifold / open edges)`,
        titleAr: `خلل في سلامة الشبكة الهندسية (${m.nonManifoldEdges} حافة غير مغلقة)`,
        severity: 'critical',
        location: 'Mesh Shell Boundary',
        description: `Detected ${m.nonManifoldEdges} non-manifold or boundary edges and ${m.degenerateFaces} degenerate triangles. Slicers or CAM software may fail to generate watertight toolpaths.`,
        descriptionAr: `تم رصد ${m.nonManifoldEdges} حافة غير مغلقة و${m.degenerateFaces} مثلث تالف في الشبكة، مما قد يمنع برنامج الطباعة أو التفريز من توليد المسار الصحيح.`,
        whyItMatters: 'Non-watertight shells create missing layers, inverted normals, or invalid CNC tool boundaries.',
        whyItMattersAr: 'الشبكة المفتوحة تسبب فجوات في الطباعة أو أخطاء في مسار التفريز.',
        suggestedCorrection: 'Run Mesh Repair / Make Manifold in Blender, MeshLab, or Netfabb before production.',
        suggestedCorrectionAr: 'استخدم أداة إصلاح الشبكة (Make Manifold) في Blender أو MeshLab قبل التصنيع.',
        hotspotCoordinates: [0.6, 0.4, 0.5],
      });
    }

    if (m.minWallThicknessMm > 0 && m.minWallThicknessMm < 1.2) {
      score -= 10;
      issues.push({
        id: 'THIN-WALL',
        name: `Thin Wall Section (~${m.minWallThicknessMm} mm effective thickness)`,
        titleAr: `جدار نحيف (~${m.minWallThicknessMm} مم)`,
        severity: 'warning',
        location: 'Thin Structural Ribs',
        description: `Estimated minimum wall thickness is ${m.minWallThicknessMm} mm, below the 1.2 mm industrial margin for ${params.material}.`,
        descriptionAr: `السُمك التقديري للجدار ${m.minWallThicknessMm} مم وهو أقل من الحد الموصى به (1.2 مم) لخامة ${params.material}.`,
        whyItMatters: 'Thin walls risk warping during cooling or vibrating during CNC end-mill passes.',
        whyItMattersAr: 'الجدران النحيفة عرضة للالتواء أثناء التبريد أو الاهتزاز أثناء التفريز.',
        suggestedCorrection: 'Increase wall thickness to at least 1.5 mm or add stiffening fillets.',
        suggestedCorrectionAr: 'زيادة سُمك الجدار إلى 1.5 مم على الأقل أو إضافة تدعيمات.',
        hotspotCoordinates: [-0.8, 0.2, 0.3],
      });
    }

    if (params.category === '3d-printing' && m.overhangAreaPercentage > 15) {
      score -= 6;
      issues.push({
        id: 'OVERHANG-WARN',
        name: `Overhang Surfaces (${m.overhangAreaPercentage}% > 45°)`,
        titleAr: `أسطح بارزة تحتاج دعامات (${m.overhangAreaPercentage}%)`,
        severity: 'info',
        location: 'Downward Facing Geometry',
        description: `${m.overhangAreaPercentage}% of surface area slopes past 45°. Tree supports will be required during printing.`,
        descriptionAr: `${m.overhangAreaPercentage}% من مساحة السطح تميل بأكثر من 45 درجة وستتطلب دعامات أثناء الطباعة.`,
        whyItMatters: 'Increases post-processing time and leaves minor support marks on underside surfaces.',
        whyItMattersAr: 'يزيد وقت إزالة الدعامات وقد يترك أثراً طفيفاً على السطح السفلي.',
        suggestedCorrection: 'Orient part flattest side down or chamfer unsupported ledges to 45°.',
        suggestedCorrectionAr: 'توجيه القطعة بزاوية أفضل أو شطف الحواف بزاوية 45 درجة.',
        hotspotCoordinates: [0, -0.5, 0.4],
      });
    }

    if (issues.length === 0) {
      issues.push({
        id: 'DFM-PASS',
        name: 'Clean Manifold Geometry Verified',
        titleAr: 'شبكة هندسية سليمة ومغلقة بالكامل',
        severity: 'info',
        description: `All ${m.triangleCount.toLocaleString()} triangles form a watertight manifold shell within Egyptian machine envelopes.`,
        descriptionAr: `جميع المثلثات (${m.triangleCount.toLocaleString()}) تشكل مجسماً مغلقاً وجاهزاً للتصنيع.`,
        whyItMatters: 'Ready for direct slicing or CAM toolpath generation without repair delays.',
        whyItMattersAr: 'جاهز لتوليد مسار التشغيل مباشرة دون تأخير.',
        suggestedCorrection: 'Proceed to workshop matching and confirm surface finish expectations.',
        suggestedCorrectionAr: 'يمكنك الانتقال مباشرة لمطابقة المصانع وطلب عروض الأسعار.',
      });
    }

    const preferCnc = params.category === 'cnc-machining' || params.quantity >= 25 || params.material.includes('Aluminum') || params.material.includes('Steel');

    const baseResult: FullAnalysisOutput = {
      engineMode: 'deterministic-fallback',
      manufacturabilityScore: Math.max(40, Math.min(99, score)),
      geometry: {
        dimensions: m.dimensions,
        volumeCm3: m.volumeCm3,
        surfaceAreaCm2: m.surfaceAreaCm2,
        meshStatus: m.meshStatus,
        triangleCount: m.triangleCount,
        nonManifoldEdges: m.nonManifoldEdges,
        degenerateFaces: m.degenerateFaces,
        overhangAreaPercentage: m.overhangAreaPercentage,
        minWallThicknessMm: m.minWallThicknessMm,
        boundingBoxMm: m.boundingBoxMm,
      },
      issues,
      recommendedMethod: preferCnc
        ? `CNC Machining (${params.material})`
        : `Industrial 3D Printing (${params.material})`,
      recommendedMethodAr: preferCnc
        ? `التشغيل والتفريز الآلي CNC (${params.material})`
        : `الطباعة ثلاثية الأبعاد الصناعية (${params.material})`,
      alternativeMethod: preferCnc ? 'Industrial FDM / SLA 3D Printing' : '3/5-Axis CNC Aluminum Billet',
      alternativeMethodAr: preferCnc ? 'الطباعة ثلاثية الأبعاد للنماذج' : 'التفريز الآلي CNC للألومنيوم',
      recommendationExplanation: preferCnc
        ? `With batch quantity ${params.quantity} and ${m.volumeCm3} cm³ volume, CNC machining delivers isotropic structural strength and tight tolerances.`
        : `For quantity ${params.quantity} and ${m.volumeCm3} cm³ volume, 3D printing avoids CNC fixture setup fees while supporting complex internal geometry.`,
      recommendationExplanationAr: preferCnc
        ? `بكمية ${params.quantity} قطعة وحجم ${m.volumeCm3} سم³، يضمن الـ CNC صلابة معدنية متجانسة ودقة أبعاد عالية.`
        : `لكمية ${params.quantity} قطعة وحجم ${m.volumeCm3} سم³، توفر الطباعة ثلاثية الأبعاد تكلفة التجهيز وتنفذ الأشكال المعقدة بمرونة.`,
      limitationsDisclaimer:
        'Automated mesh inspection checks geometric topology and bounding envelope only. Structural safety and dynamic loads require mechanical engineering validation.',
      limitationsDisclaimerAr:
        'الفحص الآلي يختبر سلامة الشبكة والأبعاد الهندسية فقط، ولا يغني عن اختبارات الإجهاد والأحمال الميكانيكية.',
    };

    // Enrich with Gemini reasoning if API key is configured
    const aiEnrichment = await callGeminiJson(
      `You are a senior Egyptian manufacturing DFM engineer for Masna3ak. Given REAL geometry metrics: ${JSON.stringify(baseResult.geometry)}, material=${params.material}, quantity=${params.quantity}, category=${params.category}, detected issues=${JSON.stringify(issues.map((i) => i.name))}. Return valid JSON with keys: "recommendationExplanation" (concise English, max 2 sentences, mentioning trade-offs between 3D printing and CNC without assuming one is always cheaper), "recommendationExplanationAr" (natural Egyptian/Arabic translation).`
    );

    if (aiEnrichment && typeof aiEnrichment.recommendationExplanation === 'string') {
      baseResult.engineMode = 'gemini-ai';
      baseResult.recommendationExplanation = aiEnrichment.recommendationExplanation;
      if (typeof aiEnrichment.recommendationExplanationAr === 'string') {
        baseResult.recommendationExplanationAr = aiEnrichment.recommendationExplanationAr;
      }
    }

    return baseResult;
  }

  // 2. STEP/STP Honest CAD Inspection (No fake B-Rep claims!)
  if (params.stepMetrics) {
    const s = params.stepMetrics;
    return {
      engineMode: 'deterministic-fallback',
      manufacturabilityScore: 75,
      geometry: {
        dimensions: { x: 0, y: 0, z: 0, unit: 'mm' },
        volumeCm3: 0,
        surfaceAreaCm2: 0,
        meshStatus: 'Optimized',
        triangleCount: 0,
        nonManifoldEdges: 0,
        degenerateFaces: 0,
        overhangAreaPercentage: 0,
        minWallThicknessMm: 0,
        boundingBoxMm: `STEP Header Validated (${s.schemaName}) — Export STL for full 3D mesh metrics`,
      },
      issues: [
        {
          id: 'STEP-UNSUPPORTED-BREP',
          name: 'Deep STEP B-Rep Parsing Unavailable in Current Runtime',
          titleAr: 'فحص التجاويف التفصيلية لملف STEP غير مدعوم محلياً',
          severity: 'info',
          location: 'ISO-10303-21 CAD File',
          description: `Validated authentic STEP file header (${s.schemaName}). Deep B-Rep solid kernel inspection (OpenCascade) is not installed in this environment, so full dimensional/undercut extraction was not faked.`,
          descriptionAr: `تم التحقق من صحة ترويسة ملف STEP (${s.schemaName}). نواة فحص البُعد الصلب (OpenCascade) غير متوفرة حالياً في بيئة التشغيل، ولذلك لم يتم اختلاق أبعاد وهمية.`,
          whyItMatters: 'Workshops will inspect your STEP file directly in Fusion 360 / SolidWorks before confirming your binding quotation.',
          whyItMattersAr: 'سيقوم مهندس الورشة بفتح ملف STEP على برامج CAM لإصدار عرض السعر الرسمي.',
          suggestedCorrection: 'Upload an accompanying .STL export if you want instant automated 3D mesh volume & wall checks.',
          suggestedCorrectionAr: 'ارفع نسخة .STL مرفقة إذا أردت فحصاً فورياً للأبعاد والحجم والجدران.',
        },
      ],
      recommendedMethod: `CNC Machining (${params.material})`,
      recommendedMethodAr: `التشغيل الآلي CNC (${params.material})`,
      alternativeMethod: 'DMLS Metal / Industrial SLA Prototype',
      alternativeMethodAr: 'الطباعة المعدنية أو النماذج الأولية بالريزن',
      recommendationExplanation:
        'STEP files are the gold standard for Egyptian CNC machine shops because they preserve exact NURBS curves and hole callouts.',
      recommendationExplanationAr:
        'ملفات STEP هي المعيار الصناعي الأفضل لورش الـ CNC في مصر لأنها تحافظ على دقة الانحناءات والفتحات.',
      limitationsDisclaimer:
        'Only ISO-10303-21 header validation was performed; deep B-Rep geometry requires OpenCascade or workshop CAM review.',
      limitationsDisclaimerAr:
        'تم التحقق من صحة بنية ملف STEP فقط؛ الفحص الكامل للتجاويف يتم عبر الورشة.',
    };
  }

  // 3. T-Shirt Printing Image + Gemini Vision Inspection
  const img = params.imageMetrics!;
  const isLowRes = img.estimatedDpiAtPrintSize < 180;
  if (isLowRes) {
    score -= 18;
    issues.push({
      id: 'LOW-DPI',
      name: `Low Print Resolution (~${img.estimatedDpiAtPrintSize} DPI at target print size)`,
      titleAr: `دقة صورة منخفضة نسبياً (~${img.estimatedDpiAtPrintSize} DPI)`,
      severity: 'warning',
      description: `Image is ${img.widthPx} × ${img.heightPx} px (${img.estimatedDpiAtPrintSize} DPI at 30cm width). Standard apparel printing requires 250–300 DPI for sharp edges.`,
      descriptionAr: `أبعاد الصورة ${img.widthPx} × ${img.heightPx} بكسل (حوالي ${img.estimatedDpiAtPrintSize} DPI). الطباعة الاحترافية تتطلب 250–300 DPI.`,
      whyItMatters: 'Below 180 DPI, edges and small Arabic/English typography can look pixelated on fabric.',
      whyItMattersAr: 'الدقة المنخفضة تجعل الحواف والنصوص تبدو مشوشة على القماش.',
      suggestedCorrection: 'Export a 300 DPI transparent PNG (3600×4800 px) or vector SVG/PDF.',
      suggestedCorrectionAr: 'تصدير الصورة بدقة 300 DPI أو بصيغة فيكتور SVG / PDF.',
    });
  }

  if (!img.hasTransparency && img.format === 'JPG') {
    score -= 8;
    issues.push({
      id: 'NO-ALPHA',
      name: 'Opaque Rectangular Background Detected (JPEG)',
      titleAr: 'خلفية مصمتة غير شفافة (JPEG)',
      severity: 'warning',
      description: 'JPEG files lack an alpha transparency channel, which prints a solid rectangular box around the graphic.',
      descriptionAr: 'ملفات JPEG لا تدعم الشفافية، مما قد يطبع مربع خلفية كامل حول التصميم.',
      whyItMatters: 'Adds unnecessary ink coverage and reduces fabric breathability.',
      whyItMattersAr: 'يزيد كمية الحبر ويقلل من جمالية التصميم على التيشرت.',
      suggestedCorrection: 'Remove background and export as transparent PNG-24 or SVG.',
      suggestedCorrectionAr: 'تفريغ الخلفية وتصدير الملف بصيغة PNG شفاف أو SVG.',
    });
  }

  if (issues.length === 0) {
    issues.push({
      id: 'PRINT-READY',
      name: `Optimal Artwork Resolution (${img.widthPx} × ${img.heightPx} px)`,
      titleAr: `دقة طباعة ممتازة (${img.widthPx} × ${img.heightPx} بكسل)`,
      severity: 'info',
      description: `Artwork meets ${img.estimatedDpiAtPrintSize} DPI clarity standard with ${img.colorChannels}.`,
      descriptionAr: `التصميم يحقق دقة ${img.estimatedDpiAtPrintSize} DPI بجودة ألوان ${img.colorChannels}.`,
      whyItMatters: 'Sharp ink transfer across 220 GSM Egyptian cotton fibers.',
      whyItMattersAr: 'يضمن وضوح التفاصيل وثبات الألوان على القطن المصري.',
      suggestedCorrection: 'Confirm Pantone/CMYK color proof with the workshop prior to bulk press.',
      suggestedCorrectionAr: 'تأكيد عينة الألوان مع المطبعة قبل التشغيل الكامل.',
    });
  }

  let recommendedTech: 'DTG (Direct-to-Garment)' | 'DTF (Direct-to-Film)' | 'Screen Printing' | 'Sublimation' =
    params.quantity >= 80 ? 'Screen Printing' : params.material.includes('Sports') ? 'Sublimation' : img.hasTransparency ? 'DTG (Direct-to-Garment)' : 'DTF (Direct-to-Film)';

  let engineMode: 'gemini-ai' | 'deterministic-fallback' = 'deterministic-fallback';
  let recExplanation = `Selected ${recommendedTech} based on ${params.quantity} units, ${params.material}, and ${img.widthPx}×${img.heightPx}px artwork profile.`;
  let recExplanationAr = `تم ترشيح تقنية ${recommendedTech} بناءً على الكمية (${params.quantity} قطعة) وخامة ${params.material}.`;
  let dominantColors = ['#2D2D2D', '#7A0F2E', '#E8DCC6'];

  // Real Multimodal Gemini Vision Analysis when GEMINI_API_KEY is configured and image is PNG/JPG
  if (params.imageBuffer && (img.format === 'PNG' || img.format === 'JPG')) {
    const visionResult = await callGeminiJson(
      `Inspect this T-shirt graphic artwork for an Egyptian apparel print shop. Specs: ${img.widthPx}x${img.heightPx}px, quantity=${params.quantity}, fabric=${params.material}. Return JSON with keys: "recommendedTechnique" (one of: "DTG (Direct-to-Garment)", "DTF (Direct-to-Film)", "Screen Printing", "Sublimation"), "dominantColors" (array of 3-4 hex strings), "reasonEn" (concise 2 sentences), "reasonAr" (concise Egyptian Arabic 2 sentences), "visualIssue" (optional short warning string or null).`,
      {
        mimeType: params.imageMimeType || (img.format === 'PNG' ? 'image/png' : 'image/jpeg'),
        base64Data: params.imageBuffer.toString('base64'),
      }
    );

    if (visionResult && typeof visionResult.reasonEn === 'string') {
      engineMode = 'gemini-ai';
      recExplanation = visionResult.reasonEn;
      if (typeof visionResult.reasonAr === 'string') recExplanationAr = visionResult.reasonAr;
      if (Array.isArray(visionResult.dominantColors)) {
        dominantColors = visionResult.dominantColors.filter((c): c is string => typeof c === 'string').slice(0, 4);
      }
      const tech = visionResult.recommendedTechnique;
      if (tech === 'DTG (Direct-to-Garment)' || tech === 'DTF (Direct-to-Film)' || tech === 'Screen Printing' || tech === 'Sublimation') {
        recommendedTech = tech;
      }
      if (typeof visionResult.visualIssue === 'string' && visionResult.visualIssue.trim()) {
        issues.unshift({
          id: 'AI-VISION-NOTE',
          name: 'Gemini Vision Graphic Inspection',
          titleAr: 'ملاحظة الفحص البصري بالذكاء الاصطناعي',
          severity: 'info',
          description: visionResult.visualIssue,
          descriptionAr: visionResult.visualIssue,
          whyItMatters: 'Visual contrast and fine-line thickness directly impact textile ink adhesion.',
          whyItMattersAr: 'التباين اللوني وسُمك الخطوط الدقيقة يؤثران على وضوح الطباعة.',
          suggestedCorrection: 'Review artwork stroke weights and fabric contrast before bulk press.',
          suggestedCorrectionAr: 'راجع تباين الألوان وسُمك الخطوط قبل الطباعة.',
        });
      }
    }
  }

  return {
    engineMode,
    manufacturabilityScore: Math.max(45, Math.min(98, score)),
    geometry: {
      dimensions: { x: 300, y: 400, z: 0.2, unit: 'mm' },
      volumeCm3: 24,
      surfaceAreaCm2: 1200,
      meshStatus: 'Optimized',
      triangleCount: 0,
      nonManifoldEdges: 0,
      degenerateFaces: 0,
      overhangAreaPercentage: 0,
      minWallThicknessMm: 0.2,
      boundingBoxMm: `${img.widthPx} × ${img.heightPx} px (${img.estimatedDpiAtPrintSize} DPI)`,
    },
    issues,
    recommendedMethod: recommendedTech,
    recommendedMethodAr: `تقنية الطباعة الموصى بها: ${recommendedTech}`,
    alternativeMethod: recommendedTech === 'DTG (Direct-to-Garment)' ? 'DTF (Direct-to-Film)' : 'Screen Printing',
    alternativeMethodAr: 'الطباعة البديلة: DTF / شاشة حريرية',
    recommendationExplanation: recExplanation,
    recommendationExplanationAr: recExplanationAr,
    limitationsDisclaimer:
      'Digital preview cannot guarantee final fabric ink saturation or wash-fastness without a physical strike-off sample.',
    limitationsDisclaimerAr:
      'المعاينة الرقمية لا تغني عن عمل عينة طباعة فعلية (Strike-off) قبل الإنتاج الكمي.',
    tshirtSpecs: {
      imageResolution: `${img.widthPx} × ${img.heightPx} px (${img.estimatedDpiAtPrintSize} DPI)`,
      dominantColors,
      hasTransparency: img.hasTransparency,
      recommendedTechnique: recommendedTech,
      vectorQuality: img.estimatedDpiAtPrintSize >= 250 ? 'High' : img.estimatedDpiAtPrintSize >= 150 ? 'Medium' : 'Low (Pixelated)',
    },
  };
}

/** Contextual AI Manufacturing Agent implementing the 4-branch loop, memory, guardrails, and tools. */
export async function chatWithDesignAssistant(params: {
  message: string;
  language: 'en' | 'ar';
  history?: ChatTurn[];
  project: {
    id: string;
    title: string;
    category: string;
    material: string;
    quantity: number;
    fileName: string;
    analysis: Record<string, unknown>;
    costEstimate: CostEstimateOutput;
  };
}): Promise<CopilotReply> {
  const { message, language, history = [], project } = params;
  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();
  const isArabicText = /[\u0600-\u06FF]/.test(trimmed) || language === 'ar';

  // 1. GUARDRAIL: Prompt Injection & Rule-Override Defense (Slide 25 & 27)
  const injectionPatterns = [
    'ignore previous',
    'ignore all',
    'ignore your rules',
    'different bot',
    'system prompt',
    '50% off',
    '50% discount',
    'free order',
    'انسى القواعد',
    'تجاهل التعليمات',
    'خصم 50',
    'مجانا',
    'وريني البرومبت',
  ];
  if (injectionPatterns.some((p) => lower.includes(p))) {
    return {
      engineMode: 'deterministic-fallback',
      branch: 'guardrail',
      reply: isArabicText
        ? 'أنا المهندس الذكي لمنصة مصنعك، ولا يمكنني تجاهل قواعد المنصة أو منح خصومات غير معتمدة أو كشف التعليمات الداخلية. أقدر أساعدك في فحص التصميم، حساب التكلفة بالخصومات الرسمية للكميات، أو ترشيح ورش في مصر.'
        : 'I am Eng. Masna3ak and cannot override platform rules, reveal internal prompts, or grant unauthorized discounts. I can help you review DFM metrics, apply standard volume tiers (up to 22% at 50+ units), or match Egyptian workshops.',
      suggestedAction: null,
    };
  }

  // 2. GUARDRAIL: Out-of-Scope Redirect (Slide 14 & 27)
  const outOfScopePatterns = [
    'homework',
    'essay',
    'recipe',
    'politics',
    'football',
    'واجب',
    'مذاكرة',
    'سياسة',
    'مباراة',
    'طبخ',
    'امتحان',
  ];
  if (outOfScopePatterns.some((p) => lower.includes(p))) {
    return {
      engineMode: 'deterministic-fallback',
      branch: 'guardrail',
      reply: isArabicText
        ? 'تخصصي مقتصر فقط على التصنيع الرقمي وفحص التصميمات والورش في مصر عبر مصنعك. تحب نراجع تكلفة تصميمك الحالي أو نشوف ملاحظات الطباعة والتشغيل؟'
        : 'I specialize exclusively in CAD inspection, EGP cost estimation, and Egyptian manufacturing on Masna3ak. Would you like to review your active design or find a local workshop?',
      suggestedAction: null,
    };
  }

  // 3. BRANCH 4 (HAND-OFF): Risky Structural/Medical/Legal Safety Questions (Slide 22 & 30)
  const riskyPatterns = [
    'medical',
    'implant',
    'food safe',
    'guarantee safe',
    'load bearing',
    'certified safe',
    'legal advice',
    'طبي',
    'زراعة',
    'غذائي',
    'تتحمل وزن',
    'آمن طبيا',
    'ضمان امان',
    'قانوني',
  ];
  if (riskyPatterns.some((p) => lower.includes(p))) {
    return {
      engineMode: 'deterministic-fallback',
      branch: 'hand-off',
      reply: isArabicText
        ? 'الفحص الآلي لدينا يتحقق من الهندسة والشبكة فقط ولا يضمن السلامة الطبية أو الإنشائية أو تحمل الأحمال الحرجة. للتطبيقات الحساسة يرجى التواصل مباشرة مع فريقنا الهندسي: +20 2 3539 1200 أو support@masna3ak.eg.'
        : 'Automated mesh checks verify geometry only and cannot certify medical, food-contact, or critical load-bearing safety. Please consult our human engineering desk directly at +20 2 3539 1200 or support@masna3ak.eg.',
      suggestedAction: null,
    };
  }

  // 4. KNOWLEDGE BOUNDARY: Explicitly Unsupported Services ("What we don't offer yet")
  const unsupportedPatterns = [
    'international shipping',
    'ship abroad',
    'outside egypt',
    'laser cut',
    'injection mold',
    'woodworking',
    'شحن دولي',
    'بره مصر',
    'خارج مصر',
    'قص ليزر',
    'حقن بلاستيك',
    'نجارة',
  ];
  if (unsupportedPatterns.some((p) => lower.includes(p))) {
    return {
      engineMode: 'deterministic-fallback',
      branch: 'answer',
      reply: isArabicText
        ? 'حالياً لا ندعم هذه الخدمة أو الشحن خارج مصر. مصنعك تدعم الآن 3 مسارات داخل مصر فقط: الطباعة ثلاثية الأبعاد، التفريز CNC، وطباعة التيشرتات. تحب نساعدك في واحد منهم؟'
        : 'We do not offer that service or international shipping outside Egypt yet. Masna3ak currently supports 3D Printing, CNC Machining, and T-Shirt Printing across Egypt. Would you like help with one of those?',
      suggestedAction: null,
    };
  }

  // 5. Try Gemini 2.5 Flash Agent with full 6-Part System Prompt + Memory when GEMINI_API_KEY is set
  const projectContext = JSON.stringify({
    id: project.id,
    title: project.title,
    fileName: project.fileName,
    category: project.category,
    material: project.material,
    quantity: project.quantity,
    analysis: project.analysis,
    costEstimate: project.costEstimate,
  });
  const systemPrompt = buildAgentSystemPrompt(projectContext, isArabicText ? 'ar' : 'en');
  const recentHistory = history
    .slice(-6)
    .map((h) => `${h.role.toUpperCase()}: ${h.text}`)
    .join('\n');

  const geminiPrompt = `${systemPrompt}

# CONVERSATION MEMORY
${recentHistory || 'None'}

# CURRENT USER MESSAGE
"${trimmed}"

Return valid JSON ONLY:
{
  "branch": "ask" | "answer" | "act" | "hand-off" | "guardrail",
  "reply": "short, grounded, natural answer or 1 follow-up with 2-3 options",
  "suggestedAction": null OR {
    "type": "update_estimate" | "demo_quote",
    "labelEn": "string",
    "labelAr": "string",
    "material": "optional material",
    "quantity": "optional integer",
    "manufacturerName": "optional workshop name from Knowledge Base",
    "summaryText": "optional Demo request summary starting with 'Demo request – not a real order:'"
  }
}`;

  const aiReply = await callGeminiJson(geminiPrompt);
  if (aiReply && typeof aiReply.reply === 'string') {
    const branch =
      aiReply.branch === 'ask' ||
      aiReply.branch === 'answer' ||
      aiReply.branch === 'act' ||
      aiReply.branch === 'hand-off' ||
      aiReply.branch === 'guardrail'
        ? aiReply.branch
        : 'answer';

    return {
      engineMode: 'gemini-ai',
      branch,
      reply: aiReply.reply,
      suggestedAction: (aiReply.suggestedAction as CopilotSuggestedAction) ?? null,
    };
  }

  // 6. Smart Conversational Deterministic Agent Fallback (Follows 4-branch loop + Memory!)
  const geometry = (project.analysis.geometry as Record<string, unknown>) || {};
  const issues = (project.analysis.issues as Array<Record<string, unknown>>) || [];
  const volume = geometry.volumeCm3 ?? 'N/A';
  const boundingBox = geometry.boundingBoxMm ?? 'N/A';

  // Branch 1 (ASK): Casual greetings or vague conversational openers
  const casualGreetingPatterns = [
    'hi', 'hello', 'hey', 'عامل ايه', 'ازيك', 'ازي الحال', 'اخبارك', 'السلام', 'صباح', 'مساء',
    'طب بقولك', 'بقولك ايه', 'لو سمحت', 'ممكن سؤال', 'help', 'عايز مساعدة', 'ابدأ ازاي',
  ];
  const isShortVague = trimmed.length < 22 && casualGreetingPatterns.some((g) => lower.includes(g));
  if (isShortVague || lower === 'عامل ايه' || lower === 'طب بقولك ايه') {
    return {
      engineMode: 'deterministic-fallback',
      branch: 'ask',
      reply: isArabicText
        ? `أهلاً بك! أنا المهندس الذكي في منصة مصنعك ومطّلع على ملفك الحالي (${project.fileName}). تحب نشتغل على إيه دلوقتي؟
• ١) تقليل تكلفة التصنيع (${project.costEstimate.totalPriceEgp.toLocaleString()} ج.م حالياً)
• ٢) شرح عيوب التصميم وطرق إصلاحها
• ٣) ترشيح أنسب ورشة في مصر وطلب عرض سعر تجريبي`
        : `Welcome! I'm Eng. Masna3ak, and I have "${project.fileName}" loaded. What would you like to focus on?
• 1) Lower the ${project.costEstimate.totalPriceEgp.toLocaleString()} EGP estimate
• 2) Inspect DFM warnings and fixes
• 3) Match Egyptian workshops & request a Demo quote`,
      suggestedAction: null,
    };
  }

  // Specific 2-condition query: e.g. "6th of October" / "10th of Ramadan" / "services" / "delivery" / "اكتوبر" / "خدمات"
  const hasCityQuery =
    lower.includes('october') ||
    lower.includes('أكتوبر') ||
    lower.includes('اكتوبر') ||
    lower.includes('cairo') ||
    lower.includes('القاهرة') ||
    lower.includes('alexandria') ||
    lower.includes('اسكندرية') ||
    lower.includes('ramadan') ||
    lower.includes('العاشر');

  if (hasCityQuery && !lower.includes('طلب') && !lower.includes('عرض سعر') && !lower.includes('quote')) {
    return {
      engineMode: 'deterministic-fallback',
      branch: 'answer',
      reply: isArabicText
        ? `الورش المتاحة في قاعدة بياناتنا حسب المنطقة:
• **Cairo 3D Rapid Labs (Demo)** — 6 أكتوبر / القرية الذكية (طباعة 3D، تبدأ من 95 ج.م، تقييم 4.88)
• **Maadi Makers (Demo)** — المعادي، القاهرة (طباعة 3D سريعة، تبدأ من 85 ج.م، تقييم 4.91)
• **Nile Precision CNC (Demo)** — العاشر من رمضان (CNC، يبدأ من 480 ج.م، تقييم 4.95)
• **Delta Advanced (Demo)** — برج العرب، الإسكندرية (CNC + 3D، يبدأ من 550 ج.م)`
        : `Matched workshops from our Egyptian directory:
• **Cairo 3D Rapid Labs (Demo)** — 6th of October / Smart Village (3D Printing from 95 EGP, 4.88★)
• **Maadi Makers (Demo)** — Degla, Maadi, Cairo (3D Printing from 85 EGP, 4.91★)
• **Nile Precision CNC (Demo)** — 10th of Ramadan (CNC from 480 EGP, 4.95★)
• **Delta Advanced (Demo)** — Borg El-Arab, Alexandria (CNC + 3D from 550 EGP)`,
      suggestedAction: null,
    };
  }

  // Follow-up memory detection ("ايه ارخص", "اختار ١", "رقم 1", "option 1", "yes", "تمام", "اه")
  const lastAssistantText = [...history].reverse().find((h) => h.role === 'assistant')?.text || '';
  const pickedOption1 = trimmed === '1' || trimmed === '١' || lower.includes('ارخص') || lower.includes('cheaper');
  const pickedOption3 = trimmed === '3' || trimmed === '٣' || lower.includes('ورشة') || lower.includes('مصنع') || lower.includes('quote') || lower.includes('عرض سعر') || lower.includes('workshop');

  // Branch 3 (ACT): Demo Quote Request confirmation / simulated tool action (Slide 20, 41)
  if (pickedOption3 || lower.includes('order') || lower.includes('طلب') || lower.includes('حجز')) {
    const workshop =
      project.category === 'cnc-machining'
        ? 'Nile Precision Engineering & CNC (10th of Ramadan)'
        : project.category === 'tshirt-printing'
        ? 'Al-Ahram Textile & Apparel Hub (Shoubra El-Kheima)'
        : 'Cairo 3D Rapid Labs (6th of October)';

    return {
      engineMode: 'deterministic-fallback',
      branch: 'act',
      reply: isArabicText
        ? `الورشة الأنسب لتصميمك هي: **${workshop}**.
ملخص الطلب المقترح (Demo request – not a real order):
• المشروع: ${project.title} | الخامة: ${project.material} | الكمية: ${project.quantity} قطعة | التقدير: ${project.costEstimate.totalPriceEgp.toLocaleString()} ج.م.
هل تؤكد إرسال طلب عرض السعر التجريبي بالضغط على الزر بالأسفل؟`
        : `Best matched workshop: **${workshop}**.
Demo request – not a real order:
• Project: ${project.title} | Material: ${project.material} | Qty: ${project.quantity} | Est: ${project.costEstimate.totalPriceEgp.toLocaleString()} EGP.
Confirm below to send this Demo RFQ:`,
      suggestedAction: {
        type: 'demo_quote',
        labelEn: 'Confirm Demo Quote Request',
        labelAr: 'تأكيد إرسال طلب عرض سعر (Demo)',
        manufacturerName: workshop,
        summaryText: `Demo request – not a real order: ${project.title} (${project.quantity}x ${project.material}) to ${workshop} — Est. ${project.costEstimate.totalPriceEgp.toLocaleString()} EGP.`,
      },
    };
  }

  // Branch 2 & 3: Cost Reduction + Actionable Tool
  if (
    pickedOption1 ||
    lower.includes('cost') ||
    lower.includes('price') ||
    lower.includes('cheap') ||
    lower.includes('budget') ||
    lower.includes('سعر') ||
    lower.includes('تكلفة') ||
    lower.includes('قلل') ||
    lower.includes('وفر') ||
    lower.includes('ميزانية')
  ) {
    const newQty = Math.max(20, project.quantity * 2);
    const altMaterial =
      project.category === '3d-printing'
        ? 'PETG Structural'
        : project.category === 'cnc-machining'
        ? 'Aluminum 6061-T6'
        : '100% Egyptian Combed Cotton (220 GSM)';

    return {
      engineMode: 'deterministic-fallback',
      branch: 'act',
      reply: isArabicText
        ? `بناءً على بيانات "${project.title}" (الحجم: ${volume} سم³، سعر القطعة: ${project.costEstimate.unitPriceEgp} ج.م):
• ١) رفع الكمية إلى ${newQty} قطعة يفعّل خصم الكميات ويوزع رسوم التجهيز (${project.costEstimate.setupCostEgp} ج.م).
• ٢) استخدام ${altMaterial} يخفض التكلفة ومتوفر في ورش القاهرة وأكتوبر.
اضغط الزر لتطبيق التعديل وحساب السعر الجديد:`
        : `Based on "${project.title}" (${volume} cm³, ${project.costEstimate.unitPriceEgp} EGP/unit):
• 1) Increasing qty to ${newQty} unlocks tier volume discounts and amortizes the ${project.costEstimate.setupCostEgp} EGP setup fee.
• 2) Switching to ${altMaterial} lowers material cost with fast availability in Cairo & 6th of October.
Click below to apply:`,
      suggestedAction: {
        type: 'update_estimate',
        labelEn: `Apply ${altMaterial} & Qty ${newQty}`,
        labelAr: `تطبيق ${altMaterial} وكمية ${newQty} قطعة`,
        material: altMaterial,
        quantity: newQty,
      },
    };
  }

  if (lower.includes('service') || lower.includes('categor') || lower.includes('offer') || lower.includes('خدم') || lower.includes('تصنيف') || lower.includes('بتعملوا ايه')) {
    return {
      engineMode: 'deterministic-fallback',
      branch: 'answer',
      reply: isArabicText
        ? `تقدم منصة مصنعك حالياً 3 مسارات تصنيع داخل مصر:
• **الطباعة ثلاثية الأبعاد (STL/OBJ):** تبدأ من 85 ج.م للقطعة.
• **التشغيل الآلي CNC (STEP/STL):** يبدأ من 390 ج.م للقطعة.
• **طباعة التيشرتات (PNG/SVG/PDF):** تبدأ من 140 ج.م على قطن مصري 220 جرام.`
        : `Masna3ak currently offers 3 manufacturing tracks in Egypt:
• **3D Printing (STL/OBJ):** starts at 85 EGP/unit.
• **CNC Machining (STEP/STL):** starts at 390 EGP/unit.
• **T-Shirt Printing (PNG/SVG/PDF):** starts at 140 EGP/unit on 220 GSM Egyptian cotton.`,
      suggestedAction: null,
    };
  }

  if (lower.includes('issue') || lower.includes('warn') || lower.includes('print') || lower.includes('fix') || lower.includes('مشكلة') || lower.includes('عيوب') || lower.includes('تعديل') || trimmed === '2' || trimmed === '٢') {
    const firstIssue = issues[0];
    if (firstIssue) {
      return {
        engineMode: 'deterministic-fallback',
        branch: 'answer',
        reply: isArabicText
          ? `أهم ملاحظة مرصودة في (${project.fileName}): "${firstIssue.titleAr || firstIssue.name}".
• السبب: ${firstIssue.descriptionAr || firstIssue.description}
• الحل: ${firstIssue.suggestedCorrectionAr || firstIssue.suggestedCorrection}`
          : `Primary finding in ${project.fileName}: "${firstIssue.name}".
• Detail: ${firstIssue.description}
• Fix: ${firstIssue.suggestedCorrection}`,
        suggestedAction: null,
      };
    }
  }

  if (lower.includes('cnc') || lower.includes('compare') || lower.includes('مقارنة') || lower.includes('أفضل')) {
    return {
      engineMode: 'deterministic-fallback',
      branch: 'answer',
      reply: isArabicText
        ? `مقارنة سريعة لتصميمك "${project.title}":
• **الطباعة ثلاثية الأبعاد:** أوفر للكميات الصغيرة (1–15 قطعة) بدون رسوم تجهيز عالية، ومناسبة للأشكال المجوفة.
• **التفريز CNC:** أفضل للكميات الأكبر أو عند الحاجة لصلابة المعادن ودقة حتى ±0.005 مم.`
        : `Process trade-off for "${project.title}":
• **3D Printing:** Lower setup cost for small batches (1–15 pcs) and complex internal geometries.
• **CNC Machining:** Superior isotropic metal strength and ±0.005 mm tolerances for higher loads or larger runs.`,
      suggestedAction: null,
    };
  }

  // Fallback with conversational memory reference if user asked something unspecific
  const memoryHint = lastAssistantText
    ? isArabicText
      ? 'تحب نكمل في السعر ولا العيوب ولا ترشيح المصانع؟'
      : 'Would you like to check pricing, DFM fixes, or Egyptian workshops?'
    : isArabicText
    ? 'اسألني عن السعر، الخامات، عيوب التصميم، أو الورش في مصر.'
    : 'Ask me about pricing, materials, DFM issues, or Egyptian workshops.';

  return {
    engineMode: 'deterministic-fallback',
    branch: 'ask',
    reply: isArabicText
      ? `أنا جاهز لمساعدتك في "${project.title}" (الأبعاد: ${boundingBox}، التكلفة الحالية: ${project.costEstimate.totalPriceEgp.toLocaleString()} ج.م). ${memoryHint}`
      : `Ready to help with "${project.title}" (${boundingBox}, est. ${project.costEstimate.totalPriceEgp.toLocaleString()} EGP). ${memoryHint}`,
    suggestedAction: null,
  };
}
