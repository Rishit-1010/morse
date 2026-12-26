/**
 * Procedural 3D model of the Blix + Arduino UNO Morse Code Translator & Paper-Tape Recorder.
 * Geometry and layout match the physical build reference photos in c:\RISHIT\Untitled.
 */

export const COMPONENT_INFO = [
  {
    id: 'arduino',
    name: 'Arduino UNO',
    pin: 'USB Powered • D13 LED',
    desc: 'Reads Serial text or D2 button presses, drives the 900 Hz buzzer (D8), SG90 servo (D9), and flashes the onboard D13 LED.',
    anchor: [-3.8, 0.45, 0.8],
    camPos: [-5.6, 3.0, 3.4],
    target: [-3.6, 0.3, 0.6],
  },
  {
    id: 'breadboard',
    name: 'Breadboard & Buzzer',
    pin: 'D8 (Buzzer) • D2 (Button)',
    desc: '400-point breadboard carrying the passive 900 Hz buzzer and tactile push button (INPUT_PULLUP, active LOW).',
    anchor: [-2.45, 0.55, 0.25],
    camPos: [-4.4, 2.8, 2.8],
    target: [-2.45, 0.35, 0.25],
  },
  {
    id: 'servo-pen',
    name: 'SG90 Servo & Marker Pen',
    pin: 'Pin D9 • 50° Down / 120° Up',
    desc: 'TowerPro SG90 micro servo mounted on orange Blix beams. Lowers the black marker pen onto the 7 mm paper strip for dots and dashes.',
    anchor: [-0.25, 2.75, 1.35],
    camPos: [-2.4, 3.6, 4.2],
    target: [-0.45, 2.3, 1.2],
  },
  {
    id: 'paper-tape',
    name: '7mm Paper Strip & Roll',
    pin: 'Quilling Strip',
    desc: 'Feeds from the rear supply roll, passes under the red-rimmed drive roller, and exits forward as the marker draws dots and dashes.',
    anchor: [-0.65, 1.15, 2.15],
    camPos: [-2.6, 2.4, 4.5],
    target: [-0.65, 1.0, 1.6],
  },
  {
    id: 'gears',
    name: 'Blix Gear Train & Roller',
    pin: 'Mechanical Reduction',
    desc: 'Two large yellow 48T gears and blue 16T spur gears transfer torque from the gearbox to the red rubber-rimmed paper drive roller.',
    anchor: [0.65, 1.1, 0.1],
    camPos: [3.2, 2.5, 3.4],
    target: [0.4, 1.05, 0.1],
  },
  {
    id: 'gearbox',
    name: 'Clear Blix Motor Gearbox',
    pin: 'Isolated DC Motor',
    desc: 'Transparent gearbox housing a DC motor and white reduction gears. Runs independently on its own battery box—never loads the Arduino.',
    anchor: [1.85, 0.75, -0.15],
    camPos: [4.6, 2.2, 2.4],
    target: [1.65, 0.75, -0.15],
  },
  {
    id: 'battery-box',
    name: 'Battery Box & Slider',
    pin: 'Dedicated Motor Power',
    desc: 'Orange and black battery pack with an on/off slider switch. Supplies the gearbox motor via a white two-wire lead.',
    anchor: [3.35, 0.4, -1.6],
    camPos: [5.0, 2.6, 1.2],
    target: [3.2, 0.4, -1.5],
  },
];

function createPerforatedPlateGeometry(THREE, cols = 11, rows = 6, pitch = 0.34, thickness = 0.16) {
  const w = cols * pitch + 0.12;
  const h = rows * pitch + 0.12;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, -h / 2);
  shape.lineTo(w / 2, -h / 2);
  shape.lineTo(w / 2, h / 2);
  shape.lineTo(-w / 2, h / 2);
  shape.closePath();

  const holeR = pitch * 0.36;
  const startX = -((cols - 1) * pitch) / 2;
  const startY = -((rows - 1) * pitch) / 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = startX + c * pitch;
      const cy = startY + r * pitch;
      const hole = new THREE.Path();
      hole.absarc(cx, cy, holeR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geom.center();
  return geom;
}

