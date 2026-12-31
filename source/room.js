import * as T from "three";
export function mount(host, select) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true }),
    c = r.domElement;
  r.setPixelRatio(Math.min(1.7, devicePixelRatio));
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFSoftShadowMap;
  let scene = new T.Scene(),
    camera = new T.OrthographicCamera(-7, 7, 7, -7, 0.1, 80),
    sun = new T.DirectionalLight(0xffe6c1, 2.25);
  sun.position.set(6, 10, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -9,
    right: 9,
    top: 9,
    bottom: -9,
    near: 0.1,
    far: 30,
  });
  sun.shadow.normalBias = 0.02;
  scene.add(sun, new T.HemisphereLight(0xfff1de, 0xd39872, 1.45));
  const box = new T.BoxGeometry(),
    cyl = new T.CylinderGeometry(0.5, 0.5, 1, 24),
    ball = new T.SphereGeometry(0.5, 8, 6),
    materials = new Map(),
    oak = 0xba7850,
    leather = 0x9b4726,
    iron = 0x302523,
    gold = 0xd39b57,
    cream = 0xffebce;
  function part(parent, col, x, y, z, w, h, d, geo = box) {
    if (!materials.has(col))
      materials.set(
        col,
        new T.MeshStandardMaterial({
          color: col,
          roughness: 0.7,
          metalness: col === gold ? 0.4 : 0,
          emissive: col === 0xffb44e ? 0xff8222 : 0,
        }),
      );
    let m = new T.Mesh(geo, materials.get(col));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const room = (...args) => part(scene, ...args);
  room(iron, 0, -0.19, 0, 10.4, 0.28, 9.5);
  for (let j = 0; j < 26; j++)
    room(
      [0xab7754, 0xb8815d, 0xc58b61, 0xaf7953][j % 4],
      0,
      -0.055,
      j * 0.36 - 4.5,
      10.22,
      0.11,
      0.352,
    );
  room(0x513627, 0, 1.55, -4.58, 10.25, 3.1, 0.18);
  for (let j = 0; j < 43; j++)
    room(0x78503a, j * 0.24 - 5, 1.53, -4.44, 0.125, 3.04, 0.1);
  room(iron, 0, 1.94, -4.31, 5.6, 1.75, 0.14);
  for (let i = 0; i < 8; i++) {
    let p = [
        [-2.5, -0.4],
        [-1.9, -0.08],
        [-1.48, -0.22],
        [-0.44, 0.52],
        [0.35, -0.12],
        [1, 0.24],
        [1.45, -0.08],
        [1.85, 0.08],
        [2.5, -0.4],
      ],
      [x, y] = p[i],
      [a, b] = p[i + 1];
    room(
      0xffb44e,
      (x + a) / 2,
      1.95 + (y + b) / 2,
      -4.2,
      Math.hypot(a - x, b - y),
      0.032,
      0.04,
    ).rotation.z = Math.atan2(b - y, a - x);
  }
  for (let j = 0; j < 5; j++) {
    let z = -3.6 + j * 1.83;
    room(0x7d9692, -5.08, 1.55, z, 0.09, 3, 1.82);
    room(iron, -5, 1.55, z - 0.9, 0.14, 3.1, 0.1);
    room(iron, -5, 1.87, z, 0.12, 0.08, 1.84);
  }
  for (let x of [-4, 4]) {
    room(iron, x, 0.37, -3.78, 0.74, 0.74, 0.74, cyl);
    for (let j = 0; j < 16; j++) {
      let a = j * 2.4;
      let l = room(
        j % 2 ? 0x39553c : 0x688454,
        x + Math.cos(a) * 0.32,
        1.17 + j * 0.04,
        -3.78 + Math.sin(a) * 0.32,
        0.23,
        1.35,
        0.17,
        ball,
      );
      l.rotation.set(Math.sin(a) * 0.68, a, -Math.cos(a) * 0.63);
    }
  }
  const layouts = [
      [-2.45, -2.62, 2],
      [-2.45, 0, 4],
      [0.88, -2.56, 4],
      [2.38, 0.22, 6],
      [-2.45, 2.77, 2],
      [1, 2.98, 8],
    ],
    targets = [],
    labels = [],
    rings = [],
    sets = [];
  layouts.forEach(([x, z, n], i) => {
    const table = new T.Group();
    scene.add(table);
    table.position.set(x, 0, z);
    sets.push(table);
    const p = (...ar) => part(table, ...ar),
      rad = n === 2 ? 0.57 : n === 4 ? 0.76 : n === 6 ? 0.9 : 1.04;
    p(iron, 0, 0.4, 0, 0.24, 0.8, 0.24, cyl);
    p(iron, 0, 0.05, 0, 0.7, 0.08, 0.7, cyl);
    p(oak, 0, 0.8, 0, rad * 2, 0.1, rad * 2, cyl);
    const ring = p(
      0xffb44e,
      0,
      0.79,
      0,
      rad * 2 + 0.09,
      0.07,
      rad * 2 + 0.09,
      cyl,
    );
    rings.push(ring);
    for (let j = 0; j < n; j++) {
      let a = (Math.PI * 2 * j) / n + (n === 2 ? Math.PI / 2 : Math.PI / 4),
        chair = new T.Group();
      chair.rotation.y = a;
      table.add(chair);
      let at = rad + 0.25;
      part(chair, leather, 0, 0.42, at, 0.5, 0.13, 0.51);
      part(chair, leather, 0, 0.71, at + 0.24, 0.51, 0.56, 0.11);
      for (let u of [-0.19, 0.19])
        for (let v of [-0.17, 0.17])
          part(chair, iron, u, 0.22, at + v, 0.042, 0.44, 0.042);
      part(chair, cream, 0, 0.87, rad - 0.21, 0.3, 0.04, 0.3, cyl);
      part(chair, 0x56362c, 0, 0.9, rad - 0.21, 0.1, 0.02, 0.21);
    }
    p(gold, 0, 0.98, 0, 0.13, 0.25, 0.13, cyl);
    p(0xffb44e, 0, 1.14, 0, 0.095, 0.15, 0.095, ball);
    let cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    let ctx = cv.getContext("2d");
    ctx.fillStyle = "#ffe2ad";
    ctx.beginPath();
    ctx.arc(64, 64, 59, 0, 7);
    ctx.fill();
    ctx.font = "bold 76px Georgia";
    ctx.fillStyle = "#281710";
    ctx.textAlign = "center";
    ctx.fillText(String(i + 1), 64, 90);
    let tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    let sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false }));
    sp.position.y = 1.46;
    sp.scale.setScalar(0.79);
    table.add(sp);
    labels.push(sp);
    table.traverse((o) => {
      if (o.isMesh || o.isSprite) {
        o.userData.i = i;
        targets.push(o);
      }
    });
  });
  let a = 0.31,
    p = 0.9,
    zoom = 1,
    raf = 0,
    anim = 0,
    seen = true;
  function draw() {
    raf = 0;
    if (!seen) return;
    let w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    if (
      c.width !== Math.floor(w * r.getPixelRatio()) ||
      c.height !== Math.floor(h * r.getPixelRatio())
    )
      r.setSize(w, h, false);
    let k = Math.max((7.5 * h) / w, 6.6) / zoom;
    Object.assign(camera, {
      left: (-k * w) / h,
      right: (k * w) / h,
      top: k,
      bottom: -k,
    });
    camera.updateProjectionMatrix();
    camera.position.set(
      20 * Math.sin(a) * Math.cos(p),
      1 + 20 * Math.sin(p),
      20 * Math.cos(a) * Math.cos(p),
    );
    camera.lookAt(0, 1, 0);
    r.render(scene, camera);
  }
  function paint() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function view(i) {
    cancelAnimationFrame(anim);
    let old = [a, p, zoom],
      dest = [
        [0.31, 0.9, 1],
        [0, 1.56, 1.14],
        [-0.22, 0.54, 1.22],
      ][i],
      t0 = performance.now();
    function step(t) {
      let x = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 1
        : Math.min(1, (t - t0) / 540);
      [a, p, zoom] = dest.map((v, j) => v + (old[j] - v) * (1 - x) ** 3);
      paint();
      if (x < 1) anim = requestAnimationFrame(step);
    }
    anim = requestAnimationFrame(step);
  }
  let down,
    ray = new T.Raycaster();
  c.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    cancelAnimationFrame(anim);
    down = [e.clientX, e.clientY, a, p];
    c.setPointerCapture(e.pointerId);
  };
  c.onpointermove = (e) => {
    if (!down || !e.isPrimary) return;
    a = Math.min(
      1.45,
      Math.max(-1.25, down[2] + (e.clientX - down[0]) * 0.009),
    );
    p = Math.min(1.56, Math.max(0.25, down[3] + (e.clientY - down[1]) * 0.008));
    paint();
  };
  c.onpointercancel = () => (down = null);
  c.onpointerup = (e) => {
    if (!down || !e.isPrimary) return;
    let t = down;
    down = null;
    if (Math.hypot(e.clientX - t[0], e.clientY - t[1]) > 9) return;
    let rect = c.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      ),
      camera,
    );
    let hit = ray.intersectObjects(targets, false)[0];
    if (hit) select(hit.object.userData.i);
  };
  host.append(c);
  c.setAttribute("aria-label", "Демонстрационная 3D-схема столиков");
  let resize = new ResizeObserver(paint);
  resize.observe(host);
  let io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) paint();
  });
  io.observe(host);
  return {
    view,
    update(i, n) {
      rings.forEach((m, j) => {
        m.visible = i === j;
        labels[j].material.opacity = layouts[j][2] < n ? 0.24 : 1;
        labels[j].material.color.setHex(i === j ? 0xffa143 : 0xffffff);
      });
      paint();
    },
    dispose() {
      resize.disconnect();
      io.disconnect();
      cancelAnimationFrame(anim);
      cancelAnimationFrame(raf);
      labels.forEach((l) => {
        l.material.map.dispose();
        l.material.dispose();
      });
      materials.forEach((m) => m.dispose());
      [box, cyl, ball].forEach((g) => g.dispose());
      r.dispose();
      c.remove();
    },
  };
}
