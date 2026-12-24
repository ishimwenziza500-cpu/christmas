import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const host = document.getElementById("tree3d");
if (host) {
  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 3.2, 10.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xdcecff, 0x172b24, 2.1));
  const keyLight = new THREE.DirectionalLight(0xffe2a3, 3.2);
  keyLight.position.set(4, 8, 6);
  keyLight.castShadow = true;
  scene.add(keyLight);
  const warmGlow = new THREE.PointLight(0xffc65c, 12, 13);
  warmGlow.position.set(0, 3.2, 1.8);
  scene.add(warmGlow);

  const tree = new THREE.Group();
  scene.add(tree);

  const greenMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x0b654b, roughness: .72, metalness: .08 }),
    new THREE.MeshStandardMaterial({ color: 0x0a503f, roughness: .76, metalness: .06 }),
    new THREE.MeshStandardMaterial({ color: 0x147254, roughness: .7, metalness: .08 })
  ];
  const layers = [
    { r: 1.55, h: 2.05, y: .55 },
    { r: 1.25, h: 1.8, y: 1.55 },
    { r: .94, h: 1.55, y: 2.45 },
    { r: .63, h: 1.3, y: 3.2 }
  ];
  layers.forEach((layer, i) => {
    const mesh = new THREE.Mesh(
      new THREE.ConeGeometry(layer.r, layer.h, 11, 1),
      greenMaterials[i % greenMaterials.length]
    );
    mesh.position.y = layer.y;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    tree.add(mesh);
  });

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(.22, .3, .75, 10),
    new THREE.MeshStandardMaterial({ color: 0x70452b, roughness: 1 })
  );
  trunk.position.y = -.65;
  trunk.castShadow = true;
  tree.add(trunk);

  const gold = new THREE.MeshStandardMaterial({ color: 0xffd36a, emissive: 0xb87919, emissiveIntensity: .8, metalness: .6, roughness: .25 });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(.38, 0), gold);
  star.position.y = 4.12;
  star.rotation.z = Math.PI / 4;
  tree.add(star);
  const starLight = new THREE.PointLight(0xffd36a, 3.5, 5);
  starLight.position.set(0, 4.1, .3);
  tree.add(starLight);

  // A spiral of warm fairy lights around the branches.
  const spiralPoints = [];
  const turns = 5.2;
  for (let i = 0; i <= 260; i++) {
    const t = i / 260;
    const angle = t * Math.PI * 2 * turns;
    const y = .02 + t * 3.75;
    const radius = 1.53 * (1 - t) + .12;
    spiralPoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }
  const spiral = new THREE.CatmullRomCurve3(spiralPoints);
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(spiral, 300, .018, 5, false),
    new THREE.MeshStandardMaterial({ color: 0xd7b86e, metalness: .6, roughness: .4 })
  );
  tree.add(wire);

  const bulbs = [];
  const bulbColors = [0xffdf78, 0xff6477, 0x77d9ff, 0xf8f0dc, 0xb68aff];
  for (let i = 0; i < 78; i++) {
    const t = (i + .5) / 78;
    const angle = t * Math.PI * 2 * turns;
    const y = .02 + t * 3.75;
    const radius = 1.53 * (1 - t) + .12;
    const material = new THREE.MeshStandardMaterial({
      color: bulbColors[i % bulbColors.length],
      emissive: bulbColors[i % bulbColors.length],
      emissiveIntensity: 1.5,
      roughness: .25
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 10), material);
    bulb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    bulb.userData.isBulb = true;
    bulb.userData.phase = i * .35;
    tree.add(bulb);
    bulbs.push(bulb);
  }

  const ornaments = [];
  const ornamentColors = [0xc63f50, 0xe7bd63, 0x5ab7c7, 0xc8a4ee, 0xf4e9cf];
  for (let i = 0; i < 22; i++) {
    const t = .13 + (i / 22) * .78;
    const angle = i * 2.399;
    const radius = 1.5 * (1 - t) + .13;
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(.105 + (i % 3) * .018, 18, 18),
      new THREE.MeshStandardMaterial({
        color: ornamentColors[i % ornamentColors.length],
        metalness: .62, roughness: .22,
        emissive: ornamentColors[i % ornamentColors.length],
        emissiveIntensity: .16
      })
    );
    ball.position.set(Math.cos(angle) * radius, .2 + t * 3.55, Math.sin(angle) * radius);
    ball.castShadow = true;
    ball.userData.isOrnament = true;
    tree.add(ball);
    ornaments.push(ball);
  }

  // A snowy circular display base.
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.55, .16, 48),
    new THREE.MeshStandardMaterial({ color: 0xf0f4f2, roughness: .85 })
  );
  base.position.y = -.98;
  base.receiveShadow = true;
  tree.add(base);

  let dragging = false, moved = false, lastX = 0, lastY = 0;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let spin = 0;
  renderer.domElement.addEventListener("pointerdown", (e) => {
    dragging = true; moved = false; lastX = e.clientX; lastY = e.clientY;
    renderer.domElement.setPointerCapture(e.pointerId);
  });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
    tree.rotation.y += dx * .009;
    tree.rotation.x = THREE.MathUtils.clamp(tree.rotation.x + dy * .003, -.18, .18);
    lastX = e.clientX; lastY = e.clientY;
  });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    if (!moved) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(ornaments, false)[0];
      if (hit) {
        hit.object.scale.setScalar(1.65);
        setTimeout(() => hit.object.scale.setScalar(1), 220);
        starLight.intensity = 8;
        setTimeout(() => starLight.intensity = 3.5, 300);
      }
    }
  });

  function resize() {
    const width = host.clientWidth || 360;
    const height = Math.max(340, Math.min(480, width * .82));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    if (!dragging) tree.rotation.y += .0025;
    star.rotation.y += .012;
    star.rotation.z = Math.PI / 4 + Math.sin(t * 1.7) * .08;
    bulbs.forEach((bulb) => {
      bulb.material.emissiveIntensity = .75 + (Math.sin(t * 2.7 + bulb.userData.phase) + 1) * .85;
    });
    renderer.render(scene, camera);
  }
  animate();
}
