import * as THREE from "three";

export function createScene(
  container: HTMLDivElement,
  variant: "hero" | "ambient"
) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || 560;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 0.6, 10);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
  renderer.setSize(width, height);
  container.appendChild(renderer.domElement);

  // Warm cinematic gold lighting for 3D metallic reflections
  const ambient = new THREE.AmbientLight(0xfff1cc, 0.55);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(0xf5d98b, 4.5, 28);
  keyLight.position.set(5, 6, 7);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xd4af37, 3.2, 24);
  rimLight.position.set(-6, -3, 5);
  scene.add(rimLight);

  // Sculpted 3D metallic gold luxury spheres/crystals floating in depth (no wireframe!)
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    metalness: 0.92,
    roughness: 0.18,
    emissive: 0x3b2a08,
    emissiveIntensity: 0.35,
  });

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x101014,
    metalness: 0.85,
    roughness: 0.22,
  });

  const group = new THREE.Group();
  const disposables: (THREE.BufferGeometry | THREE.Material)[] = [
    goldMat,
    obsidianMat,
  ];

  // Smooth luxury 3D floating sculptural orbs & bevelled octahedrons
  const orbSpecs =
    variant === "hero"
      ? [
          { r: 0.55, x: -5.4, y: 2.2, z: -2.5, gold: true },
          { r: 0.32, x: -3.2, y: -2.0, z: -1.2, gold: false },
          { r: 0.68, x: 5.8, y: -1.8, z: -3.2, gold: true },
          { r: 0.26, x: 2.8, y: 2.7, z: -1.5, gold: true },
          { r: 0.42, x: 0.2, y: -2.6, z: -2.8, gold: false },
        ]
      : [
          { r: 0.45, x: -4.8, y: 1.6, z: -2.6, gold: true },
          { r: 0.36, x: 4.9, y: -1.4, z: -2.2, gold: true },
          { r: 0.28, x: 0.6, y: 2.2, z: -3.0, gold: false },
        ];

  const meshes: { mesh: THREE.Mesh; baseY: number; speed: number; phase: number }[] =
    [];

  orbSpecs.forEach((spec, i) => {
    const geo =
      i % 2 === 0
        ? new THREE.IcosahedronGeometry(spec.r, 3)
        : new THREE.OctahedronGeometry(spec.r, 0);
    disposables.push(geo);
    const mesh = new THREE.Mesh(geo, spec.gold ? goldMat : obsidianMat);
    mesh.position.set(spec.x, spec.y, spec.z);
    group.add(mesh);
    meshes.push({
      mesh,
      baseY: spec.y,
      speed: 0.5 + i * 0.14,
      phase: i * 1.3,
    });
  });

  scene.add(group);

  // Soft glowing golden bokeh ember texture (radial gradient sprite, never harsh squares)
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255, 240, 190, 1)");
    grad.addColorStop(0.35, "rgba(212, 175, 55, 0.7)");
    grad.addColorStop(1, "rgba(212, 175, 55, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const spriteTex = new THREE.CanvasTexture(canvas);

  const particleCount = variant === "hero" ? 130 : 75;
  const pPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 20;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
  const pMat = new THREE.PointsMaterial({
    map: spriteTex,
    size: 0.24,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  disposables.push(pGeo, pMat);
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  let targetX = 0;
  let targetY = 0;
  const onPointerMove = (e: PointerEvent) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 1.6;
    targetY = (e.clientY / window.innerHeight - 0.5) * 0.9;
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const onResize = () => {
    if (!container) return;
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || 560;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener("resize", onResize);

  let frameId = 0;
  let last = 0;
  let t = 0;

  const animate = (now: number) => {
    frameId = requestAnimationFrame(animate);
    if (now - last < 1000 / 30 - 1) return;
    t += Math.min((now - last) / 1000, 0.05);
    last = now;

    meshes.forEach((item) => {
      item.mesh.position.y =
        item.baseY + Math.sin(t * item.speed + item.phase) * 0.35;
      item.mesh.rotation.y = t * 0.28 + item.phase;
      item.mesh.rotation.x = Math.sin(t * 0.2 + item.phase) * 0.3;
    });

    particles.rotation.y = t * 0.025;
    particles.position.y = Math.sin(t * 0.35) * 0.25;

    camera.position.x += (targetX - camera.position.x) * 0.03;
    camera.position.y += (0.6 - targetY - camera.position.y) * 0.03;
    camera.lookAt(0, 0, -1);

    renderer.render(scene, camera);
  };
  const play = () => {
    if (!frameId) frameId = requestAnimationFrame(animate);
  };
  const pause = () => {
    cancelAnimationFrame(frameId);
    frameId = 0;
  };
  const dispose = () => {
    pause();
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("resize", onResize);
    spriteTex.dispose();
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };
  return { play, pause, dispose };
}
