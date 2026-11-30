import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  RotateCw, 
  Layers, 
  Grid3X3, 
  Eye, 
  Flame, 
  Compass, 
  Maximize2, 
  Minimize2, 
  AlertTriangle, 
  CheckCircle2, 
  Info,
  Sliders,
  Sparkles,
  Camera
} from 'lucide-react';
import { ManufacturingCategory, DfmIssue } from '../../types';
import { useApp } from '../../context/AppContext';

interface Model3DViewerProps {
  category: ManufacturingCategory;
  issues?: DfmIssue[];
  onSelectIssue?: (issue: DfmIssue) => void;
  selectedIssueId?: string | null;
  height?: string;
  allowControls?: boolean;
}

export const Model3DViewer: React.FC<Model3DViewerProps> = ({
  category,
  issues = [],
  onSelectIssue,
  selectedIssueId,
  height = '480px',
  allowControls = true
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { t, language } = useApp();

  // Viewport display modes
  const [renderMode, setRenderMode] = useState<'solid' | 'wireframe' | 'heatmap' | 'slicer'>('solid');
  const [materialType, setMaterialType] = useState<string>('default');
  const [sliceProgress, setSliceProgress] = useState<number>(100);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [showDimensions, setShowDimensions] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [activeHotspot, setActiveHotspot] = useState<DfmIssue | null>(null);

  // Three.js internal references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const clippingPlaneRef = useRef<THREE.Plane | null>(null);
  const gridHelperRef = useRef<THREE.GridHelper | null>(null);
  const boxHelperRef = useRef<THREE.BoxHelper | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  // Mouse interaction state
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Clean up any existing canvas
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    const width = container.clientWidth;
    const heightPx = container.clientHeight || 480;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0xFAF7F2); // Off-White design system canvas

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / heightPx, 0.1, 1000);
    camera.position.set(4.5, 3.8, 5.2);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, heightPx);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // 4. Lighting setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight1.position.set(5, 10, 7);
    dirLight1.castShadow = true;
    dirLight1.shadow.mapSize.width = 1024;
    dirLight1.shadow.mapSize.height = 1024;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xE8DCC6, 1.0); // Warm Sand rim light
    dirLight2.position.set(-5, -2, -5);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0x7A0F2E, 0.8, 15); // Brand burgundy accent rim
    pointLight.position.set(0, 5, 0);
    scene.add(pointLight);

    // 5. Build Platform / Grid
    const grid = new THREE.GridHelper(8, 20, 0xC8C6C2, 0xE5E2DD);
    grid.position.y = -1.2;
    scene.add(grid);
    gridHelperRef.current = grid;

    // Clipping plane for layer slicer
    const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);
    clippingPlaneRef.current = clipPlane;

    // 6. Build Category-Specific 3D Geometry
    const modelGroup = new THREE.Group();
    modelGroupRef.current = modelGroup;
    scene.add(modelGroup);

    buildCategoryGeometry(modelGroup, category, clipPlane);

    // Bounding box cage
    const boxHelper = new THREE.BoxHelper(modelGroup, 0x7A0F2E);
    scene.add(boxHelper);
    boxHelperRef.current = boxHelper;

    // 7. Render Loop
    let lastTime = performance.now();
    const animate = () => {
      animationFrameIdRef.current = requestAnimationFrame(animate);

      const currentTime = performance.now();
      const delta = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      if (autoRotate && modelGroupRef.current && !isDraggingRef.current) {
        modelGroupRef.current.rotation.y += delta * 0.4;
        if (boxHelperRef.current) {
          boxHelperRef.current.update();
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // 8. Resize Listener
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight || 480;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      renderer.dispose();
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
    };
  }, [category]);

  // Construct realistic 3D mesh based on category
  const buildCategoryGeometry = (
    group: THREE.Group,
    cat: ManufacturingCategory,
    clipPlane: THREE.Plane
  ) => {
    // Clear previous children
    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }

    if (cat === '3d-printing') {
      // Create Aerospace Drone Motor Arm / Impeller geometry
      const armGeo = new THREE.BoxGeometry(3.2, 0.4, 0.6);
      const bossGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.6, 32);
      const holeGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.8, 24);

      // Main structural material
      const mat = new THREE.MeshStandardMaterial({
        color: 0x242424, // Carbon Fiber Matte Black
        roughness: 0.6,
        metalness: 0.2,
        clippingPlanes: [clipPlane],
        clipShadows: true
      });

      const armMesh = new THREE.Mesh(armGeo, mat);
      armMesh.castShadow = true;
      armMesh.receiveShadow = true;

      const bossMesh = new THREE.Mesh(bossGeo, mat);
      bossMesh.position.x = 1.4;
      bossMesh.castShadow = true;

      const hubMesh = new THREE.Mesh(bossGeo, mat);
      hubMesh.position.x = -1.4;
      hubMesh.scale.set(0.8, 1, 0.8);
      hubMesh.castShadow = true;

      // Rib stiffeners
      const ribGeo = new THREE.BoxGeometry(2.2, 0.2, 0.1);
      const rib1 = new THREE.Mesh(ribGeo, mat);
      rib1.position.set(0, 0.25, 0.2);
      const rib2 = new THREE.Mesh(ribGeo, mat);
      rib2.position.set(0, 0.25, -0.2);

      group.add(armMesh, bossMesh, hubMesh, rib1, rib2);
    } else if (cat === 'cnc-machining') {
      // Create Precision Aluminum Manifold Block
      const blockGeo = new THREE.BoxGeometry(2.8, 1.4, 2.0);
      
      const mat = new THREE.MeshStandardMaterial({
        color: 0xD0D7DE, // CNC Billet Aluminum
        roughness: 0.25,
        metalness: 0.85,
        clippingPlanes: [clipPlane],
        clipShadows: true
      });

      const blockMesh = new THREE.Mesh(blockGeo, mat);
      blockMesh.castShadow = true;
      blockMesh.receiveShadow = true;

      // Add pocket recesses and cylindrical bosses
      const pocketGeo = new THREE.BoxGeometry(1.6, 0.5, 1.2);
      const pocketMat = new THREE.MeshStandardMaterial({
        color: 0x7A0F2E, // Accent highlight inside pocket
        roughness: 0.4,
        metalness: 0.5,
        clippingPlanes: [clipPlane]
      });
      const pocketMesh = new THREE.Mesh(pocketGeo, pocketMat);
      pocketMesh.position.set(0, 0.5, 0);

      const boreGeo = new THREE.CylinderGeometry(0.35, 0.35, 1.5, 32);
      const boreMesh1 = new THREE.Mesh(boreGeo, mat);
      boreMesh1.position.set(0.8, 0, 0.5);

      const boreMesh2 = new THREE.Mesh(boreGeo, mat);
      boreMesh2.position.set(-0.8, 0, -0.5);

      group.add(blockMesh, pocketMesh, boreMesh1, boreMesh2);
    } else {
      // Create 3D Apparel T-Shirt Model
      const torsoGeo = new THREE.CylinderGeometry(1.0, 0.9, 2.4, 32);
      const sleeveLeftGeo = new THREE.CylinderGeometry(0.35, 0.4, 0.9, 24);
      const sleeveRightGeo = new THREE.CylinderGeometry(0.35, 0.4, 0.9, 24);

      const shirtMat = new THREE.MeshStandardMaterial({
        color: 0x142B45, // Deep Navy Fabric
        roughness: 0.85,
        metalness: 0.05,
        clippingPlanes: [clipPlane]
      });

      const torsoMesh = new THREE.Mesh(torsoGeo, shirtMat);
      torsoMesh.castShadow = true;

      const leftSleeve = new THREE.Mesh(sleeveLeftGeo, shirtMat);
      leftSleeve.position.set(1.2, 0.7, 0);
      leftSleeve.rotation.z = -Math.PI / 4;

      const rightSleeve = new THREE.Mesh(sleeveRightGeo, shirtMat);
      rightSleeve.position.set(-1.2, 0.7, 0);
      rightSleeve.rotation.z = Math.PI / 4;

      // Graphic decal plane on chest
      const decalGeo = new THREE.PlaneGeometry(0.9, 1.1);
      const decalMat = new THREE.MeshBasicMaterial({
        color: 0xFAF7F2,
        side: THREE.DoubleSide
      });
      const decalMesh = new THREE.Mesh(decalGeo, decalMat);
      decalMesh.position.set(0, 0.3, 0.98);

      group.add(torsoMesh, leftSleeve, rightSleeve, decalMesh);
    }
  };

  // Switch Render Styles
  useEffect(() => {
    if (!modelGroupRef.current) return;

    modelGroupRef.current.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (renderMode === 'wireframe') {
          child.material.wireframe = true;
          child.material.color.set(0x7A0F2E);
        } else if (renderMode === 'heatmap') {
          // Thickness / Stress heatmap
          child.material.wireframe = false;
          child.material.color.set(0xD99A32); // Amber heat indicator
          child.material.roughness = 0.5;
        } else {
          child.material.wireframe = false;
          // Restore standard colors
          if (category === '3d-printing') {
            child.material.color.set(materialType === 'resin' ? 0x24C6DC : 0x242424);
          } else if (category === 'cnc-machining') {
            child.material.color.set(materialType === 'brass' ? 0xD4AF37 : 0xD0D7DE);
          } else {
            child.material.color.set(0x142B45);
          }
        }
      }
    });

    if (boxHelperRef.current) {
      boxHelperRef.current.visible = showDimensions;
    }
  }, [renderMode, materialType, showDimensions, category]);

  // Handle Layer Slicing progress slider
  useEffect(() => {
    if (!clippingPlaneRef.current || !modelGroupRef.current) return;

    if (renderMode === 'slicer') {
      const minHeight = -1.2;
      const maxHeight = 1.6;
      const currentHeight = minHeight + ((maxHeight - minHeight) * sliceProgress) / 100;
      clippingPlaneRef.current.constant = currentHeight;
    } else {
      clippingPlaneRef.current.constant = 10; // disable clipping
    }
  }, [sliceProgress, renderMode]);

  // Interactive mouse orbit
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !modelGroupRef.current) return;

    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;

    modelGroupRef.current.rotation.y += deltaX * 0.008;
    modelGroupRef.current.rotation.x += deltaY * 0.008;

    if (boxHelperRef.current) {
      boxHelperRef.current.update();
    }

    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Reset Camera View
  const resetCamera = (view: 'iso' | 'top' | 'front') => {
    if (!cameraRef.current || !modelGroupRef.current) return;
    modelGroupRef.current.rotation.set(0, 0, 0);

    if (view === 'iso') {
      cameraRef.current.position.set(4.5, 3.8, 5.2);
    } else if (view === 'top') {
      cameraRef.current.position.set(0, 6.5, 0.1);
    } else {
      cameraRef.current.position.set(0, 0, 6.0);
    }
    cameraRef.current.lookAt(0, 0, 0);

    if (boxHelperRef.current) {
      boxHelperRef.current.update();
    }
  };

  return (
    <div className={`relative w-full rounded-2xl bg-canvas border border-outline-variant shadow-cad overflow-hidden transition-all duration-300 ${isFullscreen ? 'fixed inset-4 z-50 h-[calc(100vh-32px)]' : ''}`}>
      {/* 3D WebGL Canvas Viewport */}
      <div
        ref={containerRef}
        className="w-full cursor-grab active:cursor-grabbing select-none"
        style={{ height: isFullscreen ? '100%' : height }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />

      {/* Top Floating Overlay Toolbar: Mode Selectors */}
      <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Render Modes */}
        <div className="flex items-center bg-white/95 backdrop-blur-md px-1.5 py-1 rounded-xl border border-outline-variant shadow-subtle pointer-events-auto">
          <button
            onClick={() => setRenderMode('solid')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              renderMode === 'solid' ? 'bg-burgundy text-white shadow-sm' : 'text-charcoal hover:bg-canvas-muted'
            }`}
            title="Standard PBR Shaded View"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{t('Solid CAD', 'مجسم صلب')}</span>
          </button>

          <button
            onClick={() => setRenderMode('wireframe')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              renderMode === 'wireframe' ? 'bg-burgundy text-white shadow-sm' : 'text-charcoal hover:bg-canvas-muted'
            }`}
            title="Wireframe Mesh Triangulation"
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span>{t('Mesh Wireframe', 'الشبكة الهندسية')}</span>
          </button>

          <button
            onClick={() => setRenderMode('heatmap')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              renderMode === 'heatmap' ? 'bg-burgundy text-white shadow-sm' : 'text-charcoal hover:bg-canvas-muted'
            }`}
            title="DFM Thickness & Stress Heatmap"
          >
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>{t('DFM Heatmap', 'خريطة السُمك والإجهاد')}</span>
          </button>

          <button
            onClick={() => setRenderMode('slicer')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              renderMode === 'slicer' ? 'bg-burgundy text-white shadow-sm' : 'text-charcoal hover:bg-canvas-muted'
            }`}
            title="Toolpath & Layer Slicing"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{t('Layer Slicer', 'تشريح الطبقات')}</span>
          </button>
        </div>

        {/* CAD Camera Presets & Utilities */}
        <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-md p-1 rounded-xl border border-outline-variant shadow-subtle pointer-events-auto">
          <button
            onClick={() => resetCamera('iso')}
            className="p-1.5 rounded-lg text-charcoal hover:bg-canvas-muted text-xs font-mono font-medium"
            title="Isometric View"
          >
            ISO
          </button>
          <button
            onClick={() => resetCamera('top')}
            className="p-1.5 rounded-lg text-charcoal hover:bg-canvas-muted text-xs font-mono font-medium"
            title="Top View"
          >
            TOP
          </button>
          <button
            onClick={() => resetCamera('front')}
            className="p-1.5 rounded-lg text-charcoal hover:bg-canvas-muted text-xs font-mono font-medium"
            title="Front View"
          >
            FRONT
          </button>

          <div className="h-4 w-[1px] bg-outline-variant mx-1" />

          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              autoRotate ? 'text-burgundy bg-burgundy-container' : 'text-charcoal-muted hover:bg-canvas-muted'
            }`}
            title="Toggle 360 Turntable Auto-Rotation"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowDimensions(!showDimensions)}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              showDimensions ? 'text-burgundy bg-burgundy-container' : 'text-charcoal-muted hover:bg-canvas-muted'
            }`}
            title="Toggle CAD Bounding Box & Dimensions"
          >
            <Sliders className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg text-charcoal-muted hover:bg-canvas-muted text-xs"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Interactive Layer Slicing Slider (Visible when 'slicer' mode is active) */}
      {renderMode === 'slicer' && (
        <div className="absolute bottom-16 left-6 right-6 bg-white/95 backdrop-blur-md p-3 rounded-xl border border-outline-variant shadow-elevated z-10 flex items-center gap-4 animate-in fade-in slide-in-from-bottom-2">
          <Layers className="w-5 h-5 text-burgundy shrink-0" />
          <div className="flex-1">
            <div className="flex justify-between text-xs font-medium text-charcoal mb-1">
              <span>{t('G-Code Layer Height Slicing Plane', 'مستوى تشريح الطبقات ومسار الرأس')}</span>
              <span className="font-mono text-burgundy font-bold">{sliceProgress}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              value={sliceProgress}
              onChange={(e) => setSliceProgress(Number(e.target.value))}
              className="w-full accent-burgundy cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Floating 3D DFM Hotspot Markers */}
      {issues.length > 0 && (
        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2 pointer-events-none">
          {issues.map((issue, idx) => {
            const isSelected = selectedIssueId === issue.id || activeHotspot?.id === issue.id;
            return (
              <button
                key={issue.id}
                onClick={() => {
                  setActiveHotspot(issue);
                  if (onSelectIssue) onSelectIssue(issue);
                }}
                className={`pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium shadow-elevated transition-all transform hover:scale-105 ${
                  issue.severity === 'critical'
                    ? 'bg-mfg-error-bg text-mfg-error border border-mfg-error/30'
                    : issue.severity === 'warning'
                    ? 'bg-mfg-warning-bg text-amber-800 border border-mfg-warning/30'
                    : 'bg-burgundy-container text-burgundy-dark border border-burgundy/20'
                } ${isSelected ? 'ring-2 ring-burgundy ring-offset-2 scale-105' : ''}`}
              >
                {issue.severity === 'critical' ? (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                ) : issue.severity === 'warning' ? (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Info className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {language === 'ar' ? issue.titleAr : issue.name}
                </span>
                <span className="w-4 h-4 rounded-full bg-white/70 flex items-center justify-center font-mono text-[10px] font-bold">
                  {idx + 1}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom Technical HUD Watermark */}
      <div className="absolute top-4 right-4 sm:top-auto sm:bottom-4 sm:right-4 pointer-events-none flex items-center gap-2">
        <span className="px-2.5 py-1 rounded-md bg-charcoal/80 text-white font-mono text-[11px] backdrop-blur-sm border border-charcoal">
          {category === '3d-printing' ? 'FDM / STL Mesh' : category === 'cnc-machining' ? '5-Axis STEP CAD' : 'DTG 300DPI 3D Decal'}
        </span>
      </div>
    </div>
  );
};
