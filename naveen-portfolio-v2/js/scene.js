/* ============================================================
   HERO SCENE — Three.js r128
   Floating low-poly geometry in an indigo/amber palette,
   drifting gently and parallaxing with cursor velocity.
   ============================================================ */
(function () {
  const canvas = document.getElementById('scene');
  if (!canvas || typeof THREE === 'undefined') return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 10);

  const group = new THREE.Group();
  scene.add(group);

  const geoms = [
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.OctahedronGeometry(1, 0),
    new THREE.TorusGeometry(0.8, 0.28, 8, 24),
    new THREE.BoxGeometry(1.2, 1.2, 1.2),
  ];
  const colors = [0x818cf8, 0xfbbf24, 0x6366f1];
  const shapes = [];
  const count = window.innerWidth < 760 ? 7 : 12;

  for (let i = 0; i < count; i++) {
    const g = geoms[i % geoms.length];
    const mat = new THREE.MeshBasicMaterial({
      color: colors[i % colors.length],
      wireframe: true,
      transparent: true,
      opacity: 0.22 + Math.random() * 0.18
    });
    const mesh = new THREE.Mesh(g, mat);
    const radius = 5 + Math.random() * 3;
    const angle = (i / count) * Math.PI * 2;
    mesh.position.set(
      Math.cos(angle) * radius * (0.6 + Math.random() * 0.5) + (Math.random() - 0.5) * 2,
      (Math.random() - 0.5) * 7,
      -2 - Math.random() * 6
    );
    const s = 0.4 + Math.random() * 0.9;
    mesh.scale.setScalar(s);
    mesh.userData.speed = 0.15 + Math.random() * 0.35;
    mesh.userData.floatOffset = Math.random() * Math.PI * 2;
    group.add(mesh);
    shapes.push(mesh);
  }

  // subtle starfield of points
  const starCount = window.innerWidth < 760 ? 300 : 600;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 26;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 16 - 4;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ size: 0.035, color: 0x9aa3b2, transparent: true, opacity: 0.5 });
  scene.add(new THREE.Points(starGeo, starMat));

  // pointer velocity tracking
  let px = 0, py = 0, vx = 0, vy = 0, targetX = 0, targetY = 0;
  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    vx = nx - px; vy = ny - py;
    px = nx; py = ny;
    targetX = nx; targetY = ny;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function animate(t) {
    requestAnimationFrame(animate);
    if (reduceMotion) { renderer.render(scene, camera); return; }

    shapes.forEach((m) => {
      m.rotation.x += 0.0025 * m.userData.speed;
      m.rotation.y += 0.0035 * m.userData.speed;
      m.position.y += Math.sin(t * 0.0003 + m.userData.floatOffset) * 0.0025;
    });

    group.rotation.y += (targetX * 0.15 - group.rotation.y) * 0.02;
    group.rotation.x += (-targetY * 0.08 - group.rotation.x) * 0.02;

    camera.position.x += (targetX * 0.6 - camera.position.x) * 0.015;
    camera.position.y += (-targetY * 0.4 - camera.position.y) * 0.015;
    camera.lookAt(0, 0, -2);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
})();
