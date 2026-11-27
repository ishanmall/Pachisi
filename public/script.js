/* ============================================================================
   ROYAL 3D PACHISI — LIGHT MARBLE THEME + LARGE 3D KAUDIYA + DIGITAL PANEL
   ============================================================================ */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. CRYPTOGRAPHICALLY STRONG RNG & 6-KAUDIYA BINOMIAL PROBABILITIES
  // --------------------------------------------------------------------------
  function rand01() {
    if (window.crypto && window.crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0] / 4294967296;
    }
    return Math.random();
  }

  const COWRIE_MAP = { 0: 25, 1: 10, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 };
  const GRACE_SET  = new Set([6, 10, 25]);
  const BINOMIAL_C = { 0: 1, 1: 6, 2: 15, 3: 20, 4: 15, 5: 6, 6: 1 };
  const MOVE_PROB  = { 25: 1/64, 10: 6/64, 2: 15/64, 3: 20/64, 4: 15/64, 5: 6/64, 6: 1/64 };

  function rollFairCowries() {
    const shells = [];
    let open = 0;
    for (let i = 0; i < 6; i++) {
      const isOpen = rand01() < 0.5;
      shells.push(isOpen);
      if (isOpen) open++;
    }
    return { shells, open, value: COWRIE_MAP[open] };
  }

  // --------------------------------------------------------------------------
  // 2. TRADITIONAL 4-COLOR JEWEL PALETTE (RUBY, EMERALD, GOLD, OBSIDIAN)
  // --------------------------------------------------------------------------
  const COLORS = [
    { name: 'Ruby',     hex: '#dc2626', three: 0xb91c1c, pawn: 0xdc2626, team: 0 }, // Arm 0 (South)
    { name: 'Emerald',  hex: '#16a34a', three: 0x15803d, pawn: 0x16a34a, team: 1 }, // Arm 1 (East)
    { name: 'Gold',     hex: '#d97706', three: 0xd48b08, pawn: 0xeab308, team: 0 }, // Arm 2 (North)
    { name: 'Obsidian', hex: '#475569', three: 0x1e293b, pawn: 0x1f2937, team: 1 }  // Arm 3 (West)
  ];

  const CASTLE_CIRCUIT_SET = new Set([0, 4, 13, 17, 21, 30, 34, 38, 47, 51, 55, 64]);

  // --------------------------------------------------------------------------
  // 3. PROCEDURAL WEB AUDIO ENGINE
  // --------------------------------------------------------------------------
  class SoundEngine {
    constructor() { this.enabled = true; this.ctx = null; }
    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    }
    tone(freq, dur, type = 'sine', vol = 0.1, slide = null) {
      const ctx = this.ensure();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (slide) osc.frequency.exponentialRampToValueAtTime(slide, ctx.currentTime + dur);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + dur);
    }
    shellClatter(intensity = 1) { this.tone(440 + Math.random() * 240, 0.04, 'triangle', 0.08 * intensity, 180); }
    hop(step = 0) { this.tone(340 + step * 18, 0.06, 'sine', 0.08, 480 + step * 18); }
    capture() {
      this.tone(310, 0.16, 'sawtooth', 0.14, 65);
      setTimeout(() => this.tone(145, 0.24, 'square', 0.12, 48), 75);
    }
    castle() {
      this.tone(587.3, 0.1, 'triangle', 0.09);
      setTimeout(() => this.tone(880, 0.14, 'triangle', 0.09), 70);
    }
    home() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => this.tone(f, 0.18, 'triangle', 0.11), i * 70)); }
    win() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => setTimeout(() => this.tone(f, 0.32, 'triangle', 0.13), i * 100)); }
  }
  const sfx = new SoundEngine();

  // --------------------------------------------------------------------------
  // 4. PACHISI BOARD GEOMETRY & 83-STEP PLAYER ROUTES
  // --------------------------------------------------------------------------
  const TILE_SIZE = 1.0;

  function armCoordToWorld(arm, col, row) {
    const localX = col * TILE_SIZE;
    const localZ = (2 + row) * TILE_SIZE;
    const angle = arm * (Math.PI / 2);
    const cos = Math.round(Math.cos(angle));
    const sin = Math.round(Math.sin(angle));
    return { x: localX * cos + localZ * sin, y: 0.16, z: -localX * sin + localZ * cos };
  }

  const OUTER_CIRCUIT = [];
  for (let arm = 0; arm < 4; arm++) {
    OUTER_CIRCUIT.push(armCoordToWorld(arm, 0, 7));
    for (let r = 7; r >= 0; r--) OUTER_CIRCUIT.push(armCoordToWorld(arm, 1, r));
    const nextArm = (arm + 1) % 4;
    for (let r = 0; r <= 7; r++) OUTER_CIRCUIT.push(armCoordToWorld(nextArm, -1, r));
  }

  const ARM_PATHS = [0, 1, 2, 3].map(arm => {
    const path = [];
    for (let r = 0; r <= 6; r++) path.push({ pos: armCoordToWorld(arm, 0, r), circuitIdx: -1 });
    const startCircuit = arm * 17;
    for (let i = 0; i < 68; i++) {
      const cIdx = (startCircuit + i) % 68;
      path.push({ pos: OUTER_CIRCUIT[cIdx], circuitIdx: cIdx });
    }
    for (let r = 6; r >= 0; r--) path.push({ pos: armCoordToWorld(arm, 0, r), circuitIdx: -1 });
    path.push({ pos: { x: 0, y: 0.22, z: 0 }, circuitIdx: -1, isHome: true });
    return path;
  });

  // --------------------------------------------------------------------------
  // 5. APEX PREDATOR-HUNTER MATH & PHYSICS AI
  // --------------------------------------------------------------------------
  class PachisiPredatorAI {
    constructor() {
      this.G_HUNT = 680.0;
      this.MU_YUKAWA = 0.11;
      this.K_COULOMB = 220.0;
    }

    evaluateMove(state, move) {
      const { token, targetStep, isEntry } = move;
      const myTeam = state.getTeam(token.armIndex);
      if (targetStep === 82) return 1400;

      const targetCIdx = state.getCircuitIdx(token.armIndex, targetStep);
      const onCastle = CASTLE_CIRCUIT_SET.has(targetCIdx);

      let killScore = 0, stalkScore = 0, threatPenalty = 0;

      if (targetCIdx >= 0 && !onCastle) {
        const enemies = state.getEnemiesAtCircuit(targetCIdx, myTeam);
        if (enemies.length > 0) {
          enemies.forEach(e => {
            const preyMass = 1.2 + 4.5 * Math.pow(e.step / 74, 1.3);
            killScore += 1600 + e.step * 28 + preyMass * 220;
          });
          killScore += 280;
        }
      }

      if (targetCIdx >= 0) {
        const activeEnemies = state.tokens.filter(
          o => state.getTeam(o.armIndex) !== myTeam && o.step >= 7 && o.step <= 74
        );
        for (const e of activeEnemies) {
          const eCIdx = state.getCircuitIdx(e.armIndex, e.step);
          const eSafe = CASTLE_CIRCUIT_SET.has(eCIdx);
          const distAhead = (eCIdx - targetCIdx + 68) % 68;
          const preyMass = 1.2 + 4.0 * Math.pow(e.step / 74, 1.3);

          if (distAhead >= 1 && distAhead <= 25) {
            const prob = MOVE_PROB[distAhead] || 0;
            const yukawa = (this.G_HUNT * preyMass * Math.exp(-this.MU_YUKAWA * distAhead)) / (distAhead + 0.8);
            stalkScore += yukawa * (eSafe ? 0.55 : 1.15) + (prob * 620 * preyMass * (eSafe ? 0.45 : 1.0));
          }

          if (!onCastle) {
            const distBehind = (targetCIdx - eCIdx + 68) % 68;
            if (distBehind >= 1 && distBehind <= 25 && MOVE_PROB[distBehind]) {
              const vuln = 1 + (targetStep / 82) * 2.0;
              threatPenalty += (this.K_COULOMB * vuln * MOVE_PROB[distBehind] * 6.5) / (distBehind * 0.5 + 1);
            }
          }
        }
      }

      let score = killScore + stalkScore - threatPenalty;
      if (onCastle) score += 165;
      if (isEntry) score += 260;
      if (targetStep >= 75) score += 220 + (targetStep - 74) * 25;
      if (token.armIndex === state.currentArm()) score += 18;
      score += (targetStep - token.step) * 3.5;
      return score;
    }

    chooseBestMove(state, validMoves) {
      let best = validMoves[0], bestScore = -Infinity;
      for (const m of validMoves) {
        const sc = this.evaluateMove(state, m);
        if (sc > bestScore) { bestScore = sc; best = m; }
      }
      return { move: best, score: bestScore };
    }
  }

  // --------------------------------------------------------------------------
  // 6. MAIN 3D RENDERER (LARGE 3D KAUDIYA + LIGHT STUDIO LIGHTING)
  // --------------------------------------------------------------------------
  class PachisiBoard3D {
    constructor(container) {
      this.container = container;
      this.scene = new THREE.Scene();

      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      this.camera = new THREE.PerspectiveCamera(40, w / Math.max(1, h), 0.1, 260);

      const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.75 : 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;
      container.appendChild(this.renderer.domElement);

      this.halfExtent = 10.6;
      this.fitRadius = 28;
      this.lookAtZ = 0.5;
      this.cam = { theta: 0, phi: 0.45, radius: 28, targetTheta: 0, targetPhi: 0.45, targetRadius: 28 };

      this.pointers = new Map();
      this.dragMoved = false;
      this.pinchDist = 0;

      this.boardGroup = new THREE.Group();
      this.tokensGroup = new THREE.Group();
      this.scene.add(this.boardGroup);
      this.scene.add(this.tokensGroup);

      this.tokenMeshes = new Map();
      this.highlightRings = [];
      this.tokenAnims = [];
      this.cowries = [];
      this.cowrieAnim = null;
      this.cowrieReadyPulse = false;

      this.raycaster = new THREE.Raycaster();
      this.ndc = new THREE.Vector2();

      this.setupLights();
      this.createCowries3D();
      this.bindTouchAndMouse();

      if (window.ResizeObserver) new ResizeObserver(() => this.onResize(false)).observe(container);
      window.addEventListener('resize', () => this.onResize(false));

      this.clock = new THREE.Clock();
      this.animate();
    }

    setupLights() {
      this.scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.92));
      const key = new THREE.DirectionalLight(0xfffaf0, 0.95);
      key.position.set(12, 30, 14);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.camera.near = 2; key.shadow.camera.far = 80;
      const d = 16;
      key.shadow.camera.left = -d; key.shadow.camera.right = d;
      key.shadow.camera.top = d; key.shadow.camera.bottom = -d;
      key.shadow.bias = -0.0005;
      this.scene.add(key);

      const fill = new THREE.DirectionalLight(0xe0f2fe, 0.35);
      fill.position.set(-14, 14, -14);
      this.scene.add(fill);
    }

    computeExactFit(halfExtent, phi) {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      const aspect = Math.max(0.35, w / Math.max(1, h));
      const tanV = Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2);
      const tanH = tanV * aspect;
      const isPortrait = aspect < 0.95;
      const padV = isPortrait ? 1.07 : 1.05;
      const padH = isPortrait ? 1.05 : 1.06;
      const distV = halfExtent * ((Math.cos(phi) * padV) / tanV + Math.sin(phi));
      const distH = (halfExtent * padH) / tanH + halfExtent * Math.sin(phi);
      return Math.max(distV, distH);
    }

    getIdealPhi() {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      return h > w ? 0.34 : 0.45;
    }

    fitCamera(phi = null, instant = false) {
      const targetPhi = phi !== null ? phi : this.getIdealPhi();
      const dist = this.computeExactFit(this.halfExtent, targetPhi);
      this.fitRadius = dist;
      this.lookAtZ = this.halfExtent * Math.sin(targetPhi) * 0.1;
      this.cam.targetTheta = 0; this.cam.targetPhi = targetPhi; this.cam.targetRadius = dist;
      if (instant) { this.cam.theta = 0; this.cam.phi = targetPhi; this.cam.radius = dist; }
    }

    createTileTex(bg, isCastle) {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = isCastle ? '#d4a017' : '#cbbba0';
      ctx.lineWidth = 6; ctx.strokeRect(3, 3, 122, 122);
      if (isCastle) {
        ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(14, 14); ctx.lineTo(114, 114); ctx.moveTo(114, 14); ctx.lineTo(14, 114); ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 4;
      return tex;
    }

    buildBoard3D(activeArmsSet) {
      while (this.boardGroup.children.length) this.boardGroup.remove(this.boardGroup.children[0]);
      while (this.tokensGroup.children.length) this.tokensGroup.remove(this.tokensGroup.children[0]);
      this.tokenMeshes.clear(); this.highlightRings = [];

      this.fitCamera(null, true);

      // Subtle shadow-catching floor plane on the light background
      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(48, 48),
        new THREE.ShadowMaterial({ opacity: 0.16 })
      );
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = -0.51;
      shadowPlane.receiveShadow = true;
      this.boardGroup.add(shadowPlane);

      // Solid Rosewood/Obsidian & Gold Cross-Shaped Base
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.44, metalness: 0.2 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xc8961e, roughness: 0.28, metalness: 0.72 });

      const armSpan = 19.6;
      const armW = 3.55;
      const bNS = new THREE.Mesh(new THREE.BoxGeometry(armW, 0.5, armSpan), baseMat);
      bNS.position.y = -0.25; bNS.castShadow = true; bNS.receiveShadow = true;
      const bEW = new THREE.Mesh(new THREE.BoxGeometry(armSpan, 0.5, armW), baseMat);
      bEW.position.y = -0.25; bEW.castShadow = true; bEW.receiveShadow = true;

      const gNS = new THREE.Mesh(new THREE.BoxGeometry(armW + 0.3, 0.34, armSpan + 0.3), goldMat);
      gNS.position.y = -0.34;
      const gEW = new THREE.Mesh(new THREE.BoxGeometry(armSpan + 0.3, 0.34, armW + 0.3), goldMat);
      gEW.position.y = -0.34;
      this.boardGroup.add(bNS, bEW, gNS, gEW);

      // Central Charkoni (4 colored triangles)
      const triPts = [
        [[-1.48, 1.48], [1.48, 1.48], [0, 0]],
        [[1.48, -1.48], [1.48, 1.48], [0, 0]],
        [[-1.48, -1.48], [1.48, -1.48], [0, 0]],
        [[-1.48, -1.48], [-1.48, 1.48], [0, 0]]
      ];
      triPts.forEach((pts, k) => {
        const shape = new THREE.Shape();
        shape.moveTo(pts[0][0], -pts[0][1]);
        shape.lineTo(pts[1][0], -pts[1][1]);
        shape.lineTo(pts[2][0], -pts[2][1]);
        shape.closePath();
        const mesh = new THREE.Mesh(
          new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false }),
          new THREE.MeshStandardMaterial({
            color: activeArmsSet.has(k) ? COLORS[k].three : 0x475569,
            roughness: 0.35, metalness: 0.14
          })
        );
        mesh.rotation.x = -Math.PI / 2; mesh.position.y = 0.02; mesh.receiveShadow = true;
        this.boardGroup.add(mesh);
      });

      // 4 Arms (3x8 tiles each)
      const tileGeo = new THREE.BoxGeometry(0.93, 0.14, 0.93);
      const matIvory = new THREE.MeshStandardMaterial({ map: this.createTileTex('#faf6ee', false), roughness: 0.38 });
      const matCastle = new THREE.MeshStandardMaterial({ map: this.createTileTex('#312344', true), roughness: 0.35, metalness: 0.18 });
      const matHomes = COLORS.map((c, idx) => new THREE.MeshStandardMaterial({
        map: this.createTileTex(activeArmsSet.has(idx) ? c.hex : '#64748b', false), roughness: 0.38
      }));

      for (let arm = 0; arm < 4; arm++) {
        for (let col = -1; col <= 1; col++) {
          for (let row = 0; row < 8; row++) {
            const p = armCoordToWorld(arm, col, row);
            const isCastle = (col === 0 && row === 7) || (col !== 0 && row === 4);
            const mat = isCastle ? matCastle : (col === 0 ? matHomes[arm] : matIvory);
            const tile = new THREE.Mesh(tileGeo, mat);
            tile.position.set(p.x, 0.07, p.z);
            tile.receiveShadow = true;
            this.boardGroup.add(tile);
          }
        }
      }
    }

    // ENLARGED 3D KAUDIYA SHELLS (~1.7x bigger & clearly readable!)
    createCowries3D() {
      this.cowrieGroup = new THREE.Group();
      this.cowrieHalo = new THREE.Mesh(
        new THREE.RingGeometry(1.18, 1.44, 40),
        new THREE.MeshBasicMaterial({ color: 0xd97706, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      this.cowrieHalo.rotation.x = -Math.PI / 2;
      this.cowrieHalo.position.set(0, 0.21, 0);
      this.cowrieGroup.add(this.cowrieHalo);

      this.cowrieHitbox = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 1.6, 1.6, 16),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      this.cowrieHitbox.position.set(0, 0.8, 0);
      this.cowrieHitbox.userData = { isCowrie: true };
      this.cowrieGroup.add(this.cowrieHitbox);

      const shellMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.22, metalness: 0.05 });
      const slitMat  = new THREE.MeshStandardMaterial({ color: 0x3b1708, roughness: 0.85 });

      for (let i = 0; i < 6; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.30, 18, 14), shellMat);
        body.scale.set(0.76, 0.56, 1.40);
        body.castShadow = true;

        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.58), slitMat);
        slit.position.y = 0.15;
        g.add(body, slit);

        const a = (i / 6) * Math.PI * 2;
        g.position.set(Math.cos(a) * 0.82, 0.34, Math.sin(a) * 0.82);
        this.cowrieGroup.add(g);
        this.cowries.push(g);
      }
      this.scene.add(this.cowrieGroup);
    }

    setCowrieReadyVisual(ready, colorHex) {
      this.cowrieReadyPulse = ready;
      this.cowrieHalo.material.color.set(colorHex);
      if (!ready) { this.cowrieHalo.scale.set(1, 1, 1); this.cowrieHalo.material.opacity = 0.45; }
    }

    throwCowries3D(shellsBoolArray, colorHex, onComplete) {
      this.setCowrieReadyVisual(false, colorHex);
      const targets = this.cowries.map((_, i) => {
        const a = (i / 6) * Math.PI * 2 + (rand01() - 0.5) * 0.35;
        const r = 0.72 + rand01() * 0.42;
        return {
          x: Math.cos(a) * r,
          z: Math.sin(a) * r,
          open: shellsBoolArray[i],
          spin: new THREE.Vector3(rand01() * 14 + 6, rand01() * 14 + 6, rand01() * 14 + 6)
        };
      });
      this.cowrieAnim = { elapsed: 0, duration: 0.82, targets, bounced: false, onComplete };
    }

    createTokenMesh(token) {
      const col = COLORS[token.armIndex];
      const group = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: col.pawn, roughness: 0.2, metalness: 0.22 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.78 });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.14, 24), bodyMat);
      base.position.y = 0.07; base.castShadow = true;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.03, 10, 24), goldMat);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.14;
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 0.44, 24), bodyMat);
      cone.position.y = 0.35; cone.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 22, 22), bodyMat);
      head.position.y = 0.68; head.castShadow = true;

      const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.1, 12), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = 0.55; hit.userData = { tokenId: token.id };

      const glow = new THREE.Mesh(
        new THREE.RingGeometry(0.35, 0.5, 28),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
      );
      glow.rotation.x = -Math.PI / 2; glow.position.y = 0.04; glow.visible = false;

      group.add(base, rim, cone, head, hit, glow);
      group.userData = { tokenId: token.id, glowRing: glow, baseY: 0.16 };
      this.tokensGroup.add(group);
      this.tokenMeshes.set(token.id, group);
      return group;
    }

    setMovableHighlights(validIds) {
      const set = new Set(validIds);
      this.highlightRings = [];
      for (const [id, grp] of this.tokenMeshes.entries()) {
        const active = set.has(id);
        grp.userData.glowRing.visible = active;
        if (!active && !this.tokenAnims.some(a => a.mesh === grp)) grp.position.y = grp.userData.baseY;
        if (active) this.highlightRings.push(grp);
      }
    }

    animateTokenPath(tokenId, waypoints, onDone) {
      const mesh = this.tokenMeshes.get(tokenId);
      if (!mesh || waypoints.length === 0) { if (onDone) onDone(); return; }
      this.tokenAnims.push({
        mesh, waypoints, segIndex: 0, segProgress: 0,
        segDuration: waypoints.length > 6 ? 0.075 : 0.12,
        startPos: mesh.position.clone(), onDone
      });
    }

    bindTouchAndMouse() {
      const el = this.renderer.domElement;
      el.addEventListener('pointerdown', (e) => {
        el.setPointerCapture(e.pointerId);
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.pointers.size === 1) this.dragMoved = false;
        else if (this.pointers.size === 2) {
          const pts = [...this.pointers.values()];
          this.pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          this.dragMoved = true;
        }
      });
      el.addEventListener('pointermove', (e) => {
        if (!this.pointers.has(e.pointerId)) return;
        const prev = this.pointers.get(e.pointerId);
        const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.pointers.size === 1) {
          if (Math.hypot(dx, dy) > 4) this.dragMoved = true;
          this.cam.targetTheta -= dx * 0.0065;
          this.cam.targetPhi = Math.max(0.08, Math.min(1.18, this.cam.targetPhi - dy * 0.0065));
        } else if (this.pointers.size === 2) {
          const pts = [...this.pointers.values()];
          const newDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          this.cam.targetRadius = Math.max(11, Math.min(54, this.cam.targetRadius + (this.pinchDist - newDist) * 0.06));
          this.pinchDist = newDist;
        }
      });
      const endPointer = (e) => {
        const wasTap = this.pointers.size === 1 && !this.dragMoved;
        this.pointers.delete(e.pointerId);
        if (wasTap && this.onSceneTap) this.handleRaycast(e);
      };
      el.addEventListener('pointerup', endPointer);
      el.addEventListener('pointercancel', endPointer);
      el.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.cam.targetRadius = Math.max(11, Math.min(54, this.cam.targetRadius + e.deltaY * 0.015));
      }, { passive: false });
    }

    handleRaycast(e) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.ndc, this.camera);

      const cowrieHits = this.raycaster.intersectObjects([this.cowrieHitbox], false);
      const tokenHits = this.raycaster.intersectObjects(this.tokensGroup.children, true);
      let tokenId = null;
      for (const h of tokenHits) {
        let obj = h.object;
        while (obj && obj.userData.tokenId === undefined) obj = obj.parent;
        if (obj && obj.userData.tokenId !== undefined) { tokenId = obj.userData.tokenId; break; }
      }
      this.onSceneTap({ hitCowrie: cowrieHits.length > 0, tokenId });
    }

    resetCamera() { this.fitCamera(this.getIdealPhi(), false); }
    topDownCamera() { this.fitCamera(0.08, false); }

    onResize(instant = false) {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / Math.max(1, h);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.fitCamera(this.getIdealPhi(), instant);
    }

    animate() {
      requestAnimationFrame(() => this.animate());
      const dt = Math.min(this.clock.getDelta(), 0.05);
      const t = this.clock.elapsedTime;

      this.cam.theta += (this.cam.targetTheta - this.cam.theta) * 0.12;
      this.cam.phi += (this.cam.targetPhi - this.cam.phi) * 0.12;
      this.cam.radius += (this.cam.targetRadius - this.cam.radius) * 0.12;
      const sinP = Math.sin(this.cam.phi);
      this.camera.position.set(
        this.cam.radius * sinP * Math.sin(this.cam.theta),
        this.cam.radius * Math.cos(this.cam.phi),
        this.lookAtZ + this.cam.radius * sinP * Math.cos(this.cam.theta)
      );
      this.camera.lookAt(0, 0.15, this.lookAtZ);

      if (this.cowrieReadyPulse && !this.cowrieAnim) {
        const s = 1 + Math.sin(t * 5.5) * 0.10;
        this.cowrieHalo.scale.set(s, s, 1);
      }

      for (const grp of this.highlightRings) {
        const s = 1 + Math.sin(t * 7.5) * 0.14;
        grp.userData.glowRing.scale.set(s, s, 1);
        if (!this.tokenAnims.some(a => a.mesh === grp)) {
          grp.position.y = grp.userData.baseY + Math.abs(Math.sin(t * 5.2)) * 0.22;
        }
      }

      if (this.cowrieAnim) {
        const a = this.cowrieAnim;
        a.elapsed += dt;
        const u = Math.min(1, a.elapsed / a.duration);
        let y = 0.34;
        if (u < 0.62) {
          const p = u / 0.62;
          y = 0.34 + 4 * 3.1 * p * (1 - p);
        } else {
          if (!a.bounced) { a.bounced = true; sfx.shellClatter(1.0); setTimeout(() => sfx.shellClatter(0.5), 90); }
          const p = (u - 0.62) / 0.38;
          y = 0.34 + 4 * 0.72 * p * (1 - p);
        }
        this.cowries.forEach((mesh, i) => {
          const trg = a.targets[i];
          mesh.position.set(trg.x * Math.min(1, u * 1.4), y, trg.z * Math.min(1, u * 1.4));
          if (u < 0.78) {
            mesh.rotation.x += trg.spin.x * dt;
            mesh.rotation.y += trg.spin.y * dt;
          } else {
            mesh.rotation.x = trg.open ? 0 : Math.PI;
            mesh.rotation.z = 0;
          }
        });
        if (u >= 1) {
          const cb = a.onComplete; this.cowrieAnim = null;
          if (cb) cb();
        }
      }

      for (let i = this.tokenAnims.length - 1; i >= 0; i--) {
        const a = this.tokenAnims[i];
        a.segProgress += dt / a.segDuration;
        const target = a.waypoints[a.segIndex];
        const p = Math.min(1, a.segProgress);
        a.mesh.position.x = a.startPos.x + (target.x - a.startPos.x) * p;
        a.mesh.position.z = a.startPos.z + (target.z - a.startPos.z) * p;
        a.mesh.position.y = a.startPos.y + (target.y - a.startPos.y) * p + Math.sin(p * Math.PI) * 0.72;
        if (p >= 1) {
          sfx.hop(a.segIndex % 6);
          a.mesh.position.set(target.x, target.y, target.z);
          a.startPos.copy(a.mesh.position);
          a.segIndex++; a.segProgress = 0;
          if (a.segIndex >= a.waypoints.length) {
            const cb = a.onDone; this.tokenAnims.splice(i, 1);
            if (cb) cb();
          }
        }
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  // --------------------------------------------------------------------------
  // 7. PACHISI GAME CONTROLLER + LIVE DIGITAL KAUDIYA UPDATER
  // --------------------------------------------------------------------------
  class PachisiGame {
    constructor() {
      this.board3D = new PachisiBoard3D(document.getElementById('board-viewport'));
      this.ai = new PachisiPredatorAI();

      this.setup = { mode: 'computer', cpuCount: 3, pvpPlayers: 2, slotAssignments: [] };
      this.state = null;
      this.phase = 'IDLE';
      this.currentRoll = null;
      this.aiTimer = null;

      this.board3D.onSceneTap = (hit) => this.handleSceneTap(hit);
      this.bindUI();
      this.rebuildPvpSlots(0);
      this.syncSetupUI();
      this.board3D.buildBoard3D(new Set([0, 1, 2, 3]));
    }

    updateDigitalKaudiyaPanel(res, aiScore = null) {
      // 1. Update 6 digital shell icons
      const container = document.getElementById('digital-shells');
      container.innerHTML = res.shells.map((isOpen, idx) =>
        `<div class="d-shell ${isOpen ? 'open' : 'closed'}"><span>${idx + 1}</span></div>`
      ).join('');

      // 2. Update live calculation rows
      const isGrace = GRACE_SET.has(res.value);
      const comb = BINOMIAL_C[res.open];
      const probPct = ((comb / 64) * 100).toFixed(2);

      document.getElementById('calc-open').textContent = `${res.open} / 6`;
      document.getElementById('calc-move').textContent = `${res.value} spaces${isGrace ? ' ★' : ''}`;
      document.getElementById('calc-grace').textContent = isGrace ? 'YES (+1 Throw)' : 'No';
      document.getElementById('calc-prob').textContent = `${comb}/64 (${probPct}%)`;
      document.getElementById('calc-ai').textContent = aiScore !== null ? aiScore.toFixed(1) : '—';

      // 3. Human-readable step-by-step explanation
      let explain = `<strong>${res.open}</strong> of 6 shells landed mouth-up → Move <strong>${res.value}</strong>.`;
      if (res.open === 0) explain += ' (All 6 closed = <strong>Pachisi 25!</strong>)';
      if (res.open === 1) explain += ' (1 open = <strong>10 Grace!</strong>)';
      if (isGrace) explain += ' You may enter a new pawn or move an active pawn, then throw again.';
      document.getElementById('calc-explain').innerHTML = explain;

      // 4. Highlight matching row in the reference table
      document.querySelectorAll('#kaudiya-tbody tr').forEach(tr => {
        tr.classList.toggle('active-row', Number(tr.dataset.k) === res.open);
      });
    }

    rebuildPvpSlots(aiFillCount = 0) {
      const pCount = this.setup.pvpPlayers;
      const humanArms = pCount === 2 ? [0, 2] : (pCount === 3 ? [0, 1, 2] : [0, 1, 2, 3]);
      const emptyArms = [0, 1, 2, 3].filter(a => !humanArms.includes(a));
      const slots = [0, 1, 2, 3].map(() => ({ type: 'blank' }));
      humanArms.forEach((a, idx) => { slots[a] = { type: 'human', playerIndex: idx }; });
      for (let i = 0; i < Math.min(aiFillCount, emptyArms.length); i++) slots[emptyArms[i]] = { type: 'ai' };
      this.setup.slotAssignments = slots;
    }

    syncSetupUI() {
      const isCpu = this.setup.mode === 'computer';
      document.getElementById('mode-cpu').classList.toggle('active', isCpu);
      document.getElementById('mode-pvp').classList.toggle('active', !isCpu);
      document.getElementById('cpu-config').classList.toggle('hidden', !isCpu);
      document.getElementById('pvp-config').classList.toggle('hidden', isCpu);

      document.querySelectorAll('#cpu-config .opt-btn').forEach(b =>
        b.classList.toggle('active', Number(b.dataset.cpu) === this.setup.cpuCount));
      document.querySelectorAll('#player-count-buttons .num-btn').forEach(b =>
        b.classList.toggle('active', Number(b.dataset.players) === this.setup.pvpPlayers));

      const maxEmpty = 4 - this.setup.pvpPlayers;
      document.getElementById('ai-fill-box').classList.toggle('hidden', maxEmpty === 0);

      const curAi = this.setup.slotAssignments.filter(s => s.type === 'ai').length;
      if (maxEmpty > 0) {
        const wrap = document.getElementById('ai-fill-buttons');
        wrap.innerHTML = '';
        for (let n = 0; n <= maxEmpty; n++) {
          const btn = document.createElement('button');
          btn.className = `fill-opt-btn${curAi === n ? ' active' : ''}`;
          btn.textContent = n === 0 ? 'Leave Blank' : `+${n} Computer${n > 1 ? 's' : ''}`;
          btn.addEventListener('click', () => { this.rebuildPvpSlots(n); this.syncSetupUI(); });
          wrap.appendChild(btn);
        }
      }

      const grid = document.getElementById('color-slots-grid');
      grid.innerHTML = '';
      let aiSeq = 1;
      this.setup.slotAssignments.forEach((slot, armIdx) => {
        const col = COLORS[armIdx];
        const chip = document.createElement('button');
        chip.className = `color-chip${slot.type === 'blank' ? ' is-blank' : ''}${slot.type === 'ai' ? ' is-ai' : ''}`;
        chip.style.borderColor = slot.type === 'blank' ? '#94a3b8' : col.hex;
        const label = slot.type === 'human' ? `P${slot.playerIndex + 1}` : (slot.type === 'ai' ? `🤖 AI ${aiSeq++}` : 'Blank');
        chip.innerHTML = `<div class="chip-head"><span class="mini-swatch" style="background:${slot.type === 'blank' ? '#94a3b8' : col.hex}"></span><span>${col.name}</span></div><span class="chip-owner">${label}</span>`;
        chip.addEventListener('click', () => {
          if (slot.type === 'blank') slot.type = 'ai';
          else if (slot.type === 'ai') slot.type = 'blank';
          this.syncSetupUI();
        });
        grid.appendChild(chip);
      });
    }

    bindUI() {
      document.getElementById('mode-cpu').addEventListener('click', () => { this.setup.mode = 'computer'; this.syncSetupUI(); });
      document.getElementById('mode-pvp').addEventListener('click', () => { this.setup.mode = 'player'; this.rebuildPvpSlots(0); this.syncSetupUI(); });
      document.querySelectorAll('#cpu-config .opt-btn').forEach(b => b.addEventListener('click', () => { this.setup.cpuCount = Number(b.dataset.cpu); this.syncSetupUI(); }));
      document.querySelectorAll('#player-count-buttons .num-btn').forEach(b => b.addEventListener('click', () => { this.setup.pvpPlayers = Number(b.dataset.players); this.rebuildPvpSlots(0); this.syncSetupUI(); }));

      document.getElementById('btn-start-match').addEventListener('click', () => this.startMatch());
      document.getElementById('btn-rematch').addEventListener('click', () => this.startMatch());
      document.getElementById('btn-back-setup').addEventListener('click', () => this.openSetup());
      document.getElementById('btn-new-game').addEventListener('click', () => this.openSetup());
      document.getElementById('fab-cowrie').addEventListener('click', () => this.requestThrow());
      document.getElementById('btn-cam-reset').addEventListener('click', () => this.board3D.resetCamera());
      document.getElementById('btn-cam-top').addEventListener('click', () => this.board3D.topDownCamera());
      document.getElementById('btn-sound').addEventListener('click', (e) => { sfx.enabled = !sfx.enabled; e.target.textContent = sfx.enabled ? '🔊' : '🔇'; });

      const panel = document.getElementById('kaudiya-panel');
      document.getElementById('btn-toggle-guide').addEventListener('click', () => panel.classList.toggle('open-drawer'));
      document.getElementById('btn-close-guide').addEventListener('click', () => panel.classList.remove('open-drawer'));

      window.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && this.phase === 'WAIT_ROLL' && !this.state.players[this.state.currentArm()].isAI) {
          e.preventDefault(); this.requestThrow();
        }
      });
    }

    openSetup() {
      clearTimeout(this.aiTimer); this.phase = 'IDLE';
      document.getElementById('winner-overlay').classList.add('hidden');
      document.getElementById('top-bar').classList.add('hidden');
      document.getElementById('kaudiya-panel').classList.add('hidden');
      document.getElementById('fab-cowrie').classList.add('hidden');
      document.getElementById('setup-overlay').classList.remove('hidden');
      requestAnimationFrame(() => this.board3D.onResize(true));
    }

    startMatch() {
      clearTimeout(this.aiTimer);
      let activeArms = [], players = {};

      if (this.setup.mode === 'computer') {
        activeArms = this.setup.cpuCount === 1 ? [0, 2] : (this.setup.cpuCount === 2 ? [0, 1, 2] : [0, 1, 2, 3]);
        players[0] = { arm: 0, name: 'You', isAI: false, captures: 0 };
        activeArms.slice(1).forEach((a, i) => { players[a] = { arm: a, name: `AI ${i + 1}`, isAI: true, captures: 0 }; });
      } else {
        let aiN = 1;
        this.setup.slotAssignments.forEach((s, a) => {
          if (s.type === 'human') { activeArms.push(a); players[a] = { arm: a, name: `P${s.playerIndex + 1}`, isAI: false, captures: 0 }; }
          else if (s.type === 'ai') { activeArms.push(a); players[a] = { arm: a, name: `AI ${aiN++}`, isAI: true, captures: 0 }; }
        });
      }

      const isTeamMode = activeArms.length === 4;
      const tokens = [];
      let id = 0;
      activeArms.forEach(arm => {
        for (let slot = 0; slot < 4; slot++) tokens.push({ id: id++, armIndex: arm, slot, step: -1 });
      });

      this.state = {
        activeArms, turnCursor: 0, players, tokens, isTeamMode,
        currentArm: () => activeArms[this.state.turnCursor],
        getTeam: (arm) => isTeamMode ? COLORS[arm].team : arm,
        getCircuitIdx: (arm, step) => (step < 0 || step >= 82) ? -1 : ARM_PATHS[arm][step].circuitIdx,
        getEnemiesAtCircuit: (cIdx, myTeam) => cIdx < 0 ? [] : tokens.filter(t => t.step >= 0 && t.step < 82 && this.state.getTeam(t.armIndex) !== myTeam && this.state.getCircuitIdx(t.armIndex, t.step) === cIdx)
      };

      document.getElementById('setup-overlay').classList.add('hidden');
      document.getElementById('winner-overlay').classList.add('hidden');
      document.getElementById('top-bar').classList.remove('hidden');
      document.getElementById('kaudiya-panel').classList.remove('hidden');
      document.getElementById('fab-cowrie').classList.remove('hidden');

      this.board3D.buildBoard3D(new Set(activeArms));
      tokens.forEach(t => this.board3D.createTokenMesh(t));
      this.repositionAllTokens();
      requestAnimationFrame(() => this.board3D.onResize(true));
      this.beginTurn();
    }

    getCharkoniPos(arm, slot) {
      const bases = [{ x: 0, z: 1.18 }, { x: 1.18, z: 0 }, { x: 0, z: -1.18 }, { x: -1.18, z: 0 }][arm];
      const off = (slot - 1.5) * 0.34;
      return arm % 2 === 0 ? { x: bases.x + off, y: 0.18, z: bases.z } : { x: bases.x, y: 0.18, z: bases.z + off };
    }

    repositionAllTokens() {
      const groups = new Map();
      this.state.tokens.forEach(t => {
        if (t.step === -1 || t.step === 82) {
          const p = this.getCharkoniPos(t.armIndex, t.slot);
          const m = this.board3D.tokenMeshes.get(t.id);
          m.position.set(p.x, p.y, p.z);
          m.scale.setScalar(t.step === 82 ? 0.65 : 0.88);
          m.userData.baseY = p.y;
        } else {
          const pos = ARM_PATHS[t.armIndex][t.step].pos;
          const key = `${pos.x.toFixed(1)},${pos.z.toFixed(1)}`;
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push({ tok: t, pos });
        }
      });
      groups.forEach(list => {
        list.forEach((item, idx) => {
          const m = this.board3D.tokenMeshes.get(item.tok.id);
          const n = list.length;
          if (n === 1) { m.position.set(item.pos.x, item.pos.y, item.pos.z); m.scale.setScalar(1); }
          else {
            const a = (idx * 2 * Math.PI) / n;
            m.position.set(item.pos.x + Math.cos(a) * 0.24, item.pos.y, item.pos.z + Math.sin(a) * 0.24);
            m.scale.setScalar(0.76);
          }
          m.userData.baseY = item.pos.y;
        });
      });
    }

    getValidMoves(arm, rollVal) {
      const myTeam = this.state.getTeam(arm);
      const friendly = this.state.tokens.filter(t => this.state.getTeam(t.armIndex) === myTeam && t.step < 82);
      const moves = [];
      friendly.forEach(t => {
        if (t.step === -1) {
          if (GRACE_SET.has(rollVal)) moves.push({ token: t, targetStep: rollVal - 1, isEntry: true });
        } else if (t.step + rollVal <= 82) {
          moves.push({ token: t, targetStep: t.step + rollVal, isEntry: false });
        }
      });
      return moves;
    }

    setFabState(ready, colorHex, text = '—') {
      const fab = document.getElementById('fab-cowrie');
      fab.disabled = !ready;
      fab.classList.toggle('ready', ready);
      fab.style.setProperty('--fab-color', colorHex);
      fab.style.setProperty('--fab-glow', colorHex + '77');
      document.getElementById('fab-val').textContent = text;
    }

    beginTurn() {
      this.board3D.setMovableHighlights([]);
      const arm = this.state.currentArm();
      const player = this.state.players[arm];
      const col = COLORS[arm];
      this.phase = 'WAIT_ROLL';
      this.updateTopBar();
      this.setFabState(!player.isAI, col.hex, '—');
      this.board3D.setCowrieReadyVisual(!player.isAI, col.hex);
      if (player.isAI) this.aiTimer = setTimeout(() => this.requestThrow(), 450);
    }

    requestThrow() {
      if (this.phase !== 'WAIT_ROLL') return;
      const arm = this.state.currentArm();
      const col = COLORS[arm];
      this.phase = 'ROLLING';
      this.setFabState(false, col.hex, '•');
      const res = rollFairCowries();
      this.currentRoll = res;
      this.board3D.throwCowries3D(res.shells, col.hex, () => this.onCowriesLanded(res));
    }

    onCowriesLanded(res) {
      const arm = this.state.currentArm();
      const player = this.state.players[arm];
      const isGrace = GRACE_SET.has(res.value);
      this.setFabState(false, COLORS[arm].hex, String(res.value) + (isGrace ? '★' : ''));
      this.updateDigitalKaudiyaPanel(res, null);

      const valid = this.getValidMoves(arm, res.value);
      if (valid.length === 0) {
        this.aiTimer = setTimeout(() => isGrace ? this.beginTurn() : this.advanceTurn(), 650);
        return;
      }

      this.phase = 'WAIT_MOVE';
      if (player.isAI) {
        const { move, score } = this.ai.chooseBestMove(this.state, valid);
        this.updateDigitalKaudiyaPanel(res, score);
        this.aiTimer = setTimeout(() => this.executeMove(move), 380);
        return;
      }

      this.board3D.setMovableHighlights(valid.map(m => m.token.id));
      if (valid.length === 1) this.aiTimer = setTimeout(() => this.executeMove(valid[0]), 260);
    }

    handleSceneTap(hit) {
      if (!this.state) return;
      const arm = this.state.currentArm();
      if (this.state.players[arm].isAI) return;
      if (this.phase === 'WAIT_ROLL' && hit.hitCowrie) { this.requestThrow(); return; }
      if (this.phase === 'WAIT_MOVE' && hit.tokenId !== null) {
        const valid = this.getValidMoves(arm, this.currentRoll.value);
        const found = valid.find(m => m.token.id === hit.tokenId);
        if (found) this.executeMove(found);
      }
    }

    executeMove(move) {
      if (this.phase !== 'WAIT_MOVE') return;
      this.phase = 'ANIMATING';
      this.board3D.setMovableHighlights([]);

      const { token, targetStep } = move;
      const waypoints = [];
      const startS = token.step === -1 ? 0 : token.step + 1;
      for (let s = startS; s <= targetStep; s++) waypoints.push(ARM_PATHS[token.armIndex][s].pos);

      const mesh = this.board3D.tokenMeshes.get(token.id);
      if (mesh) mesh.scale.setScalar(1);

      this.board3D.animateTokenPath(token.id, waypoints, () => {
        token.step = targetStep;
        let captured = false;
        const cIdx = this.state.getCircuitIdx(token.armIndex, targetStep);
        const myTeam = this.state.getTeam(token.armIndex);

        if (cIdx >= 0 && !CASTLE_CIRCUIT_SET.has(cIdx)) {
          const victims = this.state.getEnemiesAtCircuit(cIdx, myTeam);
          if (victims.length > 0) {
            captured = true;
            this.state.players[this.state.currentArm()].captures += victims.length;
            victims.forEach(v => { v.step = -1; });
            sfx.capture();
          }
        } else if (CASTLE_CIRCUIT_SET.has(cIdx)) {
          sfx.castle();
        }
        if (targetStep === 82) sfx.home();

        this.repositionAllTokens();
        this.updateTopBar();

        const teamTokens = this.state.tokens.filter(t => this.state.getTeam(t.armIndex) === myTeam);
        if (teamTokens.every(t => t.step === 82)) {
          this.triggerVictory(myTeam);
          return;
        }

        if (GRACE_SET.has(this.currentRoll.value) || captured) {
          this.aiTimer = setTimeout(() => this.beginTurn(), 450);
        } else {
          this.advanceTurn();
        }
      });
    }

    advanceTurn() {
      this.state.turnCursor = (this.state.turnCursor + 1) % this.state.activeArms.length;
      this.beginTurn();
    }

    triggerVictory(winningTeam) {
      this.phase = 'GAME_OVER';
      sfx.win();
      const title = this.state.isTeamMode
        ? (winningTeam === 0 ? 'Team A Wins!' : 'Team B Wins!')
        : `${this.state.players[winningTeam].name} Wins!`;
      document.getElementById('winner-title').textContent = title;
      document.getElementById('winner-sub').textContent = 'All pawns safely returned to the Charkoni.';
      document.getElementById('winner-stats').innerHTML = this.state.activeArms.map(a => {
        const p = this.state.players[a];
        const home = this.state.tokens.filter(t => t.armIndex === a && t.step === 82).length;
        return `<div style="display:flex;justify-content:space-between;"><span>${p.name} (${COLORS[a].name})</span><strong>${home}/4 Home • ${p.captures} Cuts</strong></div>`;
      }).join('');
      document.getElementById('winner-overlay').classList.remove('hidden');
    }

    updateTopBar() {
      const arm = this.state.currentArm();
      const p = this.state.players[arm];
      const col = COLORS[arm];
      const dot = document.getElementById('turn-color-dot');
      dot.style.background = col.hex; dot.style.color = col.hex;
      document.getElementById('turn-name').textContent = `${p.name} • ${col.name}`;

      const sb = document.getElementById('scoreboard');
      sb.innerHTML = '';
      if (this.state.isTeamMode) {
        [0, 1].forEach(tm => {
          const home = this.state.tokens.filter(t => COLORS[t.armIndex].team === tm && t.step === 82).length;
          const chip = document.createElement('div');
          chip.className = `score-chip${COLORS[arm].team === tm ? ' active' : ''}`;
          const c1 = tm === 0 ? COLORS[0].hex : COLORS[1].hex;
          const c2 = tm === 0 ? COLORS[2].hex : COLORS[3].hex;
          chip.innerHTML = `<div class="mini-swatches"><span class="mini-swatch" style="background:${c1}"></span><span class="mini-swatch" style="background:${c2}"></span></div><span>Team ${tm === 0 ? 'A' : 'B'}</span><span class="score-count">${home}/8</span>`;
          sb.appendChild(chip);
        });
      } else {
        this.state.activeArms.forEach(a => {
          const home = this.state.tokens.filter(t => t.armIndex === a && t.step === 82).length;
          const chip = document.createElement('div');
          chip.className = `score-chip${a === arm ? ' active' : ''}`;
          chip.innerHTML = `<span class="mini-swatch" style="background:${COLORS[a].hex}"></span><span>${this.state.players[a].name}</span><span class="score-count">${home}/4</span>`;
          sb.appendChild(chip);
        });
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => { window.pachisiApp = new PachisiGame(); });
})();