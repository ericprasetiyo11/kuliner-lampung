/* ==========================================================================
   Kuliner Lampung — Upgraded 3D WebGL Engine (Three.js)
   1) Hero 3D Sculptural Metallic Gold Siger Lampung + Astrolabe Rings + Particles
   2) Interactive 360° Morphing 3D Flavor Crystal with Siger Crest & Dynamic Aura
   ========================================================================== */

window.Kuliner3D = (function () {
  let heroState = null;
  let crystalState = null;

  function isDarkMode() {
    return document.documentElement.classList.contains('dark');
  }

  /* ---- Build Authentic 9-Peak Siger Lampung 3D Extruded Geometry ---- */
  function createSigerGeometry(scale = 1, depth = 0.16) {
    const s = new THREE.Shape();
    // Symmetrical 9-peak Lampung Siger crown silhouette (centered at x=0, y=0)
    const pts = [
      [-2.35, -0.35],
      [-2.05,  0.48],
      [-1.72,  0.18],
      [-1.48,  0.76],
      [-1.18,  0.34],
      [-0.94,  1.02],
      [-0.66,  0.48],
      [-0.42,  1.26],
      [-0.18,  0.64],
      [ 0.00,  1.62], // Tall central peak
      [ 0.18,  0.64],
      [ 0.42,  1.26],
      [ 0.66,  0.48],
      [ 0.94,  1.02],
      [ 1.18,  0.34],
      [ 1.48,  0.76],
      [ 1.72,  0.18],
      [ 2.05,  0.48],
      [ 2.35, -0.35]
    ];

    s.moveTo(pts[0][0] * scale, pts[0][1] * scale);
    for (let i = 1; i < pts.length; i++) {
      s.lineTo(pts[i][0] * scale, pts[i][1] * scale);
    }
    // Sweeping curved lower arch of the Siger
    s.quadraticCurveTo(1.25 * scale, -0.58 * scale, 0, -0.22 * scale);
    s.quadraticCurveTo(-1.25 * scale, -0.58 * scale, pts[0][0] * scale, pts[0][1] * scale);

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: depth * scale,
      bevelEnabled: true,
      bevelThickness: 0.045 * scale,
      bevelSize: 0.032 * scale,
      bevelSegments: 3,
      curveSegments: 16
    });
    geo.center();
    return geo;
  }

  /* ---- 1. Hero 3D Sculptural Siger Lampung + Astrolabe & Spice Field ---- */
  function initHeroScene(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof THREE === 'undefined') return null;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
      return null;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
    camera.position.set(0, 0.25, 9.2);

    const master = new THREE.Group();
    scene.add(master);

    // Rich warm museum lighting for brushed gold Siger
    const ambient = new THREE.AmbientLight(0xf6f0e2, 0.72);
    const keyLight = new THREE.DirectionalLight(0xffdf9e, 2.4);
    keyLight.position.set(5, 7, 8);
    const fillLight = new THREE.PointLight(0xc9a86c, 2.2, 26);
    fillLight.position.set(-5, 2, 6);
    const rimLight = new THREE.PointLight(0x6e8c74, 1.5, 26);
    rimLight.position.set(4, -4, -4);
    scene.add(ambient, keyLight, fillLight, rimLight);

    // Sculptural 3D Golden Siger Lampung (positioned gracefully upper-right behind masthead)
    const sigerGroup = new THREE.Group();
    sigerGroup.position.set(3.25, 1.45, -1.6);
    master.add(sigerGroup);

    const sigerGoldMat = new THREE.MeshStandardMaterial({
      color: 0xd8b467,
      emissive: 0x3a280a,
      emissiveIntensity: 0.28,
      metalness: 0.85,
      roughness: 0.24,
      transparent: true,
      opacity: 0.9
    });
    const sigerMesh = new THREE.Mesh(createSigerGeometry(0.72, 0.18), sigerGoldMat);
    sigerGroup.add(sigerMesh);

    const sigerWireMat = new THREE.MeshBasicMaterial({
      color: 0xf7ebd2,
      wireframe: true,
      transparent: true,
      opacity: 0.14
    });
    const sigerWire = new THREE.Mesh(createSigerGeometry(0.74, 0.18), sigerWireMat);
    sigerGroup.add(sigerWire);

    // Concentric astrolabe brass rings around Siger
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: 0xc9a86c,
      metalness: 0.78,
      roughness: 0.3,
      transparent: true,
      opacity: 0.36
    });
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xc9a86c,
      wireframe: true,
      transparent: true,
      opacity: 0.15
    });

    const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.018, 16, 96), ringMat1);
    orbit1.rotation.x = Math.PI * 0.38;
    sigerGroup.add(orbit1);

    const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.011, 12, 88), ringMat1);
    orbit2.rotation.x = -Math.PI * 0.32;
    orbit2.rotation.y = 0.4;
    sigerGroup.add(orbit2);

    // Wide architectural halo behind the 3D coverflow stage
    const stageHalo = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.014, 14, 120), ringMat1);
    stageHalo.position.set(0, -0.5, -3.2);
    stageHalo.rotation.x = Math.PI * 0.44;
    master.add(stageHalo);

    // Subtle floating Tapis-diamond octahedrons
    const gemGeo = new THREE.OctahedronGeometry(0.11, 0);
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0xe6c88a,
      metalness: 0.8,
      roughness: 0.22,
      transparent: true,
      opacity: 0.65
    });
    const gems = [];
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(gemGeo, gemMat);
      const a = (i / 14) * Math.PI * 2;
      const r = 3.2 + (i % 3) * 1.4;
      m.position.set(Math.cos(a) * r, ((i % 5) - 2) * 0.85, Math.sin(a) * r - 2.6);
      m.userData = { baseY: m.position.y, phase: i * 0.7, speed: 0.6 + (i % 4) * 0.2 };
      master.add(m);
      gems.push(m);
    }

    // Layered 3D golden spice particles
    const count = 190;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.0 + Math.random() * 8.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.85;
      positions[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
      positions[i * 3 + 1] = Math.sin(phi) * r * 0.52;
      positions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r - 2.0;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xe8d0a0,
      size: 0.058,
      transparent: true,
      opacity: 0.58
    });
    const particles = new THREE.Points(pGeo, pMat);
    master.add(particles);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let pulseBoost = 0;

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth || 1200;
      const h = parent.clientHeight || 660;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Keep 3D Siger nicely framed on narrow vs wide screens
      if (w < 768) {
        sigerGroup.position.set(1.6, 2.05, -2.2);
        sigerGroup.scale.setScalar(0.68);
      } else {
        sigerGroup.position.set(3.35, 1.55, -1.5);
        sigerGroup.scale.setScalar(1.0);
      }
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    let t = 0;
    function animate() {
      requestAnimationFrame(animate);
      t += 0.006;
      pulseBoost *= 0.93;
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;

      // Graceful 3D Siger hover & subtle yaw
      sigerMesh.rotation.y = Math.sin(t * 0.7) * 0.35 + pulseBoost * 0.65;
      sigerMesh.rotation.x = Math.sin(t * 0.45) * 0.08;
      sigerWire.rotation.copy(sigerMesh.rotation);
      sigerGroup.position.y += Math.sin(t * 1.1) * 0.0022;

      orbit1.rotation.z = t * 0.55 + pulseBoost * 0.4;
      orbit2.rotation.y = -t * 0.7;
      stageHalo.rotation.z = -t * 0.25;
      particles.rotation.y = t * 0.14;

      gems.forEach(g => {
        g.rotation.y = t * g.userData.speed;
        g.rotation.x = t * 0.5;
        g.position.y = g.userData.baseY + Math.sin(t * 1.3 + g.userData.phase) * 0.22;
      });

      master.rotation.y = pointer.x * 0.22;
      master.rotation.x = -pointer.y * 0.12;

      const dark = isDarkMode();
      sigerGoldMat.opacity = dark ? 0.92 : 0.78;
      ringMat1.opacity = dark ? 0.36 : 0.24;
      ringMat2.opacity = dark ? 0.15 : 0.10;
      pMat.color.setHex(dark ? 0xe8d0a0 : 0x8a6730);
      pMat.opacity = dark ? 0.58 : 0.34;

      renderer.render(scene, camera);
    }
    animate();

    heroState = {
      pulse: () => { pulseBoost = 1.35; }
    };
    return heroState;
  }

  /* ---- 2. Interactive 360° Morphing 3D Flavor Crystal + Mini Siger Crest ---- */
  function initFlavorCrystal(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    let targetVals = [88, 85, 76, 28, 78];
    let currentVals = [88, 85, 76, 28, 78];
    let autoSpin = true;

    let renderer = null;
    if (typeof THREE !== 'undefined') {
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      } catch (e) {
        renderer = null;
      }
    }

    if (!renderer) {
      return initFlavorCrystalFallback2D(canvas, () => targetVals, (v) => { targetVals = v; });
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 1.45, 5.2);
    camera.lookAt(0, 0.05, 0);

    const root = new THREE.Group();
    scene.add(root);

    // Dynamic accent lighting
    scene.add(new THREE.AmbientLight(0xf5f0e6, 0.82));
    const keyLight = new THREE.DirectionalLight(0xffe0a3, 2.2);
    keyLight.position.set(4, 6, 6);
    const accentLight = new THREE.PointLight(0xc9a86c, 2.2, 18);
    accentLight.position.set(-4, 2, 4);
    const backLight = new THREE.PointLight(0x6f8b74, 1.4, 18);
    backLight.position.set(3, -3, -4);
    scene.add(keyLight, accentLight, backLight);

    // Sculptural base pedestal rings
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xc9a86c,
      metalness: 0.8,
      roughness: 0.28,
      transparent: true,
      opacity: 0.42
    });
    const baseRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.018, 12, 60), ringMat);
    baseRing1.rotation.x = Math.PI / 2;
    baseRing1.position.y = -1.25;
    root.add(baseRing1);

    const baseRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.012, 10, 48), ringMat);
    baseRing2.rotation.x = Math.PI / 2;
    baseRing2.position.y = -1.35;
    root.add(baseRing2);

    // Outer rotating geodesic cage
    const cage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.05, 1),
      new THREE.MeshBasicMaterial({ color: 0xc9a86c, wireframe: true, transparent: true, opacity: 0.09 })
    );
    root.add(cage);

    // Mini 3D Siger Crown floating above the crystal apex
    const miniSiger = new THREE.Mesh(
      createSigerGeometry(0.24, 0.14),
      new THREE.MeshStandardMaterial({
        color: 0xe6c882,
        emissive: 0x3b280a,
        emissiveIntensity: 0.35,
        metalness: 0.88,
        roughness: 0.22
      })
    );
    miniSiger.position.set(0, 1.65, 0);
    root.add(miniSiger);

    // 5-axis morphing crystal (7 vertices: top apex, 5 equator flavors, bottom apex)
    const crystalGeo = new THREE.BufferGeometry();
    const indices = [
      0, 1, 2,  0, 2, 3,  0, 3, 4,  0, 4, 5,  0, 5, 1,
      6, 2, 1,  6, 3, 2,  6, 4, 3,  6, 5, 4,  6, 1, 5
    ];
    crystalGeo.setIndex(indices);
    crystalGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(7 * 3), 3));

    const solidMat = new THREE.MeshStandardMaterial({
      color: 0xc9a86c,
      emissive: 0x3f2d10,
      emissiveIntensity: 0.38,
      metalness: 0.62,
      roughness: 0.24,
      transparent: true,
      opacity: 0.86,
      flatShading: true
    });
    const crystalMesh = new THREE.Mesh(crystalGeo, solidMat);
    root.add(crystalMesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xf7efe0,
      wireframe: true,
      transparent: true,
      opacity: 0.48
    });
    const crystalWire = new THREE.Mesh(crystalGeo, wireMat);
    crystalWire.scale.setScalar(1.018);
    root.add(crystalWire);

    // Glowing brass vertex nodes + spoke lines
    const nodeGeo = new THREE.OctahedronGeometry(0.085, 0);
    const nodeMat = new THREE.MeshStandardMaterial({ color: 0xf6f0e4, emissive: 0xd6b064, emissiveIntensity: 0.7 });
    const nodes = [];
    const spokeMat = new THREE.LineBasicMaterial({ color: 0xc9a86c, transparent: true, opacity: 0.28 });

    for (let i = 0; i < 5; i++) {
      const n = new THREE.Mesh(nodeGeo, nodeMat);
      root.add(n);
      nodes.push(n);
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const g = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.cos(a) * 1.92, 0, Math.sin(a) * 1.92)
      ]);
      root.add(new THREE.Line(g, spokeMat));
    }

    // Orbiting spice aura particles around the crystal
    const auraCount = 72;
    const auraPos = new Float32Array(auraCount * 3);
    for (let i = 0; i < auraCount; i++) {
      const a = (i / auraCount) * Math.PI * 2;
      const r = 1.65 + Math.random() * 0.75;
      auraPos[i * 3] = Math.cos(a) * r;
      auraPos[i * 3 + 1] = (Math.random() - 0.5) * 1.8;
      auraPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const auraGeo = new THREE.BufferGeometry();
    auraGeo.setAttribute('position', new THREE.BufferAttribute(auraPos, 3));
    const auraMat = new THREE.PointsMaterial({ color: 0xe6cb94, size: 0.055, transparent: true, opacity: 0.7 });
    const auraPoints = new THREE.Points(auraGeo, auraMat);
    root.add(auraPoints);

    function updateGeometryFromVals(vals) {
      const avg = vals.reduce((s, v) => s + v, 0) / 5;
      const apexY = 0.75 + (avg / 100) * 0.65;
      const pos = crystalGeo.attributes.position.array;
      pos[0] = 0; pos[1] = apexY; pos[2] = 0;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const r = 0.36 + (vals[i] / 100) * 1.48;
        const x = Math.cos(a) * r;
        const y = ((vals[i] - 50) / 100) * 0.35;
        const z = Math.sin(a) * r;
        pos[(i + 1) * 3] = x;
        pos[(i + 1) * 3 + 1] = y;
        pos[(i + 1) * 3 + 2] = z;
        nodes[i].position.set(x, y, z);
      }
      pos[18] = 0; pos[19] = -apexY * 0.82; pos[20] = 0;
      crystalGeo.attributes.position.needsUpdate = true;
      crystalGeo.computeVertexNormals();
      miniSiger.position.y = apexY + 0.42;

      // Shift subtle accent tint based on dominant flavor
      const maxIdx = vals.indexOf(Math.max(...vals));
      const palette = [0xd47d4a, 0xc9a86c, 0x9ab57c, 0xe0be7d, 0xb88c4a];
      solidMat.color.setHex(palette[maxIdx] || 0xc9a86c);
      accentLight.color.setHex(palette[maxIdx] || 0xc9a86c);
    }

    updateGeometryFromVals(currentVals);

    // Interactive 360° drag rotation + wheel zoom
    let dragging = false;
    let lastX = 0, lastY = 0;
    let rotY = 0.45, rotX = 0.18;
    let velY = 0.007, velX = 0;

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rotY += dx * 0.012;
      rotX = Math.max(-0.85, Math.min(0.85, rotX + dy * 0.008));
      velY = dx * 0.003;
      velX = dy * 0.0016;
    });
    const endDrag = () => { dragging = false; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth || 440;
      const h = parent.clientHeight || 310;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    resize();
    window.addEventListener('resize', resize);

    let t = 0;
    function animate() {
      requestAnimationFrame(animate);
      t += 0.012;

      let dirty = false;
      for (let i = 0; i < 5; i++) {
        const diff = targetVals[i] - currentVals[i];
        if (Math.abs(diff) > 0.05) {
          currentVals[i] += diff * 0.09;
          dirty = true;
        }
      }
      if (dirty) updateGeometryFromVals(currentVals);

      if (!dragging) {
        if (autoSpin) {
          rotY += velY;
          velY += (0.0065 - velY) * 0.03;
        } else {
          rotY += velY;
          velY *= 0.92;
        }
        rotX += velX;
        velX *= 0.92;
        rotX += (0.18 - rotX) * 0.015;
      }

      root.rotation.y = rotY;
      root.rotation.x = rotX;
      cage.rotation.y = -rotY * 0.4;
      auraPoints.rotation.y = t * 0.35;
      miniSiger.rotation.y = -rotY * 0.5 + t * 0.5;
      nodes.forEach((n, idx) => { n.rotation.y = t + idx; });

      const dark = isDarkMode();
      wireMat.color.setHex(dark ? 0xf7efe0 : 0x262e28);
      solidMat.opacity = dark ? 0.86 : 0.80;

      renderer.render(scene, camera);
    }
    animate();

    crystalState = {
      setProfile: (fp) => {
        if (!fp) return;
        targetVals = [fp.pedas, fp.gurih, fp.asam, fp.manis, fp.rempah];
      },
      toggleSpin: () => {
        autoSpin = !autoSpin;
        return autoSpin;
      },
      resetView: () => {
        rotY = 0.45;
        rotX = 0.18;
        velY = 0.0065;
        velX = 0;
      },
      resize
    };
    return crystalState;
  }

  /* ---- Graceful 2D Projected Fallback (if WebGL disabled) ---- */
  function initFlavorCrystalFallback2D(canvas, getTarget, setTarget) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    let angle = 0;
    function draw() {
      requestAnimationFrame(draw);
      angle += 0.012;
      const w = canvas.width = canvas.parentElement.clientWidth || 400;
      const h = canvas.height = canvas.parentElement.clientHeight || 280;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, rad = Math.min(w, h) * 0.34;
      const vals = getTarget();
      const pts = vals.map((v, i) => {
        const a = (i / 5) * Math.PI * 2 + angle;
        const r = rad * (0.25 + (v / 100) * 0.75);
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62];
      });
      ctx.strokeStyle = 'rgba(201,168,108,0.65)';
      ctx.fillStyle = 'rgba(201,168,108,0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    draw();
    return {
      setProfile: (fp) => fp && setTarget([fp.pedas, fp.gurih, fp.asam, fp.manis, fp.rempah]),
      toggleSpin: () => true,
      resetView: () => {},
      resize: () => {}
    };
  }

  return {
    initHeroScene,
    initFlavorCrystal,
    pulseHero: () => heroState && heroState.pulse(),
    setCrystalProfile: (fp) => crystalState && crystalState.setProfile(fp),
    toggleCrystalSpin: () => crystalState ? crystalState.toggleSpin() : true,
    resetCrystalView: () => crystalState && crystalState.resetView(),
    resizeCrystal: () => crystalState && crystalState.resize()
  };
})();