function createBeamGeometry(THREE, holes = 5, pitch = 0.34, thickness = 0.14) {
  const w = (holes - 1) * pitch + pitch;
  const h = pitch * 0.92;
  const r = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 + r, -r);
  shape.lineTo(w / 2 - r, -r);
  shape.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(-w / 2 + r, r);
  shape.absarc(-w / 2 + r, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);

  const holeR = pitch * 0.33;
  const startX = -((holes - 1) * pitch) / 2;
  for (let i = 0; i < holes; i++) {
    const hole = new THREE.Path();
    hole.absarc(startX + i * pitch, 0, holeR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geom.center();
  return geom;
}

function createGearGeometry(THREE, outerR, teeth, thickness = 0.18, cutoutCount = 0) {
  const innerR = outerR * 0.87;
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.45;
    const a3 = a0 + step * 0.67;
    const a4 = a0 + step * 0.9;

    const p0x = Math.cos(a0) * innerR;
    const p0y = Math.sin(a0) * innerR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  shape.closePath();

  // Center axle hole
  const centerHole = new THREE.Path();
  centerHole.absarc(0, 0, outerR * 0.13, 0, Math.PI * 2, true);
  shape.holes.push(centerHole);

  if (cutoutCount > 0) {
    const holeDist = outerR * 0.52;
    const holeR = outerR * 0.14;
    for (let i = 0; i < cutoutCount; i++) {
      const a = (i / cutoutCount) * Math.PI * 2;
      const hole = new THREE.Path();
      hole.absarc(Math.cos(a) * holeDist, Math.sin(a) * holeDist, holeR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  geom.center();
  return geom;
}

function createCrossAxle(THREE, length, color = 0x18181b) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.1 });
  const fin1 = new THREE.Mesh(new THREE.BoxGeometry(length, 0.13, 0.045), mat);
  const fin2 = new THREE.Mesh(new THREE.BoxGeometry(length, 0.045, 0.13), mat);
  fin1.castShadow = true;
  fin2.castShadow = true;
  group.add(fin1, fin2);
  return group;
}

function createBreadboardTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 256);

  // Power rail lines
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(20, 14, 472, 3);
  ctx.fillRect(20, 238, 472, 3);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(20, 34, 472, 3);
  ctx.fillRect(20, 218, 472, 3);

  // Center trench
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(18, 121, 476, 14);

  // Tie-point holes
  ctx.fillStyle = '#1e293b';
  for (let col = 0; col < 30; col++) {
    const x = 28 + col * 15.6;
    // top & bottom rails
    if (col % 6 !== 5) {
      ctx.fillRect(x, 21, 5, 5);
      ctx.fillRect(x, 27, 5, 5);
      ctx.fillRect(x, 224, 5, 5);
      ctx.fillRect(x, 230, 5, 5);
    }
    // main grid
    for (let r = 0; r < 5; r++) {
      ctx.fillRect(x, 52 + r * 13, 5, 5);
      ctx.fillRect(x, 144 + r * 13, 5, 5);
    }
  }
  return c;
}

function createArduinoTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#00689d';
  ctx.fillRect(0, 0, 512, 384);

  // White silkscreen border
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 360);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('UNO', 210, 175);
  ctx.font = 'bold 16px monospace';
  ctx.fillText('ARDUINO', 210, 130);
  ctx.font = '13px monospace';
  ctx.fillText('DIGITAL (PWM~)', 180, 48);
  ctx.fillText('POWER   ANALOG IN', 180, 345);
  ctx.fillText('L', 148, 86);
  ctx.fillText('ON', 415, 130);
  return c;
}

