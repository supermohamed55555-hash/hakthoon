import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  RotateCw,
  Layers,
  Grid3X3,
  Eye,
  Flame,
  Maximize2,
  Minimize2,
  AlertTriangle,
  Info,
  BoxSelect,
} from 'lucide-react';
import { ManufacturingCategory, DfmIssue } from '../../types';
import { useApp } from '../../context/AppContext';
import { platformApi } from '../../services/api';

interface Model3DViewerProps {
  category: ManufacturingCategory;
  projectId?: string;
  fileName?: string;
  hasRealFile?: boolean;
  issues?: DfmIssue[];
  onSelectIssue?: (issue: DfmIssue) => void;
  selectedIssueId?: string | null;
  height?: string;
  initialMode?: 'solid' | 'wireframe' | 'heatmap' | 'slicer';
}

export const Model3DViewer: React.FC<Model3DViewerProps> = ({
  category,
  projectId,
  fileName,
  hasRealFile = false,
  issues = [],
  onSelectIssue,
  selectedIssueId,
  height = '430px',
  initialMode = 'solid',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { t, language } = useApp();

  const [renderMode, setRenderMode] = useState<'solid' | 'wireframe' | 'heatmap' | 'slicer'>(initialMode);
  const [sliceProgress, setSliceProgress] = useState<number>(85);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [showBounds, setShowBounds] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [activeHotspot, setActiveHotspot] = useState<DfmIssue | null>(null);
  const [loadedRealMesh, setLoadedRealMesh] = useState<boolean>(false);

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const clippingPlaneRef = useRef<THREE.Plane | null>(null);
  const boxHelperRef = useRef<THREE.BoxHelper | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const previousMouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetRotationRef = useRef<{ x: number; y: number }>({ x: 0.08, y: 0.45 });
  const autoRotateRef = useRef<boolean>(autoRotate);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    setRenderMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    setLoadedRealMesh(false);

    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    const width = container.clientWidth || 600;
    const heightPx = container.clientHeight || 430;

    // 1. Studio Scene & Tone-Mapped Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xFAF7F2);

    const camera = new THREE.PerspectiveCamera(38, width / heightPx, 0.1, 100);
    camera.position.set(4.0, 2.7, 4.4);
    camera.lookAt(0, 0.1, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, heightPx);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.localClippingEnabled = true;
    container.appendChild(renderer.domElement);

    // 2. Studio IBL Environment Reflections (gives realistic aluminum/resin/carbon luster)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    // 3. Key, Fill & Rim Studio Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(4.5, 8.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xF5EFE6, 0.85);
    fillLight.position.set(-5, 3, -3);
    scene.add(fillLight);

    // 4. Precision CAD Build Plate Pedestal + Soft Ground Shadow
    const floorY = -1.1;
    const shadowFloor = new THREE.Mesh(
      new THREE.CircleGeometry(3.2, 64),
      new THREE.ShadowMaterial({ opacity: 0.14 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = floorY + 0.002;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.38, 2.41, 72),
      new THREE.MeshBasicMaterial({ color: 0xC8C6C2, side: THREE.DoubleSide })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = floorY + 0.004;
    scene.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.48, 1.5, 64),
      new THREE.MeshBasicMaterial({ color: 0xE5E2DD, side: THREE.DoubleSide })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = floorY + 0.003;
    scene.add(innerRing);

    const grid = new THREE.GridHelper(6.4, 20, 0xD7D4CE, 0xEAE7E1);
    grid.position.y = floorY;
    scene.add(grid);

    const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);
    clippingPlaneRef.current = clipPlane;

    const modelGroup = new THREE.Group();
    modelGroupRef.current = modelGroup;
    scene.add(modelGroup);

    const boxHelper = new THREE.BoxHelper(modelGroup, 0x9C9892);
    boxHelper.visible = showBounds;
    scene.add(boxHelper);
    boxHelperRef.current = boxHelper;

    const addCadEdges = (mesh: THREE.Mesh, threshold = 24) => {
      const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
      const line = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: 0x2D2D2D, transparent: true, opacity: 0.22 })
      );
      mesh.add(line);
    };

    const seatOnPedestal = (group: THREE.Group) => {
      group.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(group);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scaleFactor = 2.45 / maxDim;
      group.scale.setScalar(scaleFactor);

      group.updateMatrixWorld(true);
      const scaledBox = new THREE.Box3().setFromObject(group);
      const scaledCenter = new THREE.Vector3();
      scaledBox.getCenter(scaledCenter);

      group.position.x -= scaledCenter.x;
      group.position.z -= scaledCenter.z;
      group.position.y += floorY - scaledBox.min.y + 0.03;
      boxHelper.update();
    };

    const loadModel = async () => {
      const ext = (fileName || '').split('.').pop()?.toLowerCase() || '';
      if (hasRealFile && projectId) {
        try {
          const { buffer } = await platformApi.fetchProjectFileBuffer(projectId);
          if (cancelled) return;

          if (ext === 'stl') {
            const loader = new STLLoader();
            const geometry = loader.parse(buffer);
            geometry.computeVertexNormals();
            const mat = new THREE.MeshStandardMaterial({
              color: category === 'cnc-machining' ? 0xCFD7DF : 0x565D66,
              roughness: category === 'cnc-machining' ? 0.28 : 0.42,
              metalness: category === 'cnc-machining' ? 0.78 : 0.25,
              clippingPlanes: [clipPlane],
              clipShadows: true,
            });
            const mesh = new THREE.Mesh(geometry, mat);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            addCadEdges(mesh, 26);
            modelGroup.add(mesh);
            seatOnPedestal(modelGroup);
            setLoadedRealMesh(true);
            return;
          }

          if (ext === 'obj') {
            const loader = new OBJLoader();
            const text = new TextDecoder().decode(buffer);
            const objGroup = loader.parse(text);
            objGroup.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.geometry.computeVertexNormals();
                child.material = new THREE.MeshStandardMaterial({
                  color: 0xCFD7DF,
                  roughness: 0.35,
                  metalness: 0.45,
                  clippingPlanes: [clipPlane],
                });
                child.castShadow = true;
                addCadEdges(child, 26);
              }
            });
            modelGroup.add(objGroup);
            seatOnPedestal(modelGroup);
            setLoadedRealMesh(true);
            return;
          }

          if ((ext === 'png' || ext === 'jpg' || ext === 'jpeg') && category === 'tshirt-printing') {
            const blob = new Blob([buffer]);
            const url = URL.createObjectURL(blob);
            const tex = new THREE.TextureLoader().load(url, () => URL.revokeObjectURL(url));
            tex.colorSpace = THREE.SRGBColorSpace;
            buildPrecisionGeometry(modelGroup, category, clipPlane, addCadEdges, tex);
            seatOnPedestal(modelGroup);
            setLoadedRealMesh(true);
            return;
          }
        } catch {
          // Fallback to category procedural assembly
        }
      }

      if (!cancelled) {
        buildPrecisionGeometry(modelGroup, category, clipPlane, addCadEdges);
        seatOnPedestal(modelGroup);
      }
    };

    loadModel();

    let frameId = 0;
    let lastTime = performance.now();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (modelGroupRef.current) {
        if (autoRotateRef.current && !isDraggingRef.current) {
          targetRotationRef.current.y += dt * 0.35;
        }
        modelGroupRef.current.rotation.y += (targetRotationRef.current.y - modelGroupRef.current.rotation.y) * 0.12;
        modelGroupRef.current.rotation.x += (targetRotationRef.current.x - modelGroupRef.current.rotation.x) * 0.12;
        if (boxHelperRef.current && boxHelperRef.current.visible) {
          boxHelperRef.current.update();
        }
      }
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 430;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
    };
  }, [category, projectId, fileName, hasRealFile]);

  function buildPrecisionGeometry(
    group: THREE.Group,
    cat: ManufacturingCategory,
    clipPlane: THREE.Plane,
    addCadEdges: (mesh: THREE.Mesh, threshold?: number) => void,
    customShirtTexture?: THREE.Texture
  ) {
    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }

    if (cat === 'cnc-machining') {
      // Precision 6-Bolt Aerospace Flange & Manifold Hub (Extrude + Lathe + Bore Holes)
      const aluMat = new THREE.MeshStandardMaterial({
        color: 0xD8DFE6,
        roughness: 0.24,
        metalness: 0.88,
        clippingPlanes: [clipPlane],
        clipShadows: true,
      });
      const anodizedMat = new THREE.MeshStandardMaterial({
        color: 0x7A0F2E,
        roughness: 0.32,
        metalness: 0.72,
        clippingPlanes: [clipPlane],
      });
      const steelMat = new THREE.MeshStandardMaterial({
        color: 0x5C636B,
        roughness: 0.25,
        metalness: 0.9,
        clippingPlanes: [clipPlane],
      });

      // Outer rounded square/octagonal base flange with central bore + 4 corner mount holes
      const shape = new THREE.Shape();
      const s = 1.25;
      const r = 0.28;
      shape.moveTo(-s + r, -s);
      shape.lineTo(s - r, -s);
      shape.quadraticCurveTo(s, -s, s, -s + r);
      shape.lineTo(s, s - r);
      shape.quadraticCurveTo(s, s, s - r, s);
      shape.lineTo(-s + r, s);
      shape.quadraticCurveTo(-s, s, -s, s - r);
      shape.lineTo(-s, -s + r);
      shape.quadraticCurveTo(-s, -s, -s + r, -s);

      // Center hole
      const centerHole = new THREE.Path();
      centerHole.absarc(0, 0, 0.48, 0, Math.PI * 2, true);
      shape.holes.push(centerHole);

      // 4 Corner mounting holes
      for (const [hx, hy] of [[-0.88, -0.88], [0.88, -0.88], [0.88, 0.88], [-0.88, 0.88]]) {
        const hole = new THREE.Path();
        hole.absarc(hx, hy, 0.14, 0, Math.PI * 2, true);
        shape.holes.push(hole);
      }

      const baseGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.42,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 3,
      });
      baseGeo.rotateX(-Math.PI / 2);
      const baseMesh = new THREE.Mesh(baseGeo, aluMat);
      baseMesh.castShadow = true;
      addCadEdges(baseMesh, 28);

      // Stepped central bearing collar
      const collarPts = [
        new THREE.Vector2(0.5, 0.42),
        new THREE.Vector2(0.86, 0.42),
        new THREE.Vector2(0.86, 0.78),
        new THREE.Vector2(0.74, 0.92),
        new THREE.Vector2(0.54, 0.92),
        new THREE.Vector2(0.5, 0.86),
        new THREE.Vector2(0.5, 0.42),
      ];
      const collarGeo = new THREE.LatheGeometry(collarPts, 48);
      const collarMesh = new THREE.Mesh(collarGeo, aluMat);
      collarMesh.castShadow = true;
      addCadEdges(collarMesh, 30);

      // Anodized Burgundy O-ring seal collar
      const sealRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.05, 20, 48), anodizedMat);
      sealRing.rotation.x = Math.PI / 2;
      sealRing.position.y = 0.93;

      // 6 Radial Precision Dowel Pins around collar
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.25, 20), steelMat);
        pin.position.set(Math.cos(a) * 0.72, 0.88, Math.sin(a) * 0.72);
        group.add(pin);
      }

      group.add(baseMesh, collarMesh, sealRing);
    } else if (cat === '3d-printing') {
      // Topology-Inspired Aerospace Drone Arm with Lightening Slots & Motor Bell
      const carbonMat = new THREE.MeshStandardMaterial({
        color: 0x3D434A,
        roughness: 0.48,
        metalness: 0.32,
        clippingPlanes: [clipPlane],
        clipShadows: true,
      });
      const accentMat = new THREE.MeshStandardMaterial({
        color: 0x7A0F2E,
        roughness: 0.35,
        metalness: 0.4,
        clippingPlanes: [clipPlane],
      });
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xD4A84B,
        roughness: 0.28,
        metalness: 0.85,
        clippingPlanes: [clipPlane],
      });

      const armShape = new THREE.Shape();
      armShape.moveTo(-1.45, -0.34);
      armShape.lineTo(1.1, -0.26);
      armShape.absarc(1.1, 0, 0.56, -Math.PI / 2, Math.PI / 2, false);
      armShape.lineTo(-1.45, 0.34);
      armShape.absarc(-1.45, 0, 0.34, Math.PI / 2, (3 * Math.PI) / 2, false);

      // Weight-reduction truss cutouts
      for (const cx of [-0.8, -0.25, 0.3]) {
        const slot = new THREE.Path();
        slot.absarc(cx, 0, 0.14, 0, Math.PI * 2, true);
        armShape.holes.push(slot);
      }
      const motorShaftHole = new THREE.Path();
      motorShaftHole.absarc(1.1, 0, 0.22, 0, Math.PI * 2, true);
      armShape.holes.push(motorShaftHole);

      const armGeo = new THREE.ExtrudeGeometry(armShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.035,
        bevelSegments: 2,
      });
      armGeo.rotateX(-Math.PI / 2);
      const armMesh = new THREE.Mesh(armGeo, carbonMat);
      armMesh.castShadow = true;
      addCadEdges(armMesh, 25);

      const motorCup = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.36, 36), carbonMat);
      motorCup.position.set(1.1, 0.38, 0);
      addCadEdges(motorCup, 28);

      const motorRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 16, 36), accentMat);
      motorRing.rotation.x = Math.PI / 2;
      motorRing.position.set(1.1, 0.57, 0);

      // Brass heat-set inserts at root mount
      for (const zOff of [-0.18, 0.18]) {
        const insert = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.32, 20), brassMat);
        insert.position.set(-1.45, 0.12, zOff);
        group.add(insert);
      }

      group.add(armMesh, motorCup, motorRing);
    } else {
      // Sculpted Tailored 3D Apparel Form (Lathe profile + sleeves + artwork patch)
      const cottonMat = new THREE.MeshStandardMaterial({
        color: 0x263242,
        roughness: 0.85,
        metalness: 0.05,
        clippingPlanes: [clipPlane],
      });
      const collarMat = new THREE.MeshStandardMaterial({
        color: 0x7A0F2E,
        roughness: 0.65,
        clippingPlanes: [clipPlane],
      });

      const torsoPts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.76, 0),
        new THREE.Vector2(0.74, 0.55),
        new THREE.Vector2(0.84, 1.35),
        new THREE.Vector2(0.92, 1.85),
        new THREE.Vector2(0.48, 2.08),
        new THREE.Vector2(0.36, 2.12),
        new THREE.Vector2(0.01, 2.12),
      ];
      const torsoGeo = new THREE.LatheGeometry(torsoPts, 48);
      const torso = new THREE.Mesh(torsoGeo, cottonMat);
      torso.scale.set(1.0, 1.0, 0.65);
      torso.castShadow = true;

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.055, 16, 40), collarMat);
      collar.rotation.x = Math.PI / 2;
      collar.scale.set(1.0, 0.72, 1.0);
      collar.position.set(0, 2.1, 0);

      const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.72, 28), cottonMat);
      leftSleeve.position.set(0.96, 1.62, 0);
      leftSleeve.rotation.z = -Math.PI / 3.5;

      const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.72, 28), cottonMat);
      rightSleeve.position.set(-0.96, 1.62, 0);
      rightSleeve.rotation.z = Math.PI / 3.5;

      const printPatch = new THREE.Mesh(
        new THREE.PlaneGeometry(0.85, 0.98),
        customShirtTexture
          ? new THREE.MeshBasicMaterial({ map: customShirtTexture, transparent: true, side: THREE.DoubleSide })
          : new THREE.MeshStandardMaterial({ color: 0xE8DCC6, roughness: 0.55, clippingPlanes: [clipPlane] })
      );
      printPatch.position.set(0, 1.18, 0.56);

      group.add(torso, collar, leftSleeve, rightSleeve, printPatch);
      if (!customShirtTexture) {
        const badge = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.22, 0.03, 6),
          collarMat
        );
        badge.rotation.x = Math.PI / 2;
        badge.position.set(0, 1.25, 0.58);
        group.add(badge);
      }
    }
  }

  useEffect(() => {
    if (!modelGroupRef.current) return;

    modelGroupRef.current.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        const mat = child.material;
        if (renderMode === 'wireframe') {
          mat.wireframe = true;
          mat.color.set(0x7A0F2E);
        } else if (renderMode === 'heatmap') {
          mat.wireframe = false;
          mat.color.set(0xD99A32);
          mat.roughness = 0.45;
        } else {
          mat.wireframe = false;
          if (loadedRealMesh) {
            mat.color.set(category === 'cnc-machining' ? 0xCFD7DF : 0x565D66);
          }
        }
      }
    });

    if (boxHelperRef.current) {
      boxHelperRef.current.visible = showBounds;
    }
  }, [renderMode, showBounds, category, loadedRealMesh]);

  useEffect(() => {
    if (!clippingPlaneRef.current) return;
    if (renderMode === 'slicer') {
      const minY = -1.1;
      const maxY = 1.4;
      clippingPlaneRef.current.constant = minY + ((maxY - minY) * sliceProgress) / 100;
    } else {
      clippingPlaneRef.current.constant = 10;
    }
  }, [sliceProgress, renderMode]);

  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - previousMouseRef.current.x;
    const dy = e.clientY - previousMouseRef.current.y;
    targetRotationRef.current.y += dx * 0.01;
    targetRotationRef.current.x = Math.max(-0.8, Math.min(0.9, targetRotationRef.current.x + dy * 0.01));
    previousMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (!cameraRef.current) return;
    const scale = e.deltaY > 0 ? 1.08 : 0.92;
    cameraRef.current.position.multiplyScalar(scale);
    cameraRef.current.position.clampLength(2.6, 11.0);
  };

  const resetCamera = (view: 'iso' | 'top' | 'front') => {
    if (!cameraRef.current) return;
    targetRotationRef.current = { x: 0, y: 0 };
    if (view === 'iso') cameraRef.current.position.set(4.0, 2.7, 4.4);
    else if (view === 'top') cameraRef.current.position.set(0, 5.8, 0.1);
    else cameraRef.current.position.set(0, 0.3, 5.4);
    cameraRef.current.lookAt(0, 0.1, 0);
  };

  return (
    <div
      className={`w-full rounded-2xl bg-white border border-outline-variant overflow-hidden flex flex-col ${
        isFullscreen ? 'fixed inset-4 z-50 h-[calc(100vh-32px)] shadow-elevated' : ''
      }`}
    >
      {/* Docked Studio CAD Toolbar (Never overlaps the 3D geometry!) */}
      <div className="px-3 py-2 bg-white border-b border-outline-variant flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-canvas p-1 rounded-xl border border-outline-variant">
          <button
            type="button"
            onClick={() => setRenderMode('solid')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-heading font-semibold flex items-center gap-1.5 transition-colors ${
              renderMode === 'solid' ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{t('Solid CAD', 'مجسم صلب')}</span>
          </button>

          <button
            type="button"
            onClick={() => setRenderMode('wireframe')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-heading font-semibold flex items-center gap-1.5 transition-colors ${
              renderMode === 'wireframe' ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-white'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span>{t('Wireframe', 'الشبكة')}</span>
          </button>

          <button
            type="button"
            onClick={() => setRenderMode('heatmap')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-heading font-semibold flex items-center gap-1.5 transition-colors ${
              renderMode === 'heatmap' ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-mfg-warning" />
            <span>{t('Heatmap', 'الحرارة')}</span>
          </button>

          <button
            type="button"
            onClick={() => setRenderMode('slicer')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-heading font-semibold flex items-center gap-1.5 transition-colors ${
              renderMode === 'slicer' ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{t('Slicer', 'الطبقات')}</span>
          </button>
        </div>

        <div className="flex items-center gap-1 bg-canvas p-1 rounded-xl border border-outline-variant" dir="ltr">
          <button type="button" onClick={() => resetCamera('iso')} className="px-2 py-1 rounded-lg text-charcoal hover:bg-white text-[11px] font-mono font-medium">
            ISO
          </button>
          <button type="button" onClick={() => resetCamera('top')} className="px-2 py-1 rounded-lg text-charcoal hover:bg-white text-[11px] font-mono font-medium">
            TOP
          </button>
          <button type="button" onClick={() => resetCamera('front')} className="px-2 py-1 rounded-lg text-charcoal hover:bg-white text-[11px] font-mono font-medium">
            FRONT
          </button>

          <div className="h-3.5 w-[1px] bg-outline-variant mx-0.5" />

          <button
            type="button"
            onClick={() => setAutoRotate(!autoRotate)}
            className={`p-1 rounded-lg transition-colors ${
              autoRotate ? 'text-burgundy bg-burgundy-container' : 'text-charcoal-muted hover:bg-white'
            }`}
            title="Toggle Auto-Rotation"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setShowBounds(!showBounds)}
            className={`p-1 rounded-lg transition-colors ${
              showBounds ? 'text-burgundy bg-burgundy-container' : 'text-charcoal-muted hover:bg-white'
            }`}
            title="Toggle Bounding Box"
          >
            <BoxSelect className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1 rounded-lg text-charcoal-muted hover:bg-white"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Uncluttered 3D Viewport */}
      <div className="relative flex-1 bg-canvas">
        <div
          ref={containerRef}
          className="w-full cursor-grab active:cursor-grabbing select-none"
          style={{ height: isFullscreen ? 'calc(100vh - 140px)' : height }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
        />

        {/* Layer Slicer Slider */}
        {renderMode === 'slicer' && (
          <div className="absolute bottom-4 left-4 right-4 bg-white p-3 rounded-xl border border-outline-variant shadow-elevated z-10 flex items-center gap-4">
            <Layers className="w-4 h-4 text-burgundy shrink-0" />
            <div className="flex-1">
              <div className="flex justify-between text-xs font-heading font-semibold text-charcoal mb-1">
                <span>{t('Layer Cross-Section Plane', 'مستوى تشريح الطبقات')}</span>
                <span className="font-mono text-burgundy font-bold tabular-nums">{sliceProgress}%</span>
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
      </div>

      {/* Clean Docked Bottom Status & DFM Issue Strip */}
      <div className="px-3 py-2 bg-white border-t border-outline-variant flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {issues.map((issue, idx) => {
            const isSelected = selectedIssueId === issue.id || activeHotspot?.id === issue.id;
            return (
              <button
                key={issue.id}
                type="button"
                onClick={() => {
                  setActiveHotspot(issue);
                  onSelectIssue?.(issue);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-heading font-semibold transition-colors ${
                  issue.severity === 'critical'
                    ? 'bg-mfg-error-bg text-mfg-error'
                    : issue.severity === 'warning'
                    ? 'bg-mfg-warning-bg text-charcoal'
                    : 'bg-burgundy-container text-burgundy-dark'
                } ${isSelected ? 'ring-1 ring-burgundy' : ''}`}
              >
                {issue.severity === 'info' ? (
                  <Info className="w-3 h-3 shrink-0" />
                ) : (
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                )}
                <span>{language === 'ar' ? issue.titleAr : issue.name}</span>
                <span className="font-mono text-[10px] font-bold">#{idx + 1}</span>
              </button>
            );
          })}
        </div>

        <span dir="ltr" className="px-2 py-0.5 rounded bg-canvas border border-outline-variant text-charcoal-muted font-mono text-[10px] shrink-0">
          {loadedRealMesh
            ? 'Uploaded CAD / Asset'
            : category === '3d-printing'
            ? 'PA-CF Topology Arm'
            : category === 'cnc-machining'
            ? '6061-T6 Precision Flange'
            : '220 GSM Apparel 3D'}
        </span>
      </div>
    </div>
  );
};
