/* ============================================================
   HOLOGRAPHIC HERO SCENE — Three.js r128
   A rotating particle network + floating wireframe geodesics,
   lit in cyan/violet, reacting subtly to pointer position.
   ============================================================ */
(function () {
  const canvas = document.getElementById('scene');
  if (!canvas || typeof THREE === 'undefined') return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  // ---- particle field ----
  const PARTICLE_COUNT = window.innerWidth < 760 ? 650 : 1400;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const speeds = new Float32Array(PARTICLE_COUNT);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 22;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
    speeds[i] = 0.1 + Math.random() * 0.3;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 0.045,
    color: 0x4deeff,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const particles = new THREE.Points(geo, particleMat);
  scene.add(particles);

  // ---- wireframe icosahedrons (holographic nodes) ----
  const nodes = [];
  const nodeGeo = new THREE.IcosahedronGeometry(1, 1);
  const nodeMatCyan = new THREE.MeshBasicMaterial({ color: 0x4deeff, wireframe: true, transparent: true, opacity: 0.35 });
  const nodeMatViolet = new THREE.MeshBasicMaterial({ color: 0x9b6bff, wireframe: true, transparent: true, opacity: 0.3 });

  const nodeConfigs = [
    { x: -4.2, y: 1.6, z: -2, s: 1.1, mat: nodeMatCyan },
    { x: 4.6, y: -1.2, z: -3, s: 1.6, mat: nodeMatViolet },
    { x: 2.4, y: 2.4, z: -4, s: 0.8, mat: nodeMatCyan },
    { x: -3, y: -2.2, z: -3.5, s: 0.9, mat: nodeMatViolet },
  ];
  nodeConfigs.forEach(cfg => {
    const mesh = new THREE.Mesh(nodeGeo, cfg.mat);
    mesh.position.set(cfg.x, cfg.y, cfg.z);
    mesh.scale.setScalar(cfg.s);
    scene.add(mesh);
    nodes.push(mesh);
  });

  // ---- connecting lines between nearby particles (sparse, cheap) ----
  const lineGeo = new THREE.BufferGeometry();
  const MAX_LINES = 160;
  const linePositions = new Float32Array(MAX_LINES * 2 * 3);
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0x4deeff, transparent: true, opacity: 0.08 });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lines);

  function updateLines() {
    let idx = 0;
    for (let i = 0; i < MAX_LINES; i++) {
      const a = Math.floor(Math.random() * PARTICLE_COUNT);
      const b = Math.floor(Math.random() * PARTICLE_COUNT);
      const ax = positions[a * 3], ay = positions[a * 3 + 1], az = positions[a * 3 + 2];
      const bx = positions[b * 3], by = positions[b * 3 + 1], bz = positions[b * 3 + 2];
      const d = Math.hypot(ax - bx, ay - by, az - bz);
      if (d < 3.2) {
        linePositions[idx++] = ax; linePositions[idx++] = ay; linePositions[idx++] = az;
        linePositions[idx++] = bx; linePositions[idx++] = by; linePositions[idx++] = bz;
      }
    }
    lineGeo.setDrawRange(0, idx / 3);
    lineGeo.attributes.position.needsUpdate = true;
  }
  updateLines();

  // ---- pointer parallax ----
  let targetX = 0, targetY = 0;
  window.addEventListener('pointermove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  let frame = 0;
  let lastLineUpdate = 0;

  function animate(t) {
    requestAnimationFrame(animate);
    frame++;
    if (reduceMotion) {
      renderer.render(scene, camera);
      return;
    }

    particles.rotation.y += 0.0007;
    particles.rotation.x += 0.0002;

    nodes.forEach((n, i) => {
      n.rotation.x += 0.0016 + i * 0.0003;
      n.rotation.y += 0.0022 + i * 0.0002;
      n.position.y += Math.sin(t * 0.0003 + i) * 0.0015;
    });

    camera.position.x += (targetX * 1.1 - camera.position.x) * 0.02;
    camera.position.y += (-targetY * 0.7 - camera.position.y) * 0.02;
    camera.lookAt(0, 0, 0);

    if (t - lastLineUpdate > 1800) {
      updateLines();
      lastLineUpdate = t;
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
})();
