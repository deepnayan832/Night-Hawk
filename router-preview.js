// Load Three.js only when the user opens the simulated router preview.
const container = document.getElementById('router-preview');
const toggle = document.getElementById('router-motion');
async function initRouter() {
  const THREE = await import('https://unpkg.com/three@0.164.1/build/three.module.js');
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070b14, 0.016);

  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
  camera.position.set(0, 3, 10);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.style.display = "block";
  container.replaceChildren(renderer.domElement);

  const ambient = new THREE.AmbientLight(0x404040, 0.5);
  scene.add(ambient);

  const dirLight = new THREE.DirectionalLight(0x00f0ff, 1.4);
  dirLight.position.set(5, 12, 8);
  scene.add(dirLight);

  const pointLight = new THREE.PointLight(0x6366f1, 1.2, 60);
  pointLight.position.set(-5, -2, 5);
  scene.add(pointLight);

  const group = new THREE.Group();
  scene.add(group);

  // Router at center
  const routerGeo = new THREE.CylinderGeometry(0.3, 0.3, 1.2, 16);
  const routerMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.6, roughness: 0.2, emissive: 0x002244, emissiveIntensity: 0.4 });
  const router = new THREE.Mesh(routerGeo, routerMat);
  router.rotation.z = Math.PI / 2;
  group.add(router);

  // Antennas
  for (let i = 0; i < 3; i++) {
    const antGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8);
    const ant = new THREE.Mesh(antGeo, routerMat);
    ant.position.set(Math.cos(i * 2.09) * 0.35, Math.sin(i * 2.09) * 0.35, 0);
    ant.rotation.z = Math.PI / 2;
    group.add(ant);
  }

  // Connected devices (spheres) orbiting
  const devices = [];
  const deviceColors = [0x00f0ff, 0x10b981, 0xf59e0b, 0x6366f1];
  for (let i = 0; i < 6; i++) {
    const geo = new THREE.SphereGeometry(0.15 + Math.random() * 0.1, 16, 16);
    const mat = new THREE.MeshStandardMaterial({ color: deviceColors[i % deviceColors.length], emissive: deviceColors[i % deviceColors.length], emissiveIntensity: 0.4 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData = {
      radius: 2.2 + Math.random() * 2,
      speed: 0.001 + Math.random() * 0.002,
      angle: Math.random() * Math.PI * 2,
      height: (Math.random() - 0.5) * 2
    };
    group.add(mesh);
    devices.push(mesh);
  }

  // Signal waves
  const waves = [];
  for (let i = 0; i < 3; i++) {
    const waveGeo = new THREE.RingGeometry(1, 1.2, 32);
    const waveMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0, side: THREE.DoubleSide });
    const wave = new THREE.Mesh(waveGeo, waveMat);
    wave.rotation.x = Math.PI / 2;
    wave.userData = { maxRadius: 4 + i * 1.5, speed: 0.02 + i * 0.01, currentRadius: 1 };
    group.add(wave);
    waves.push(wave);
  }

  const grid = new THREE.GridHelper(30, 30, 0x333333, 0x111111);
  grid.position.y = -2;
  scene.add(grid);


  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, paused = false, frameId = null, lastFrame = null, time = 0;
  function draw() {
    group.rotation.y = Math.sin(time * 0.3) * 0.3;
    group.rotation.x = Math.cos(time * 0.2) * 0.2;

    router.rotation.y = time * 0.6;

    devices.forEach(dev => {
      const { radius, speed, angle, height } = dev.userData;
      const a = time * speed * 100 + angle;
      dev.position.x = Math.cos(a) * radius;
      dev.position.z = Math.sin(a) * radius;
      dev.position.y = height + Math.sin(time * 2 + angle) * 0.3;
      dev.rotation.y = time;
    });

    waves.forEach(wave => {
      const { maxRadius, speed } = wave.userData;
      const r = 1 + (time * speed * 60) % (maxRadius - 1);
      wave.scale.set(r, r, 1);
      wave.material.opacity = Math.max(0, 1 - (r / maxRadius));
    });

    camera.position.x = 0;
    camera.position.y = 3;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }
  function tick(now) {
    time += lastFrame === null ? 0 : Math.min(now - lastFrame, 64) / 1000;
    lastFrame = now;
    draw();
    frameId = requestAnimationFrame(tick);
  }
  function sync() {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = lastFrame = null;
    toggle.hidden = preference.matches;
    toggle.textContent = paused ? 'Resume animation' : 'Pause animation';
    if (visible && !document.hidden && !paused && !preference.matches) frameId = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => {
    const {clientWidth: width, clientHeight: height} = container;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    draw();
  }).observe(container);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(container);
  toggle.onclick = () => { paused = !paused; sync(); };
  preference.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
}
toggle.addEventListener('click', async () => {
  toggle.disabled = true;
  try {
    await initRouter();
  } catch {
    container.textContent = '3D preview unavailable. The signal map above still works.';
    toggle.hidden = true;
  } finally {
    toggle.disabled = false;
  }
}, {once:true});