export function buildMorseMachine(THREE) {
  const root = new THREE.Group();

  // Shared materials (stored for wireframe / X-ray toggles)
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x84cc16,
    roughness: 0.42,
    metalness: 0.05,
    transparent: false,
    opacity: 1,
  });
  const blueBeamMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.38,
    metalness: 0.06,
  });
  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.38,
    metalness: 0.05,
  });
  const yellowGearMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.38,
    metalness: 0.05,
  });
  const blueGearMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.4,
    metalness: 0.06,
  });
  const redRubberMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.72,
    metalness: 0.02,
  });
  const clearCaseMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.14,
    metalness: 0.05,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });

  const subAssemblies = [];
  function registerAssembly(group, explodeVec, id) {
    group.userData.basePos = group.position.clone();
    group.userData.explodeVec = new THREE.Vector3(...explodeVec);
    group.userData.componentId = id;
    subAssemblies.push(group);
    root.add(group);
    return group;
  }

  // ---------------------------------------------------------------------------
  // 1. BLIX GREEN PLATES & FRAME (3 parallel 11x6 perforated plates)
  // ---------------------------------------------------------------------------
  const plateGeom = createPerforatedPlateGeometry(THREE, 11, 6, 0.34, 0.16);
  const plateRotY = Math.PI / 2; // plates run along Z (front-to-back)

  const leftPlateGroup = registerAssembly(new THREE.Group(), [1.2, 0, 0], 'gears');
  const leftPlate = new THREE.Mesh(plateGeom, plateMat);
  leftPlate.rotation.y = plateRotY;
  leftPlate.position.set(1.25, 1.08, 0);
  leftPlate.castShadow = true;
  leftPlate.receiveShadow = true;
  leftPlateGroup.add(leftPlate);

  const centerPlateGroup = registerAssembly(new THREE.Group(), [0, 0.35, 0], 'gears');
  const centerPlate = new THREE.Mesh(plateGeom, plateMat);
  centerPlate.rotation.y = plateRotY;
  centerPlate.position.set(0.0, 1.08, 0);
  centerPlate.castShadow = true;
  centerPlate.receiveShadow = true;
  centerPlateGroup.add(centerPlate);

  const rightPlateGroup = registerAssembly(new THREE.Group(), [-1.2, 0, 0], 'paper-tape');
  const rightPlate = new THREE.Mesh(plateGeom, plateMat);
  rightPlate.rotation.y = plateRotY;
  rightPlate.position.set(-1.15, 1.08, 0);
  rightPlate.castShadow = true;
  rightPlate.receiveShadow = true;
  rightPlateGroup.add(rightPlate);

  // Blue horizontal guide beams & structural spacers
  const beam5Geom = createBeamGeometry(THREE, 5, 0.34, 0.14);
  const beamConfigs = [
    { pos: [-1.27, 1.72, -0.7], rot: [0, Math.PI / 2, 0], parent: rightPlateGroup },
    { pos: [-1.27, 1.38, -0.35], rot: [0, Math.PI / 2, 0], parent: rightPlateGroup },
    { pos: [1.36, 1.92, 0.95], rot: [0, Math.PI / 2, 0], parent: leftPlateGroup },
    { pos: [0.62, 1.92, 1.3], rot: [0, 0, 0], parent: centerPlateGroup },
    { pos: [0.62, 0.24, 1.3], rot: [0, 0, 0], parent: centerPlateGroup },
    { pos: [0.62, 1.92, -1.3], rot: [0, 0, 0], parent: centerPlateGroup },
  ];
  beamConfigs.forEach((cfg) => {
    const m = new THREE.Mesh(beam5Geom, blueBeamMat);
    m.position.set(...cfg.pos);
    m.rotation.set(...cfg.rot);
    m.castShadow = true;
    cfg.parent.add(m);
  });

  // Orange & blue cross pins on plates
  const pinGeom = new THREE.CylinderGeometry(0.08, 0.08, 0.24, 10);
  const pinOffsets = [
    [1.25, 1.92, 1.02, 0xf97316, leftPlateGroup],
    [1.25, 1.92, 0.34, 0xf97316, leftPlateGroup],
    [1.25, 0.24, -0.68, 0xf97316, leftPlateGroup],
    [-1.15, 1.92, -1.02, 0x0ea5e9, rightPlateGroup],
    [-1.15, 1.58, 0.34, 0x0ea5e9, rightPlateGroup],
  ];
  pinOffsets.forEach(([x, y, z, col, parent]) => {
    const m = new THREE.Mesh(
      pinGeom,
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
    );
    m.rotation.z = Math.PI / 2;
    m.position.set(x, y, z);
    parent.add(m);
  });

  // ---------------------------------------------------------------------------
  // 2. GEAR TRAIN & RED DRIVE ROLLER
  // ---------------------------------------------------------------------------
  const gearsGroup = registerAssembly(new THREE.Group(), [0, 0.9, 0], 'gears');
  const bigGearGeom = createGearGeometry(THREE, 0.92, 42, 0.18, 4);
  const smallGearGeom = createGearGeometry(THREE, 0.36, 18, 0.2, 0);

  // Two large yellow gears between center and left plates
  const yellowGear1 = new THREE.Mesh(bigGearGeom, yellowGearMat);
  yellowGear1.rotation.y = Math.PI / 2;
  yellowGear1.position.set(0.75, 1.02, -0.25);
  yellowGear1.castShadow = true;

  const yellowGear2 = new THREE.Mesh(bigGearGeom, yellowGearMat);
  yellowGear2.rotation.y = Math.PI / 2;
  yellowGear2.position.set(0.45, 1.02, 0.45);
  yellowGear2.castShadow = true;

  // Blue spur gears
  const blueMotorGear = new THREE.Mesh(smallGearGeom, blueGearMat);
  blueMotorGear.rotation.y = Math.PI / 2;
  blueMotorGear.position.set(0.98, 0.92, -1.05);
  blueMotorGear.castShadow = true;

  const blueCoaxGear = new THREE.Mesh(smallGearGeom, blueGearMat);
  blueCoaxGear.rotation.y = Math.PI / 2;
  blueCoaxGear.position.set(0.98, 1.02, -0.25);
  blueCoaxGear.castShadow = true;

  const blueOuterDriveGear = new THREE.Mesh(smallGearGeom, blueGearMat);
  blueOuterDriveGear.rotation.y = Math.PI / 2;
  blueOuterDriveGear.position.set(-1.38, 1.38, 1.05);
  blueOuterDriveGear.castShadow = true;

  // Red rubber-rimmed drive roller inside paper bay
  const rollerGroup = new THREE.Group();
  rollerGroup.position.set(-0.58, 1.38, 1.05);
  const rollerCore = new THREE.Mesh(smallGearGeom, blueGearMat);
  rollerCore.rotation.y = Math.PI / 2;
  const rollerTire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 0.34, 28),
    redRubberMat
  );
  rollerTire.rotation.z = Math.PI / 2;
  rollerTire.castShadow = true;
  rollerGroup.add(rollerCore, rollerTire);

  // Black X-axles
  const driveAxle = createCrossAxle(THREE, 2.35);
  driveAxle.position.set(-0.78, 1.38, 1.05);
  const midAxle = createCrossAxle(THREE, 1.55);
  midAxle.position.set(0.65, 1.02, -0.25);

  gearsGroup.add(
    yellowGear1,
    yellowGear2,
    blueMotorGear,
    blueCoaxGear,
    blueOuterDriveGear,
    rollerGroup,
    driveAxle,
    midAxle
  );

  // ---------------------------------------------------------------------------
  // 3. CLEAR BLIX MOTOR GEARBOX (outer +X face of leftmost plate)
  // ---------------------------------------------------------------------------
  const gearboxGroup = registerAssembly(new THREE.Group(), [2.1, 0.2, 0], 'gearbox');
  const gbShell = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 2.15), clearCaseMat);
  gbShell.position.set(1.75, 0.72, -0.15);

  // Silver DC motor inside clear case
  const dcMotor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.75, 20),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.75, roughness: 0.25 })
  );
  dcMotor.rotation.x = Math.PI / 2;
  dcMotor.position.set(1.75, 0.72, -0.55);

  // White internal reduction gears inside clear case
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const internalGear1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.25, 0.14, 18),
    whiteMat
  );
  internalGear1.rotation.z = Math.PI / 2;
  internalGear1.position.set(1.75, 0.72, 0.25);

  const internalGear2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.14, 18),
    whiteMat
  );
  internalGear2.rotation.z = Math.PI / 2;
  internalGear2.position.set(1.75, 0.72, 0.62);

  gearboxGroup.add(gbShell, dcMotor, internalGear1, internalGear2);

  // ---------------------------------------------------------------------------
  // 4. ORANGE & BLACK BATTERY BOX + WHITE 2-WIRE LEAD
  // ---------------------------------------------------------------------------
  const batteryGroup = registerAssembly(new THREE.Group(), [2.4, 0, -1.0], 'battery-box');
  const batOrange = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 0.85), orangeMat);
  batOrange.position.set(3.2, 0.48, -1.65);
  batOrange.castShadow = true;
  const batBlack = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.28, 0.85),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
  );
  batBlack.position.set(3.2, 0.17, -1.65);
  batBlack.castShadow = true;

  // Slider switch on top
  const sliderBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.06, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a })
  );
  sliderBase.position.set(3.2, 0.66, -1.65);
  const sliderKnob = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.1, 0.13),
    new THREE.MeshStandardMaterial({ color: 0x111827 })
  );
  sliderKnob.position.set(3.26, 0.7, -1.65);

  // White two-wire lead from gearbox to battery box
  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.75, 0.72, -1.22),
    new THREE.Vector3(2.15, 0.35, -1.6),
    new THREE.Vector3(2.65, 0.32, -1.65),
  ]);
  const whiteWireMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
  const leadWire = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 24, 0.032, 8, false), whiteWireMat);
  batteryGroup.add(batOrange, batBlack, sliderBase, sliderKnob, leadWire);

  // ---------------------------------------------------------------------------
  // 5. 7mm PAPER ROLL & ANIMATED MOVING PAPER STRIP (with live SOS ink!)
  // ---------------------------------------------------------------------------
  const paperGroup = registerAssembly(new THREE.Group(), [-0.6, 0.6, 0.9], 'paper-tape');

  // Supply paper roll at rear-bottom
  const rollGroup = new THREE.Group();
  rollGroup.position.set(-0.58, 0.78, -1.12);
  const rollOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.42, 32),
    new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.85 })
  );
  rollOuter.rotation.z = Math.PI / 2;
  rollOuter.castShadow = true;
  const rollCore = new THREE.Mesh(smallGearGeom, blueGearMat);
  rollCore.rotation.y = Math.PI / 2;
  rollCore.position.x = -0.24;
  rollGroup.add(rollOuter, rollCore);
  paperGroup.add(rollGroup);

  // Dynamic canvas texture for the moving paper strip
  const tapeCanvas = document.createElement('canvas');
  tapeCanvas.width = 1024;
  tapeCanvas.height = 96;
  const tapeCtx = tapeCanvas.getContext('2d');
  tapeCtx.fillStyle = '#efe5d6';
  tapeCtx.fillRect(0, 0, tapeCanvas.width, tapeCanvas.height);

  const tapeTexture = new THREE.CanvasTexture(tapeCanvas);
  tapeTexture.wrapS = THREE.RepeatWrapping;
  tapeTexture.anisotropy = 4;

  // Paper strip mesh: exits from under red roller (z ~ 1.05) forward to z ~ 3.2
  // Also an inner span from roll (z = -1.1) up to roller (z = 1.05)
  const innerStripMat = new THREE.MeshStandardMaterial({
    color: 0xefe5d6,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const innerStrip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 2.2), innerStripMat);
  innerStrip.position.set(-0.58, 0.92, -0.05);
  innerStrip.rotation.x = -0.06;

  const exitStripMat = new THREE.MeshStandardMaterial({
    map: tapeTexture,
    roughness: 0.8,
    side: THREE.DoubleSide,
  });
  // Plane facing +Y so canvas X runs along +Z (travel direction)
  const exitStripGeom = new THREE.PlaneGeometry(2.55, 0.42);
  const exitStrip = new THREE.Mesh(exitStripGeom, exitStripMat);
  exitStrip.rotation.x = -Math.PI / 2;
  exitStrip.rotation.z = -Math.PI / 2;
  exitStrip.position.set(-0.58, 0.86, 2.18);
  exitStrip.receiveShadow = true;

  // Subtle paper thickness under-layer
  const exitStripBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.015, 2.55),
    innerStripMat
  );
  exitStripBack.position.set(-0.58, 0.848, 2.18);
  paperGroup.add(innerStrip, exitStrip, exitStripBack);

  // ---------------------------------------------------------------------------
  // 6. TOP SERVO BRIDGE, SG90 SERVO & MARKER PEN
  // ---------------------------------------------------------------------------
  const servoGroup = registerAssembly(new THREE.Group(), [0, 1.85, 0.4], 'servo-pen');

  // Two vertical black/blue pillars from central plate top
  const pillar1 = createCrossAxle(THREE, 0.72, 0x0ea5e9);
  pillar1.rotation.z = Math.PI / 2;
  pillar1.position.set(0.0, 2.32, 1.15);
  const collar1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.34, 14),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 })
  );
  collar1.position.set(0.0, 2.32, 1.15);

  const pillar2 = createCrossAxle(THREE, 0.72, 0x0ea5e9);
  pillar2.rotation.z = Math.PI / 2;
  pillar2.position.set(0.0, 2.32, -0.55);
  const collar2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.34, 14),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 })
  );
  collar2.position.set(0.0, 2.32, -0.55);

  // Orange horizontal beams (flat + 9-hole beam)
  const orangeBeam9 = createBeamGeometry(THREE, 9, 0.34, 0.16);
  const topOrangeBeam = new THREE.Mesh(orangeBeam9, orangeMat);
  topOrangeBeam.rotation.y = Math.PI / 2;
  topOrangeBeam.position.set(0.0, 2.66, 0.45);
  topOrangeBeam.castShadow = true;

  const sideOrangeBeam = new THREE.Mesh(orangeBeam9, orangeMat);
  sideOrangeBeam.rotation.y = Math.PI / 2;
  sideOrangeBeam.position.set(-0.22, 2.86, 0.75);
  sideOrangeBeam.castShadow = true;

  // Translucent blue SG90 micro servo
  const sg90Mat = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    roughness: 0.25,
    transparent: true,
    opacity: 0.8,
  });
  const sg90Body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.46), sg90Mat);
  sg90Body.position.set(-0.22, 3.12, 1.55);
  sg90Body.castShadow = true;

  // White servo base tabs
  const sg90Tabs = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.68), whiteMat);
  sg90Tabs.position.set(-0.22, 2.84, 1.55);

  // Orange TowerPro label
  const sg90Label = new THREE.Mesh(
    new THREE.BoxGeometry(0.43, 0.34, 0.32),
    orangeMat
  );
  sg90Label.position.set(-0.22, 3.12, 1.55);

  // Rotating Servo Horn + Marker Pen Pivot (at SG90 shaft)
  const penPivot = new THREE.Group();
  penPivot.position.set(-0.56, 3.22, 1.55);

  // White 4-arm servo horn
  const hornV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.11), whiteMat);
  const hornH = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 0.42), whiteMat);
  penPivot.add(hornV, hornH);

  // Kraft collar + black marker pen pointing down toward paper strip (-0.58, 0.86, 1.55)
  const penCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.36, 16),
    new THREE.MeshStandardMaterial({ color: 0xb48a60, roughness: 0.85 })
  );
  penCollar.position.set(-0.02, -0.1, 0);

  const penBodyMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35 });
  const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 2.05, 16), penBodyMat);
  penBody.position.set(-0.02, -1.1, 0);
  penBody.castShadow = true;

  const penTipCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.07, 0.24, 12),
    penBodyMat
  );
  penTipCone.position.set(-0.02, -2.22, 0);

  const penNib = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.022, 0.1, 10),
    new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9 })
  );
  penNib.position.set(-0.02, -2.36, 0);

  penPivot.add(penCollar, penBody, penTipCone, penNib);

  servoGroup.add(
    pillar1,
    collar1,
    pillar2,
    collar2,
    topOrangeBeam,
    sideOrangeBeam,
    sg90Body,
    sg90Tabs,
    sg90Label,
    penPivot
  );

  // ---------------------------------------------------------------------------
  // 7. ARDUINO UNO, BREADBOARD, BUZZER, PUSH BUTTON & WIRES
  // ---------------------------------------------------------------------------
  const electronicsGroup = registerAssembly(new THREE.Group(), [-1.7, 0.15, 0], 'arduino');

  // Arduino UNO
  const arduinoGroup = new THREE.Group();
  arduinoGroup.position.set(-3.75, 0.08, 0.85);
  arduinoGroup.rotation.y = Math.PI / 2;

  const unoTex = new THREE.CanvasTexture(createArduinoTexture());
  const unoPCB = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 0.07, 1.45),
    new THREE.MeshStandardMaterial({ map: unoTex, roughness: 0.45 })
  );
  unoPCB.castShadow = true;
  unoPCB.receiveShadow = true;

  // USB-B silver port + blue USB cable
  const usbPort = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.3, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.8, roughness: 0.25 })
  );
  usbPort.position.set(-0.85, 0.18, -0.35);

  const usbPlug = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.28, 0.32),
    new THREE.MeshPhysicalMaterial({ color: 0x2563eb, transparent: true, opacity: 0.75, roughness: 0.2 })
  );
  usbPlug.position.set(-1.25, 0.18, -0.35);

  const barrelJack = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.3, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 })
  );
  barrelJack.position.set(-0.82, 0.18, 0.42);

  // Pin headers
  const headerMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
  const headerTop = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.22, 0.12), headerMat);
  headerTop.position.set(0.15, 0.14, -0.62);
  const headerBot = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.22, 0.12), headerMat);
  headerBot.position.set(0.15, 0.14, 0.62);

  // Onboard D13 LED ("L")
  const d13LedMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.05,
    roughness: 0.2,
  });
  const d13Led = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.08), d13LedMat);
  d13Led.position.set(-0.22, 0.07, -0.38);

  const d13Light = new THREE.PointLight(0xfbbf24, 0, 1.8);
  d13Light.position.set(-0.22, 0.25, -0.38);

  arduinoGroup.add(unoPCB, usbPort, usbPlug, barrelJack, headerTop, headerBot, d13Led, d13Light);
  electronicsGroup.add(arduinoGroup);

  // White Breadboard
  const bbTex = new THREE.CanvasTexture(createBreadboardTexture());
  const breadboard = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.16, 2.75),
    new THREE.MeshStandardMaterial({ map: bbTex, roughness: 0.5 })
  );
  breadboard.position.set(-2.45, 0.08, 0.25);
  breadboard.castShadow = true;
  breadboard.receiveShadow = true;
  electronicsGroup.add(breadboard);

  // Black Round Passive Buzzer on Breadboard
  const buzzerGroup = new THREE.Group();
  buzzerGroup.position.set(-2.45, 0.34, 1.05);
  const buzzerBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.34, 28),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 })
  );
  buzzerBody.castShadow = true;
  const buzzerHole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.35, 16),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6, roughness: 0.25 })
  );
  buzzerGroup.add(buzzerBody, buzzerHole);
  electronicsGroup.add(buzzerGroup);

  // Tactile Push Button (center of breadboard)
  const buttonGroup = new THREE.Group();
  buttonGroup.position.set(-2.45, 0.19, 0.1);
  const btnBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.08, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
  );
  const btnCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.1, 14),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
  );
  btnCap.position.y = 0.06;
  btnCap.userData.isPushButton = true;
  buttonGroup.add(btnBase, btnCap);
  electronicsGroup.add(buttonGroup);

  // Colored Jumper Wires (D2, D8, D9, 5V, GND)
  const jumperSpecs = [
    { pts: [[-3.15, 0.22, 0.4], [-2.8, 0.95, 0.25], [-2.52, 0.22, 0.05]], col: 0x16a34a }, // D2 button
    { pts: [[-3.15, 0.22, 0.75], [-2.85, 1.05, 0.9], [-2.45, 0.24, 0.75]], col: 0x7c3aed }, // D8 buzzer
    { pts: [[-3.15, 0.22, 1.1], [-1.7, 2.25, 1.4], [-0.22, 3.15, 1.55]], col: 0xeab308 }, // D9 servo
    { pts: [[-4.35, 0.22, 0.65], [-3.2, 1.15, -0.3], [-2.1, 0.22, -0.8]], col: 0xdc2626 }, // 5V
    { pts: [[-4.35, 0.22, 0.95], [-3.1, 1.0, -0.1], [-2.0, 0.22, -0.6]], col: 0xf97316 }, // GND
  ];
  jumperSpecs.forEach(({ pts, col }) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, 0.022, 8, false),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
    );
    wire.castShadow = true;
    electronicsGroup.add(wire);
  });

  // ---------------------------------------------------------------------------
  // ANIMATION & TAPE DRAWING API
  // ---------------------------------------------------------------------------
  let tapeScrollOffset = 0; // pixels shifted along tapeCanvas
  let prevPenDown = false;

  function clearTape() {
    tapeCtx.fillStyle = '#efe5d6';
    tapeCtx.fillRect(0, 0, tapeCanvas.width, tapeCanvas.height);
    tapeTexture.needsUpdate = true;
  }

  function stepTape(dt, motorRunning, penDown) {
    if (motorRunning) {
      const gearSpeed = dt * 2.6;
      yellowGear1.rotation.z += gearSpeed * 0.45;
      yellowGear2.rotation.z -= gearSpeed * 0.45;
      blueMotorGear.rotation.z -= gearSpeed * 1.1;
      blueCoaxGear.rotation.z += gearSpeed * 0.45;
      blueOuterDriveGear.rotation.z -= gearSpeed * 0.9;
      rollerGroup.rotation.z -= gearSpeed * 0.9;
      rollGroup.rotation.z -= gearSpeed * 0.35;

      // Scroll tape canvas leftwards so new marks appear at the pen contact point (x ~ 240) and travel to exit (x ~ 1024)
      const pxShift = dt * 155;
      tapeScrollOffset += pxShift;
      if (tapeScrollOffset >= 1) {
        const shift = Math.floor(tapeScrollOffset);
        tapeScrollOffset -= shift;
        const imgData = tapeCtx.getImageData(0, 0, tapeCanvas.width - shift, tapeCanvas.height);
        tapeCtx.fillStyle = '#efe5d6';
        tapeCtx.fillRect(0, 0, tapeCanvas.width, tapeCanvas.height);
        tapeCtx.putImageData(imgData, shift, 0);
        tapeTexture.needsUpdate = true;
      }
    }

    // Draw dark ink mark at pen contact X = 210 while pen is down
    if (penDown) {
      tapeCtx.fillStyle = '#18181b';
      const penX = 210;
      const penY = tapeCanvas.height / 2;
      tapeCtx.beginPath();
      tapeCtx.arc(penX, penY, 10, 0, Math.PI * 2);
      tapeCtx.fill();
      if (prevPenDown && motorRunning) {
        tapeCtx.fillRect(penX, penY - 10, 10, 20);
      }
      tapeTexture.needsUpdate = true;
    }
    prevPenDown = penDown;
  }

  function setPenAngle(isDown, dt) {
    // 50 deg = down touching paper, 120 deg = lifted
    const targetRot = isDown ? -0.02 : 0.28;
    penPivot.rotation.z += (targetRot - penPivot.rotation.z) * Math.min(1, dt * 22);
  }

  function setLedAndButton(ledOn, buttonPressed) {
    d13LedMat.emissiveIntensity = ledOn ? 3.2 : 0.05;
    d13Light.intensity = ledOn ? 1.4 : 0;
    btnCap.position.y = buttonPressed ? 0.025 : 0.06;
    buzzerBody.scale.setScalar(ledOn ? 1.025 : 1.0);
  }

  function setExplode(factor) {
    subAssemblies.forEach((grp) => {
      const base = grp.userData.basePos;
      const vec = grp.userData.explodeVec;
      grp.position.set(
        base.x + vec.x * factor,
        base.y + vec.y * factor,
        base.z + vec.z * factor
      );
    });
  }

  function setViewStyle(mode) {
    const wire = mode === 'wireframe';
    const xray = mode === 'xray';

    plateMat.wireframe = wire;
    plateMat.transparent = xray;
    plateMat.opacity = xray ? 0.28 : 1.0;
    plateMat.depthWrite = !xray;

    [blueBeamMat, orangeMat, yellowGearMat, blueGearMat, redRubberMat].forEach((m) => {
      m.wireframe = wire;
    });
  }

  return {
    root,
    penPivot,
    btnCap,
    clearTape,
    stepTape,
    setPenAngle,
    setLedAndButton,
    setExplode,
    setViewStyle,
  };
}
