// 대연 아산공장 투시 공정도. 실제 공장처럼 3동으로 나누고, 벽과 지붕을 투명하게 바꿔 안의 8개 공정을 보여 준다.
// 한 주기(T초)마다 라인 전체가 한 칸씩 움직이고, 멈춘 동안 각 공정이 작업한다.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const T = 4.6;
const MOVE = 0.3;
const BELT_Y = 0.75;
const BELT_Z = 1;
const TAU = Math.PI * 2;

const C = {
    navy: 0x003466, deep: 0x12263d, blue: 0x2d6fd6, sky: 0x9fc0e6, pale: 0xe3ebf4, white: 0xf7f9fc,
    gold: 0xf2b705, orange: 0xf07f1a, orangeDark: 0xc9610a, steel: 0xb9c4d0, dark: 0x2b3440,
    carton: 0xd2a06a, tape: 0xe9cfa6, wood: 0xb98a55, green: 0x37b26c, red: 0xe5533d, sack: 0xf4f1e6,
    skin: 0xf0bf98, skin2: 0xd99c70, hair: 0x33251d,
};

// 건물 3동의 위치와 방향 (항공 사진 배치). 각 동 안에서는 라인이 왼쪽에서 오른쪽으로 흐른다
const HALLS = [
    { x: -20, z: -3, ry: 0.45 },
    { x: 0, z: -5, ry: -0.1 },
    { x: 19.5, z: -1, ry: -0.1 },
];
// 공정 위치: [동, x]
const STATIONS = [[0, -5.6], [0, 0], [0, 5.6], [1, -5.6], [1, 0], [1, 5.6], [2, -5.6], [2, 0]];
// 제품이 지나가는 칸: [동, x, z]. 첫 칸은 왼쪽 동 앞마당의 투입구다
const SLOTS = [
    [0, -8.2, 5.2], [0, -8.2, 1], [0, -5.6, 1], [0, -2.8, 1], [0, 0, 1], [0, 2.8, 1], [0, 5.6, 1], [0, 9, 1],
    [1, -9, 1], [1, -5.6, 1], [1, -2.8, 1], [1, 0, 1], [1, 2.8, 1], [1, 5.6, 1], [1, 9, 1],
    [2, -9, 1], [2, -5.6, 1], [2, -2.8, 1], [2, 0, 1], [2, 3, 1],
];

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const seg = (v, a, b) => {
    const k = clamp01((v - a) / (b - a));
    return k * k * (3 - 2 * k);
};
const pulse = (v, a, b, c, d) => seg(v, a, b) - seg(v, c, d);
const lerp = (a, b, k) => a + (b - a) * k;
function keys(u, list) {
    if (u <= list[0][0]) return list[0][1];
    for (let i = 1; i < list.length; i++) {
        if (u <= list[i][0]) return lerp(list[i - 1][1], list[i][1], seg(u, list[i - 1][0], list[i][0]));
    }
    return list[list.length - 1][1];
}

export function createProcessScene(host, { onFrame } = {}) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0xffffff, 0xc3d3e6, 0.9));
    const sun = new THREE.DirectionalLight(0xfff4e2, 2.5);
    sun.position.set(-22, 44, 34);
    sun.target.position.set(2, 0, 0);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(window.innerWidth < 768 ? 2048 : 4096);
    Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 24, bottom: -20, near: 5, far: 120 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.05;
    scene.add(sun, sun.target);

    const MAT = {
        matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }),
        metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.8 }),
        glass: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.2, depthWrite: false }),
        water: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.1, transparent: true, opacity: 0.42, depthWrite: false }),
        glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
    };

    // 도형을 모아 재질별로 하나의 메시로 합친다 (그리기 호출을 줄인다)
    class Kit {
        constructor() {
            this.parts = {};
        }
        add(geo, color, pos = [0, 0, 0], { rot = [0, 0, 0], mat = "matte", scale = [1, 1, 1] } = {}) {
            const g = geo.index ? geo.toNonIndexed() : geo.clone();
            g.deleteAttribute("uv");
            const m = new THREE.Matrix4().compose(
                new THREE.Vector3(...pos),
                new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
                new THREE.Vector3(...scale),
            );
            g.applyMatrix4(m);
            const c = new THREE.Color(color);
            const n = g.attributes.position.count;
            const arr = new Float32Array(n * 3);
            for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
            g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
            (this.parts[mat] ||= []).push(g);
            return this;
        }
        box(w, h, d, color, pos, opt = {}) {
            const r = Math.min(opt.r ?? 0.05, w / 2.01, h / 2.01, d / 2.01);
            return this.add(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), color, pos, opt);
        }
        cyl(r, h, color, pos, opt = {}) {
            return this.add(new THREE.CylinderGeometry(opt.top ?? r, r, h, opt.seg ?? 20), color, pos, opt);
        }
        ball(r, color, pos, opt = {}) {
            return this.add(new THREE.SphereGeometry(r, 20, 14), color, pos, opt);
        }
        cap(r, h, color, pos, opt = {}) {
            return this.add(new THREE.CapsuleGeometry(r, h, 5, 12), color, pos, opt);
        }
        // 두 점을 잇는 가는 막대
        bar(a, b, r, color, opt = {}) {
            const va = new THREE.Vector3(...a);
            const dir = new THREE.Vector3(...b).sub(va);
            const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
            const e = new THREE.Euler().setFromQuaternion(q);
            const mid = va.addScaledVector(dir, 0.5);
            return this.add(new THREE.CylinderGeometry(r, r, dir.length(), 8), color, mid.toArray(), { ...opt, rot: [e.x, e.y, e.z] });
        }
        build() {
            const group = new THREE.Group();
            for (const [mat, list] of Object.entries(this.parts)) {
                const mesh = new THREE.Mesh(mergeGeometries(list), MAT[mat]);
                const solid = mat === "matte" || mat === "metal";
                mesh.castShadow = solid;
                mesh.receiveShadow = solid;
                group.add(mesh);
            }
            return group;
        }
    }
    const kit = () => new Kit();
    // 건물 3동과 앞마당. enter()로 고른 구역에 설비와 작업자가 들어간다
    const makeZone = ({ x, z, ry }) => {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        g.rotation.y = ry;
        g.updateMatrixWorld();
        scene.add(g);
        return { g, kit: kit() };
    };
    const halls = HALLS.map(makeZone);
    const yard = makeZone({ x: 0, z: 0, ry: 0 });
    let zone = yard.g;
    let S = yard.kit; // 움직이지 않는 구조물과 설비는 구역별로 여기에 모은다
    const enter = (z) => {
        zone = z.g;
        S = z.kit;
    };
    const put = (obj, x, y, z, parent = zone) => {
        obj.position.set(x, y, z);
        parent.add(obj);
        return obj;
    };

    const ticks = [];

    /* ---------- 투시 재질: 스캔 선이 지나간 쪽만 투명해진다 ---------- */
    const uScan = { value: -60 };
    const shellMat = (ghost, tint) => {
        const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.05, transparent: true });
        m.onBeforeCompile = (sh) => {
            sh.uniforms.uScan = uScan;
            sh.vertexShader = sh.vertexShader
                .replace("#include <common>", "#include <common>\nvarying float vScanX;")
                .replace("#include <project_vertex>", "#include <project_vertex>\nvScanX = (modelMatrix * vec4(transformed, 1.0)).x;");
            sh.fragmentShader = sh.fragmentShader
                .replace("#include <common>", "#include <common>\nvarying float vScanX;\nuniform float uScan;")
                .replace("#include <dithering_fragment>", `#include <dithering_fragment>
                    float gone = smoothstep(-0.3, 0.3, uScan - vScanX);
                    float band = exp(-abs(uScan - vScanX) * 2.2);
                    gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.72, 0.93, 1.0), gone * ${tint.toFixed(2)});
                    gl_FragColor.a = mix(1.0, ${ghost.toFixed(3)}, gone);
                    gl_FragColor = mix(gl_FragColor, vec4(0.45, 0.95, 1.0, 0.95), band * 0.85);`);
        };
        m.customProgramCacheKey = () => `shell${ghost}`;
        return m;
    };
    const wallMat = shellMat(0.1, 0.6);
    const roofMat = shellMat(0.34, 0.15);
    const edgeMat = new THREE.MeshBasicMaterial({ color: 0xc9f4ff, transparent: true, opacity: 0, depthTest: false });
    const shells = [];
    const addShell = (k, mat) => {
        const mesh = new THREE.Mesh(mergeGeometries(k.parts.matte), mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.renderOrder = 10; // 안쪽 설비와 물을 먼저 그린 뒤 겉면을 얹는다
        zone.add(mesh);
        shells.push(mesh);
    };
    const textPlane = (w, h, draw) => {
        const cv = document.createElement("canvas");
        cv.width = 1024;
        cv.height = Math.round(1024 * h / w);
        draw(cv.getContext("2d"), cv.width, cv.height);
        const map = new THREE.CanvasTexture(cv);
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 8;
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.7 }));
        mesh.renderOrder = 12;
        return mesh;
    };

    /* ---------- 건물 3동 ---------- */
    const Z0 = -3.6;
    const Z1 = 2.9;
    const ZR = (Z0 + Z1) / 2;
    const HW = 8.7;
    const BUILD = [
        { wall: 0xc4cad0, roof: 0x5fa9a6, strip: 0x5585ab, h: 4.7, rise: 1.5 },
        { wall: 0xbfc6cc, roof: 0x55aaa4, strip: 0x857f72, h: 5.3, rise: 1.5 },
        { wall: 0xbcc3ca, roof: 0x0f8492, strip: 0x159aa8, h: 5, rise: 1.3 },
    ];
    const TEAL = 0x1d9aa2;
    halls.forEach((z, i) => {
        enter(z);
        const { wall, roof, strip, h, rise } = BUILD[i];
        // 안쪽: 바닥과 뒷벽
        S.box(HW * 2, 0.3, Z1 - Z0, C.pale, [0, -0.15, ZR], { r: 0 });
        S.box(HW * 2, 0.32, 0.12, 0x8d99a5, [0, -0.16, Z1], { r: 0 });
        S.box(16.8, 4.3, 0.12, [0xcfdff0, 0xc3d6eb, 0xc9daee][i], [0, 2.15, -3.2], { r: 0 });
        for (let w = 0; w < 7; w++) {
            S.box(1.9, 0.9, 0.06, C.white, [-7.2 + w * 2.4, 3.55, -3.12], { r: 0.03 });
            S.box(1.76, 0.76, 0.06, 0xb5d6f5, [-7.2 + w * 2.4, 3.55, -3.09], { r: 0.02 });
        }
        S.box(16, 0.012, 0.08, C.gold, [0, 0.006, 1.8], { r: 0 });

        // 겉면: 벽
        const W = kit();
        W.box(HW * 2, h, 0.1, wall, [0, h / 2, Z1], { r: 0 });
        W.box(HW * 2, h, 0.1, wall, [0, h / 2, Z0], { r: 0 });
        const gable = new THREE.Shape([new THREE.Vector2(Z0, 0), new THREE.Vector2(Z1, 0), new THREE.Vector2(Z1, h), new THREE.Vector2(ZR, h + rise), new THREE.Vector2(Z0, h)]);
        [-1, 1].forEach((s) => W.add(new THREE.ExtrudeGeometry(gable, { depth: 0.1, bevelEnabled: false }), wall, [s * HW + (s > 0 ? 0.05 : -0.05), 0, 0], { rot: [0, -Math.PI / 2, 0] }));
        for (let y = 0.5; y < h; y += 0.5) W.box(HW * 2, 0.025, 0.02, 0xaab2ba, [0, y, Z1 + 0.055], { r: 0 });
        if (i === 2) {
            // 오른쪽 동: 청록 띠 두 줄과 창문
            [1.35, 3.55].forEach((y) => {
                W.box(HW * 2 + 0.1, 0.42, 0.06, TEAL, [0, y, Z1 + 0.05], { r: 0 });
                W.box(0.06, 0.42, Z1 - Z0, TEAL, [-HW - 0.08, y, ZR], { r: 0 });
                for (let w = 0; w < 7; w++) {
                    W.box(1, 0.6, 0.08, C.white, [-7.2 + w * 2.4, y, Z1 + 0.07], { r: 0 });
                    W.box(0.84, 0.44, 0.08, 0x54708a, [-7.2 + w * 2.4, y, Z1 + 0.085], { r: 0 });
                }
            });
            [-3.6, 3.6].forEach((x) => W.box(2, 0.12, 0.7, C.white, [x, 2.75, Z1 + 0.35], { r: 0 }));
        } else {
            for (let w = 0; w < 6; w++) {
                const x = -7 + w * 2.8;
                W.box(1.9, 0.75, 0.08, C.white, [x, h - (i ? 2.2 : 1.35), Z1 + 0.06], { r: 0 });
                [-0.45, 0.45].forEach((d) => W.box(0.8, 0.6, 0.08, 0x4b657e, [x + d, h - (i ? 2.2 : 1.35), Z1 + 0.08], { r: 0 }));
                if (w % 2) {
                    W.box(1.7, 2.1, 0.08, 0xb7bfc7, [x, 1.05, Z1 + 0.06], { r: 0 });
                    W.box(2, 0.1, 0.7, C.white, [x, 2.35, Z1 + 0.35], { r: 0 });
                } else W.box(0.9, 1.9, 0.08, TEAL, [x, 0.95, Z1 + 0.06], { r: 0 });
            }
            [-HW, HW].forEach((x) => W.box(0.4, h, 0.14, TEAL, [x, h / 2, Z1 + 0.03], { r: 0 }));
            W.box(0.08, 2.4, 2.2, 0xb7bfc7, [-HW - 0.08, 1.2, ZR], { r: 0 });
        }
        addShell(W, wallMat);

        // 겉면: 지붕
        const F = kit();
        const run = (Z1 - Z0) / 2 + 0.35;
        const slope = Math.atan2(rise, (Z1 - Z0) / 2);
        const len = run / Math.cos(slope);
        [-1, 1].forEach((s) => {
            const at = (d, up) => [h + rise - Math.sin(slope) * d + Math.cos(slope) * up, ZR + s * (Math.cos(slope) * d + Math.sin(slope) * up)];
            const slab = (x, w, up, t, color) => {
                const [y, zz] = at(len / 2, up);
                F.box(w, t, len, color, [x, y, zz], { r: 0, rot: [s * slope, 0, 0] });
            };
            slab(0, HW * 2 + 0.7, 0.05, 0.1, roof);
            for (let x = -8.4; x < 8.8; x += 0.7) slab(x, 0.05, 0.12, 0.05, new THREE.Color(roof).multiplyScalar(0.86));
            if (i < 2) [-5.4, -1.8, 1.8, 5.4].forEach((x) => slab(x, 0.6, 0.13, 0.07, strip));
        });
        for (let v = 0; v < 4; v++) {
            const x = -6 + v * 4;
            F.cyl(0.24, 0.4, TEAL, [x, h + rise + 0.25, ZR]).ball(0.34, TEAL, [x, h + rise + 0.6, ZR], { scale: [1, 0.8, 1] });
        }
        addShell(F, roofMat);

        // 투시 상태에서 건물 윤곽을 알려 주는 선
        const E = kit();
        const line = (a, b) => E.bar(a, b, 0.045, C.white);
        [-HW, HW].forEach((x) => {
            const ring = [[x, 0, Z0], [x, h, Z0], [x, h + rise, ZR], [x, h, Z1], [x, 0, Z1], [x, 0, Z0]];
            for (let n = 0; n < 5; n++) line(ring[n], ring[n + 1]);
        });
        [[0, Z0], [h, Z0], [h + rise, ZR], [h, Z1], [0, Z1]].forEach(([y, zz]) => line([-HW, y, zz], [HW, y, zz]));
        const edge = new THREE.Mesh(mergeGeometries(E.parts.matte), edgeMat);
        edge.renderOrder = 11;
        z.g.add(edge);
    });
    enter(halls[1]);
    const sign = put(textPlane(5, 0.85, (g, w, h) => {
        g.fillStyle = "#fbfcfd";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#1b2430";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = "800 112px 'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
        g.fillText("(주)대연 아산공장", w / 2, h / 2 + 6);
    }), 2.8, 4.3, Z1 + 0.16);
    sign.material.transparent = true;

    /* ---------- 컨베이어 ---------- */
    // 두 지점을 잇는 벨트. 동 사이 연결 구간과 투입구에도 쓴다
    const belt = (ax, az, bx, bz, gy = 0) => {
        const len = Math.hypot(bx - ax, bz - az);
        const ry = -Math.atan2(bz - az, bx - ax);
        const at = (d, side) => [ax + (bx - ax) * d / len + Math.sin(ry) * side, az + (bz - az) * d / len + Math.cos(ry) * side];
        const part = (w, h, t, color, d, y, side) => {
            const [x, z] = at(d, side);
            S.box(w, h, t, color, [x, y, z], { r: 0.02, rot: [0, ry, 0] });
        };
        part(len, 0.1, 0.72, C.dark, len / 2, BELT_Y - 0.05, 0);
        [-0.4, 0.4].forEach((side) => part(len, 0.16, 0.07, C.blue, len / 2, BELT_Y - 0.06, side));
        const n = Math.max(1, Math.round(len / 1.9));
        const legH = BELT_Y - 0.12 - gy;
        for (let i = 0; i <= n; i++) [-0.32, 0.32].forEach((side) => part(0.09, legH, 0.09, C.steel, lerp(0.2, len - 0.2, i / n), gy + legH / 2, side));
    };
    const world = (h, x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(halls[h].g.matrixWorld);
    enter(halls[0]);
    belt(-8.6, BELT_Z, 9.2, BELT_Z);
    belt(-8.2, 5.7, -8.2, BELT_Z + 0.4, -0.3);
    enter(halls[1]);
    belt(-9.2, BELT_Z, 9.2, BELT_Z);
    enter(halls[2]);
    belt(-9.2, BELT_Z, 3.6, BELT_Z);
    enter(yard);
    [[0, 1], [1, 2]].forEach(([a, b]) => {
        const p = world(a, 9, BELT_Z);
        const q = world(b, -9, BELT_Z);
        belt(p.x, p.z, q.x, q.z, -0.3);
    });

    /* ---------- 부지 ---------- */
    S.box(260, 0.3, 60, 0x82898e, [0, -0.45, -14.8], { r: 0 });
    // 주차선과 차량
    const CARS = [0xf4f6f8, 0x23282e, 0xf4f6f8, 0x8b949c, 0x23282e, 0xf4f6f8, 0x9b2c2c, 0x2f4766];
    const car = (x, z, ry, color) => {
        const place = (w, h, d, c, dx, y, r) => S.box(w, h, d, c, [x + Math.cos(ry) * dx, y, z - Math.sin(ry) * dx], { r, rot: [0, ry, 0] });
        place(2.7, 0.55, 1.2, color, 0, 0.18, 0.16);
        place(1.5, 0.45, 1.08, 0x2a3743, -0.1, 0.6, 0.16);
        place(1.2, 0.08, 1, color, -0.1, 0.83, 0.03);
        [-0.8, 0.8].forEach((d) => place(0.5, 0.42, 1.24, 0x20262e, d, -0.08, 0.16));
    };
    for (let i = 0; i < 7; i++) {
        const x = -5.2 + i * 1.75;
        S.box(0.06, 0.01, 2.8, 0xe9edf0, [x - 0.87, -0.29, 1.6 + i * 0.17], { r: 0 });
        if (i !== 3) car(x, 1.6 + i * 0.17, Math.PI / 2 - 0.1, CARS[i]);
    }
    for (let i = 0; i < 6; i++) {
        S.box(0.06, 0.01, 2.6, 0xe9edf0, [-6 + i * 2, -0.29, 7.4], { r: 0 });
        S.box(0.06, 0.01, 2.6, 0xe9edf0, [-6 + i * 2, -0.29, 10], { r: 0 });
    }
    S.box(10, 0.01, 0.06, 0xe9edf0, [-1, -0.29, 8.7], { r: 0 });
    enter(halls[2]);
    for (let i = 0; i < 5; i++) car(-6 + i * 3.1, 5.6, 0, CARS[(i * 3 + 1) % 8]);
    for (let x = -9; x < 15; x += 1.2) S.box(0.06, 0.9, 0.06, 0x2f8f5b, [x, 0.15, 7], { r: 0 });
    [0.15, 0.55].forEach((y) => S.box(24, 0.04, 0.04, 0x2f8f5b, [3, y, 7], { r: 0 }));
    put(textPlane(5, 1.25, (g, w, h) => {
        g.fillStyle = "#fbfcfd";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#1f3f7a";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = "700 168px Arial, sans-serif";
        g.fillText("DAEYOUN", w / 2, h / 2 + 10);
    }), -6.4, 0.75, 7.12);
    enter(yard);
    // 왼쪽 야적장: 적재 선반과 컨테이너
    for (let row = 0; row < 2; row++) {
        const z = 8.8 + row * 2.2;
        for (let i = 0; i < 3; i++) {
            const x = -30.4 + i * 1.9 - row * 0.4;
            [-0.85, 0.85].forEach((d) => S.box(0.09, 2.3, 1, 0x3b6fa8, [x + d, 0.85, z], { r: 0 }));
            [0.1, 1.15].forEach((y, l) => {
                S.box(1.7, 0.09, 1, 0xd9702a, [x, y, z], { r: 0 });
                S.box(1.4, 0.72, 0.85, [0x2b3440, 0xe9edf0, 0x7e8b98][(i + row + l) % 3], [x, y + 0.42, z], { r: 0.05 });
            });
        }
    }
    S.box(4.2, 1.7, 1.7, 0xb5553f, [-13.6, 0.55, 3.2], { r: 0.04, rot: [0, 0.45, 0] });
    // 앞쪽 화단과 석축
    S.box(260, 0.5, 3.4, 0x557a3a, [0, -0.2, 13.6], { r: 0 });
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let x = -46; x < 48; x += 1.05) [0, 1, 2, 3].forEach((l) => S.box(0.8 + rnd() * 0.3, 0.62, 0.7, [0xb9b3a8, 0xa39d92, 0xc8c3b8][Math.floor(rnd() * 3)], [x + (l % 2) * 0.5, -0.4 - l * 0.6, 15.4 + l * 0.12], { r: 0.14 }));
    S.box(260, 0.2, 40, 0xb9b6ad, [0, -2.7, 35], { r: 0 });
    // 뒷산 숲
    S.box(260, 0.6, 70, 0x24421f, [0, 11, -44], { r: 0, rot: [0.42, 0, 0] });
    const leaf = new THREE.IcosahedronGeometry(1, 1);
    const forest = new THREE.InstancedMesh(leaf, new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), 3900);
    const m4 = new THREE.Matrix4();
    const q0 = new THREE.Quaternion();
    const tone = new THREE.Color();
    for (let i = 0; i < 3900; i++) {
        const near = i >= 3840;
        const x = near ? -45 + (i - 3840) * 1.55 + rnd() : -70 + rnd() * 140;
        const z = near ? 13 + rnd() : -12.5 - rnd() * 58;
        const size = near ? 0.6 + rnd() * 0.4 : 0.8 + rnd() * 0.9;
        const y = near ? 0.6 : 0.4 + (-12.5 - z) * 0.44 + size * 0.3;
        forest.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q0, new THREE.Vector3(size, size * (near ? 1.1 : 1.5), size)));
        forest.setColorAt(i, tone.setHSL(0.27 + rnd() * 0.08, 0.3 + rnd() * 0.12, 0.09 + rnd() * 0.09));
    }
    forest.receiveShadow = true;
    scene.add(forest);

    /* ---------- 작업자 ---------- */
    // 무릎·팔꿈치만 접히는 미니어처. 원점은 발바닥, 정면은 +z
    function makeWorker({ x, y, z, ry = 0, lab = false, skin = C.skin, scale = 1.36 }) {
        const suit = lab ? 0xf4f7fb : 0x1d3f6e;
        const pants = lab ? 0x5b6b80 : 0x17335a;
        const helmet = lab ? C.white : C.gold;
        const root = new THREE.Group();
        const body = put(new THREE.Group(), 0, 0.6, 0, root);

        const torso = kit().cap(0.235, 0.26, suit, [0, 0.27, 0], { scale: [1.08, 1, 0.86] });
        if (lab) {
            torso.box(0.5, 0.3, 0.4, suit, [0, -0.04, 0], { r: 0.1 });
            torso.box(0.02, 0.5, 0.02, 0xb8c4d2, [0, 0.16, 0.205], { r: 0 });
            torso.box(0.1, 0.12, 0.02, C.blue, [0.12, 0.32, 0.2], { r: 0.01 });
        } else {
            torso.box(0.53, 0.09, 0.43, 0x8a5a34, [0, 0.05, 0], { r: 0.04 });
            torso.box(0.1, 0.08, 0.03, C.gold, [0, 0.05, 0.215], { r: 0.01 });
            [-0.13, 0.13].forEach((dx) => torso.box(0.06, 0.4, 0.03, C.gold, [dx, 0.3, 0.2], { r: 0.01, rot: [-0.08, 0, 0] }));
        }
        body.add(torso.build());

        const neck = put(new THREE.Group(), 0, 0.62, 0, body);
        neck.rotation.x = -0.16;
        const head = put(new THREE.Group(), 0, 0, 0, neck);
        const hk = kit()
            .ball(0.3, skin, [0, 0.24, 0], { scale: [1, 0.95, 0.96] })
            .ball(0.295, C.hair, [0, 0.27, -0.035], { scale: [1.03, 0.92, 0.98] })
            .ball(0.045, skin, [0, 0.165, 0.29])
            .ball(0.055, skin, [-0.3, 0.21, 0.02])
            .ball(0.055, skin, [0.3, 0.21, 0.02]);
        [-0.105, 0.105].forEach((dx) => hk.ball(0.04, 0x1b1f27, [dx, 0.23, 0.275], { scale: [1, 1.25, 0.6] }));
        hk.add(new THREE.SphereGeometry(0.345, 24, 12, 0, TAU, 0, Math.PI / 2), helmet, [0, 0.36, -0.03]);
        hk.cyl(0.36, 0.045, helmet, [0, 0.36, -0.02], { seg: 28 });
        hk.box(0.4, 0.04, 0.14, helmet, [0, 0.365, 0.31], { r: 0.018 });
        hk.add(new THREE.TorusGeometry(0.335, 0.04, 8, 20, Math.PI), helmet, [0, 0.36, -0.03], { rot: [0, Math.PI / 2, 0] });
        head.add(hk.build());

        const limb = (side) => {
            const up = put(new THREE.Group(), side * 0.29, 0.44, 0, body);
            up.add(kit().cap(0.088, 0.2, suit, [0, -0.13, 0]).build());
            const fore = put(new THREE.Group(), 0, -0.28, 0, up);
            fore.add(kit().cap(0.078, 0.16, suit, [0, -0.1, 0]).ball(0.098, lab ? 0x8fc3ee : C.white, [0, -0.27, 0]).build());
            const hand = put(new THREE.Group(), 0, -0.3, 0, fore);
            return { up, fore, hand };
        };
        const leg = (side) => {
            const g = put(new THREE.Group(), side * 0.135, 0.62, 0, root);
            g.add(kit().cap(0.115, 0.28, pants, [0, -0.24, 0]).box(0.22, 0.17, 0.34, 0x3a2a20, [0, -0.535, 0.05], { r: 0.07 }).build());
            return g;
        };
        const w = { root, body, head, L: limb(-1), R: limb(1), legL: leg(-1), legR: leg(1) };
        // 팔 자세: 어깨 앞뒤, 어깨 벌림, 팔꿈치
        w.arm = (a, sx, sz, el) => {
            const s = a === w.L ? -1 : 1;
            a.up.rotation.set(-sx, 0, s * sz);
            a.fore.rotation.x = -el;
        };
        w.walk = (phase, amount) => {
            const k = Math.sin(phase) * 0.6 * amount;
            w.legL.rotation.x = k;
            w.legR.rotation.x = -k;
            w.body.position.y = 0.6 + Math.abs(Math.cos(phase)) * 0.04 * amount;
        };
        root.position.set(x, y, z);
        root.rotation.y = ry;
        root.scale.setScalar(scale);
        zone.add(root);
        const seed = x * 1.7 + y;
        ticks.push(({ t }) => {
            w.body.rotation.z = Math.sin(t * 1.3 + seed) * 0.02;
            w.head.rotation.y = Math.sin(t * 0.7 + seed) * 0.16;
        });
        return w;
    }
    const clipboard = () => kit().box(0.34, 0.44, 0.03, C.wood, [0, 0, 0], { r: 0.02 }).box(0.28, 0.36, 0.02, C.white, [0, -0.01, 0.02], { r: 0.01 }).box(0.12, 0.05, 0.05, C.steel, [0, 0.2, 0.02], { mat: "metal", r: 0.01 }).build();

    /* ---------- 제품: 공정마다 모양이 바뀐다 ---------- */
    const sackKit = (k, x, y, z, ry = 0) => k
        .box(0.78, 0.24, 0.52, C.sack, [x, y + 0.12, z], { r: 0.11, rot: [0, ry, 0] })
        .box(0.4, 0.02, 0.26, C.blue, [x, y + 0.24, z], { r: 0.01, rot: [0, ry, 0] });
    const along = [0, 0, Math.PI / 2];
    const valveBody = (k, color) => k
        .cyl(0.25, 0.42, color, [0, 0.3, 0], { rot: along, seg: 28 })
        .cyl(0.29, 0.12, color, [0, 0.3, 0], { rot: along, seg: 28 })
        .cyl(0.1, 0.24, color, [0, 0.62, 0]);
    const valveEnds = (k, color, gap = 0) => {
        [-1, 1].forEach((s) => k
            .cyl(0.19, 0.12, color, [s * (0.27 + gap), 0.3, 0], { rot: along, seg: 24 })
            .cyl(0.145, 0.34, color, [s * (0.46 + gap), 0.3, 0], { rot: along, seg: 24 })
            .cyl(0.1, 0.36, C.dark, [s * (0.46 + gap), 0.3, 0], { rot: along }));
        return k;
    };
    const cartonKit = (k, x, y, z, s = 0.62) => k
        .box(s, s * 0.86, s, C.carton, [x, y + s * 0.43, z], { r: 0.02 })
        .box(s * 0.16, s * 0.87, s * 1.01, C.tape, [x, y + s * 0.435, z], { r: 0.01 })
        .box(s * 0.26, s * 0.24, 0.01, C.navy, [x + s * 0.28, y + s * 0.3, z + s * 0.505], { r: 0 });
    const fusedRings = (k) => {
        [-0.23, 0.23].forEach((dx) => k.add(new THREE.TorusGeometry(0.215, 0.03, 8, 24), C.orangeDark, [dx, 0.3, 0], { rot: [0, Math.PI / 2, 0] }));
        return k;
    };
    const finalValve = (k) => fusedRings(valveEnds(valveBody(k, C.orange), C.orange))
        .box(0.24, 0.16, 0.24, C.navy, [0, 0.8, 0], { r: 0.04 })
        .box(0.2, 0.2, 0.02, C.white, [0, 0.3, 0.29], { r: 0.01 })
        .box(0.1, 0.1, 0.02, C.dark, [0, 0.3, 0.297], { r: 0 });
    const PRODUCT = {
        sack: () => sackKit(kit(), 0, 0, 0),
        raw: () => valveBody(kit(), 0xf3a45c).box(0.05, 0.05, 0.3, 0xf3a45c, [0.16, 0.5, 0.16], { r: 0.01 }),
        machined: () => valveBody(kit(), C.orange).cyl(0.17, 0.44, C.dark, [0, 0.3, 0], { rot: along }),
        assembled: () => valveEnds(valveBody(kit(), C.orange), C.orange, 0.06),
        fused: () => fusedRings(valveEnds(valveBody(kit(), C.orange), C.orange)),
        final: () => finalValve(kit()),
        box: () => cartonKit(kit(), 0, 0, 0),
    };
    const variantAt = (s, d) => {
        if (s < 4) return "sack";
        if (s === 4) return d < 0.45 ? "sack" : "raw";
        if (s === 5) return "raw";
        if (s === 6) return d < 0.65 ? "raw" : "machined";
        if (s < 9) return "machined";
        if (s === 9) return d < 0.6 ? "machined" : "assembled";
        if (s === 10) return "assembled";
        if (s === 11) return d < 0.72 ? "assembled" : "fused";
        if (s < 16) return "fused";
        if (s === 16) return d < 0.5 ? "fused" : "final";
        if (s === 17) return "final";
        if (s === 18) return d < 0.55 ? "final" : "box";
        return d < 0.25 ? "box" : null;
    };
    const templates = Object.fromEntries(Object.entries(PRODUCT).map(([k, f]) => [k, f().build()]));
    const from = new THREE.Vector3();
    const items = SLOTS.map(() => {
        const g = new THREE.Group();
        const v = {};
        for (const [k, tpl] of Object.entries(templates)) g.add(v[k] = tpl.clone());
        scene.add(g);
        return { g, v };
    });
    ticks.push(({ n, p, d }) => {
        items.forEach(({ g, v }, k) => {
            const s = (k + n) % SLOTS.length;
            const moving = p < MOVE;
            const prev = Math.max(0, s - 1);
            const e = moving ? seg(p, 0, MOVE) : 1;
            let lift = 0;
            let shift = 0;
            let scale = s === 0 ? seg(p, 0.02, MOVE) : 1;
            const name = moving && s > 0 ? variantAt(prev, 1) : variantAt(s, moving ? 0 : d);
            if (!moving) {
                if (s === 13) {
                    // 수압 검사: 수조로 옮겨 담갔다가 되돌린다
                    const over = pulse(d, 0.05, 0.22, 0.78, 0.95);
                    const dip = pulse(d, 0.2, 0.34, 0.66, 0.8);
                    shift = lerp(0, -0.75 - BELT_Z, over);
                    lift = Math.sin(over * Math.PI / 2) * 0.95 - dip * 1.25;
                }
                if (s === 18) scale = 1 - 0.35 * pulse(d, 0.42, 0.54, 0.55, 0.68);
            }
            const [ha, xa, za] = SLOTS[prev];
            const [hb, xb, zb] = SLOTS[s];
            from.set(xa, BELT_Y, za).applyMatrix4(halls[ha].g.matrixWorld);
            g.position.set(xb, BELT_Y + lift, zb + shift).applyMatrix4(halls[hb].g.matrixWorld).lerpVectors(from, g.position, e);
            g.rotation.y = lerp(HALLS[ha].ry, HALLS[hb].ry, e);
            g.scale.setScalar(Math.max(0.001, scale));
            for (const key in v) v[key].visible = key === name;
        });
    });

    /* ---------- 공용 소품 ---------- */
    const pallet = (k, x, y, z) => {
        k.box(1.5, 0.07, 1.1, C.wood, [x, y + 0.15, z], { r: 0.01 });
        [-0.6, 0, 0.6].forEach((dx) => k.box(0.14, 0.12, 1.1, 0x9a6f40, [x + dx, y + 0.06, z], { r: 0.01 }));
        return k;
    };
    const sackPallet = (k, x, y, z, layers = 3) => {
        pallet(k, x, y, z);
        for (let l = 0; l < layers; l++) [-0.38, 0.38].forEach((dx) => [-0.27, 0.27].forEach((dz) => sackKit(k, x + dx, y + 0.18 + l * 0.23, z + dz)));
        return k;
    };
    const lamp = (x, y, z) => {
        S.cyl(0.03, 0.3, C.steel, [x, y + 0.15, z], { mat: "metal" });
        [C.green, C.gold, C.red].forEach((c, i) => S.cyl(0.075, 0.13, c, [x, y + 0.36 + i * 0.14, z], { mat: i === 0 ? "glow" : "matte" }));
    };
    const screen = (x, y, z, w, h, opt = {}) => {
        S.box(w, h, 0.09, C.dark, [x, y, z], { r: 0.03, ...opt });
        S.box(w - 0.1, h - 0.1, 0.02, 0x0f4c8a, [x, y, z + 0.05], { r: 0.01, mat: "glow" });
        for (let i = 0; i < 4; i++) {
            const bh = (h - 0.24) * [0.45, 0.75, 0.6, 1][i];
            S.box(0.07, bh, 0.02, i === 3 ? C.gold : 0x8fd0ff, [x - w * 0.27 + i * w * 0.18, y - (h - 0.24) / 2 + bh / 2, z + 0.065], { r: 0, mat: "glow" });
        }
    };
    const dots = (count, r, color, mat) => Array.from({ length: count }, () => {
        const m = kit().ball(r, color, [0, 0, 0], { mat }).build();
        zone.add(m);
        return m;
    });

    /* ---------- 입고: 트럭과 지게차 ---------- */
    const wheels = (list, z) => list.forEach((x) => [-1, 1].forEach((s) => {
        S.cyl(0.46, 0.28, 0x20262e, [x, 0.46 - 0.3, z + s * 0.85], { rot: [Math.PI / 2, 0, 0], seg: 28 });
        S.cyl(0.22, 0.3, C.steel, [x, 0.46 - 0.3, z + s * 0.86], { rot: [Math.PI / 2, 0, 0], mat: "metal" });
    }));
    const cab = (x, dir, z) => {
        S.box(1.5, 1.9, 2, C.orange, [x, 1.4, z], { r: 0.22 });
        S.box(0.7, 0.75, 1.7, 0x1f3a57, [x + dir * 0.44, 1.78, z], { r: 0.12 });
        S.box(0.7, 0.62, 2.04, 0x1f3a57, [x + dir * 0.2, 1.8, z], { r: 0.1 });
        S.box(0.2, 0.3, 2.06, C.dark, [x + dir * 0.72, 0.55, z], { r: 0.06 });
        [-0.7, 0.7].forEach((dz) => S.box(0.08, 0.18, 0.32, 0xfff3c4, [x + dir * 0.75, 0.95, z + dz], { mat: "glow", r: 0.03 }));
    };
    const makeLift = () => {
        const lift = new THREE.Group();
        lift.add(kit()
            .box(1.25, 0.5, 0.95, C.orange, [-0.15, 0.5, 0], { r: 0.12 })
            .box(0.45, 0.7, 0.95, C.dark, [-0.65, 0.6, 0], { r: 0.1 })
            .box(0.45, 0.12, 0.5, C.dark, [-0.25, 0.82, 0], { r: 0.04 })
            .box(1.05, 0.07, 0.95, C.dark, [-0.15, 2.3, 0], { r: 0.03 })
            .bar([0.35, 0.7, 0.42], [0.25, 2.3, 0.42], 0.035, C.dark).bar([0.35, 0.7, -0.42], [0.25, 2.3, -0.42], 0.035, C.dark)
            .bar([-0.6, 0.9, 0.42], [-0.6, 2.3, 0.42], 0.035, C.dark).bar([-0.6, 0.9, -0.42], [-0.6, 2.3, -0.42], 0.035, C.dark)
            .box(0.09, 2.1, 0.09, C.steel, [0.6, 1.15, 0.28], { mat: "metal", r: 0.01 }).box(0.09, 2.1, 0.09, C.steel, [0.6, 1.15, -0.28], { mat: "metal", r: 0.01 })
            .bar([0.3, 0.75, 0], [0.12, 1.1, 0], 0.03, C.dark)
            .cyl(0.26, 0.2, 0x20262e, [0.32, 0.26, 0.45], { rot: [Math.PI / 2, 0, 0] }).cyl(0.26, 0.2, 0x20262e, [0.32, 0.26, -0.45], { rot: [Math.PI / 2, 0, 0] })
            .cyl(0.22, 0.2, 0x20262e, [-0.55, 0.22, 0.45], { rot: [Math.PI / 2, 0, 0] }).cyl(0.22, 0.2, 0x20262e, [-0.55, 0.22, -0.45], { rot: [Math.PI / 2, 0, 0] })
            .build());
        const forks = put(kit().box(1.2, 0.05, 0.12, C.steel, [1.25, 0, 0.26], { mat: "metal", r: 0.01 }).box(1.2, 0.05, 0.12, C.steel, [1.25, 0, -0.26], { mat: "metal", r: 0.01 }).box(0.07, 0.5, 0.8, C.dark, [0.68, 0.22, 0], { r: 0.01 }).build(), 0, 0.1, 0, lift);
        const driver = makeWorker({ x: 0, y: 0, z: 0, scale: 1 });
        lift.add(driver.root);
        driver.root.position.set(-0.28, 0.38, 0);
        driver.root.rotation.y = Math.PI / 2;
        driver.legL.rotation.x = driver.legR.rotation.x = -1.35;
        driver.arm(driver.L, 1.15, -0.25, 0.5);
        driver.arm(driver.R, 1.15, -0.25, 0.5);
        return { lift, forks };
    };

    // 앞마당에서 트럭의 원료를 내려 왼쪽 동 투입구로 옮긴다
    enter(yard);
    {
        const z = 7;
        cab(-10.9, 1, z);
        S.box(5, 0.22, 2, C.dark, [-14.1, 0.72, z], { r: 0.04 });
        wheels([-15.7, -14.5, -11], z);
        sackPallet(S, -12.6, 0.83, z);
        sackPallet(S, -14.25, 0.83, z);
        const { lift, forks } = makeLift();
        put(lift, -17.5, -0.3, z);
        const load = put(sackPallet(kit(), 0, 0, 0, 3).build(), 0, 0, 0);
        const landed = put(sackPallet(kit(), 0, 0, 0, 3).build(), -23.4, -0.3, z);
        ticks.push(({ t }) => {
            const v = (t / (T * 3)) % 1;
            lift.position.x = keys(v, [[0.05, -17.5], [0.16, -19.8], [0.28, -19.8], [0.42, -21.9], [0.48, -21.9], [0.58, -19.8], [0.7, -19.8], [0.84, -17.5]]);
            lift.rotation.y = keys(v, [[0.15, 0], [0.29, Math.PI], [0.57, Math.PI], [0.71, TAU]]);
            const h = keys(v, [[0, 1.21], [0.04, 1.35], [0.16, 1.35], [0.28, 0.4], [0.42, 0.4], [0.47, 0.08], [0.7, 0.08], [0.82, 1.21]]);
            forks.position.y = h;
            load.visible = v < 0.47 || v > 0.86;
            load.position.set(lift.position.x + Math.cos(lift.rotation.y) * 1.5, h - 0.38, z - Math.sin(lift.rotation.y) * 1.5);
            load.rotation.y = lift.rotation.y;
            landed.visible = v >= 0.47 || v < 0.34;
        });
        const signal = makeWorker({ x: -18.6, y: -0.3, z: 9.4, ry: -0.5 });
        ticks.push(({ t }) => {
            signal.arm(signal.L, 2.5 + Math.sin(t * 3) * 0.25, 0.35, 0.3);
            signal.arm(signal.R, 2.2 + Math.sin(t * 3 + 1.2) * 0.25, 0.4, 0.4);
        });
        // 포대를 투입구 벨트에 올리는 작업자
        const loader = makeWorker({ x: -24.5, y: -0.3, z: 5.2, ry: 0.5, skin: C.skin2 });
        const bag = put(sackKit(kit(), 0, -0.12, 0).build(), 0, 0.12, 0.5, loader.body);
        ticks.push(({ p }) => {
            const turn = pulse(p, 0.5, 0.7, 0.8, 0.98);
            loader.root.rotation.y = 0.5 - turn * 1.9;
            const carry = p > 0.35 && p < 0.76;
            bag.visible = carry;
            const up = carry ? 1.15 : 0.75;
            loader.arm(loader.L, up, -0.1, 0.45);
            loader.arm(loader.R, up, -0.1, 0.45);
            loader.body.rotation.x = pulse(p, 0.2, 0.34, 0.36, 0.5) * 0.35;
        });
    }

    /* ---------- 1 수입 검사 ---------- */
    enter(halls[0]);
    {
        const [x, y] = [-5.6, 0];
        sackPallet(S, x - 1.9, y, -2.1, 4);
        S.box(3.4, 0.1, 0.9, C.white, [x + 0.6, y + 0.95, -2], { r: 0.03 });
        S.box(3.2, 0.86, 0.75, C.sky, [x + 0.6, y + 0.45, -2], { r: 0.03 });
        // 용융지수 측정기
        S.box(0.6, 0.3, 0.55, C.dark, [x - 0.5, y + 1.15, -1.95]);
        S.box(0.12, 1.4, 0.12, C.steel, [x - 0.7, y + 1.9, -2.1], { mat: "metal" });
        S.cyl(0.17, 0.5, C.steel, [x - 0.4, y + 1.85, -1.95], { mat: "metal" });
        const weight = put(kit().cyl(0.2, 0.22, C.dark, [0, 0, 0]).cyl(0.04, 0.5, C.steel, [0, -0.25, 0], { mat: "metal" }).build(), x - 0.4, y + 2.5, -1.95);
        // 산화유도시간·수분 측정기
        S.box(0.85, 0.72, 0.6, C.white, [x + 0.6, y + 1.36, -2], { r: 0.08 });
        screen(x + 0.6, y + 1.42, -1.68, 0.56, 0.36);
        S.cyl(0.32, 0.2, C.white, [x + 1.65, y + 1.1, -1.95]);
        S.cyl(0.24, 0.16, C.blue, [x + 1.65, y + 1.28, -1.95]);
        const drop = dots(1, 0.05, C.gold, "glow")[0];
        ticks.push(({ d, t }) => {
            weight.position.y = y + 2.55 - 0.28 * seg(d, 0.1, 0.8);
            const f = (t * 0.7) % 1;
            drop.position.set(x - 0.4, y + 1.58 - f * 0.26, -1.68);
            drop.scale.setScalar(0.6 + f * 0.5);
        });
        const a = makeWorker({ x: x - 0.75, y, z: 0.2, lab: true });
        const cb = put(clipboard(), 0.02, 0.02, 0.12, a.L.hand);
        cb.rotation.set(1.1, 0.2, 0);
        const b = makeWorker({ x: x + 0.75, y, z: 0.2, lab: true, ry: -0.35, skin: C.skin2 });
        const probe = put(kit().cyl(0.03, 0.42, C.steel, [0, -0.18, 0], { mat: "metal" }).cyl(0.045, 0.18, C.gold, [0, 0.08, 0]).build(), 0, 0, 0.02, b.R.hand);
        ticks.push(({ t, d }) => {
            a.arm(a.L, 0.75, 0.05, 1.25);
            a.arm(a.R, 0.8 + Math.sin(t * 9) * 0.04, -0.35, 1.15 + Math.sin(t * 7) * 0.08);
            a.head.rotation.x = 0.11;
            const poke = pulse(d, 0.15, 0.3, 0.7, 0.9);
            b.arm(b.R, 0.9 + poke * 0.35 + Math.sin(t * 6) * 0.06 * poke, -0.2, 0.7 - poke * 0.4);
            b.arm(b.L, 0.7, -0.05, 0.7);
            b.body.rotation.x = poke * 0.22;
            b.head.rotation.x = 0.06 + poke * 0.15;
            probe.rotation.x = 1.2;
        });
    }

    /* ---------- 2 사출 성형 ---------- */
    {
        const [x, y] = [0, 0];
        S.box(3.6, 0.9, 1.3, C.white, [x - 1.5, y + 0.45, -1.9], { r: 0.06 });
        S.box(3.6, 0.16, 1.32, C.blue, [x - 1.5, y + 0.76, -1.9], { r: 0.03 });
        S.cyl(0.24, 2.4, C.steel, [x - 1.5, y + 1.5, -1.8], { rot: along, mat: "metal" });
        [-2.2, -1.6, -1].forEach((dx) => S.cyl(0.29, 0.34, C.orange, [x + dx, y + 1.5, -1.8], { rot: along }));
        S.cyl(0.18, 0.85, C.white, [x - 2.4, y + 2.15, -1.8], { top: 0.58, seg: 28 });
        S.cyl(0.6, 0.1, C.blue, [x - 2.4, y + 2.6, -1.8], { seg: 28 });
        // 금형 프레스 (벨트를 걸친다)
        S.bar([x - 0.4, y + 1.5, -1.8], [x, y + 2.5, 0.4], 0.11, C.steel, { mat: "metal" });
        S.box(1.7, 0.36, 1.7, C.navy, [x, y + 3.05, BELT_Z - 0.05], { r: 0.06 });
        [[-0.72, 0.28], [0.72, 0.28], [-0.72, 1.62], [0.72, 1.62]].forEach(([dx, z]) => S.cyl(0.075, 3, C.steel, [x + dx, y + 1.5, z], { mat: "metal" }));
        S.box(1.7, 0.3, 1.7, C.navy, [x, y + 0.42, BELT_Z - 0.05], { r: 0.06 });
        lamp(x + 0.6, y + 3.2, 0.4);
        const die = put(kit().box(1.56, 0.3, 1.5, C.blue, [0, 0.55, 0]).box(1, 0.7, 0.86, C.steel, [0, 0.2, 0], { mat: "metal", r: 0.03 }).cyl(0.16, 1, C.steel, [0, 1.1, 0], { mat: "metal" }).build(), x, 0, BELT_Z);
        ticks.push(({ d }) => {
            die.position.y = y + 2.1 - 1.12 * pulse(d, 0.12, 0.34, 0.62, 0.84);
        });
        // 원료 투입
        S.box(0.8, 0.75, 0.8, C.gold, [x - 3.2, y + 0.38, -0.75], { r: 0.04 });
        const feeder = makeWorker({ x: x - 3.15, y: y + 0.75, z: -0.75, ry: 2.5 });
        const sackInHand = put(sackKit(kit(), 0, -0.12, 0).build(), 0, 0.42, 0.52, feeder.body);
        const pellets = dots(6, 0.045, C.white, "matte");
        ticks.push(({ t, d }) => {
            const pour = pulse(d, 0.1, 0.35, 0.75, 0.95);
            feeder.arm(feeder.L, 1.5, -0.1, 0.35);
            feeder.arm(feeder.R, 1.5, -0.1, 0.35);
            sackInHand.rotation.x = pour * 0.75;
            feeder.body.rotation.x = pour * 0.12;
            pellets.forEach((m, i) => {
                const f = (t * 1.6 + i / 6) % 1;
                m.visible = pour > 0.6;
                m.position.set(x - 2.6 + Math.sin(i * 9) * 0.12, y + 3 - f * 0.5, -1.55 + Math.cos(i * 5) * 0.1);
            });
        });
        // 초품 검사
        const qa = makeWorker({ x: x + 1.75, y, z: 0.15, skin: C.skin2 });
        const sample = put(templates.raw.clone(), 0, 0.02, 0.5, qa.body);
        sample.scale.setScalar(0.7);
        ticks.push(({ t }) => {
            qa.arm(qa.L, 0.85, -0.25, 0.75);
            qa.arm(qa.R, 0.85, -0.25, 0.75);
            sample.rotation.y = Math.sin(t * 1.1) * 1.1;
            qa.head.rotation.x = 0.08;
        });
    }

    /* ---------- 3 기계 가공 ---------- */
    {
        const [x, y] = [5.6, 0];
        S.box(2.7, 2.9, 0.12, C.white, [x, y + 1.45, -0.7], { r: 0.03 });
        S.box(2.7, 0.55, 2.5, C.white, [x, y + 2.75, 0.55], { r: 0.1 });
        S.box(2.72, 0.14, 2.52, C.blue, [x, y + 2.52, 0.55], { r: 0.03 });
        S.box(2.7, 0.55, 0.14, C.white, [x, y + 0.28, 1.75], { r: 0.04 });
        [-1.28, 1.28].forEach((dx) => {
            S.box(0.14, 2.5, 0.14, C.white, [x + dx, y + 1.25, 1.74], { r: 0.03 });
            S.box(0.12, 1, 1.1, C.white, [x + dx, y + 2.05, -0.1], { r: 0.03 });
        });
        S.box(2.4, 1.95, 0.03, 0xbfe0ff, [x, y + 1.5, 1.76], { mat: "glass", r: 0 });
        S.box(2.4, 1.9, 0.02, 0x33475e, [x, y + 1.5, -0.62], { r: 0 });
        lamp(x - 1, y + 3.02, 0.4);
        screen(x + 0.75, y + 2.78, 1.78, 0.7, 0.36);
        const spindle = put(kit().cyl(0.2, 0.7, C.steel, [0, 0.75, 0], { mat: "metal" }).cyl(0.11, 0.24, C.dark, [0, 0.3, 0]).build(), x, y, BELT_Z);
        const tool = put(kit().cyl(0.035, 0.34, C.steel, [0, 0, 0], { mat: "metal" }).box(0.16, 0.05, 0.03, C.gold, [0, -0.12, 0], { r: 0.01 }).build(), 0, 0.06, 0, spindle);
        const chips = dots(10, 0.032, C.orange, "glow");
        ticks.push(({ t, d }) => {
            const cut = pulse(d, 0.08, 0.22, 0.8, 0.95);
            spindle.position.set(x + Math.sin(t * 2.1) * 0.24 * cut, y + 2.15 - cut * 0.42, BELT_Z);
            tool.rotation.y = t * 26;
            chips.forEach((m, i) => {
                const f = (t * 1.9 + i * 0.1) % 1;
                m.visible = cut > 0.8;
                m.position.set(spindle.position.x + Math.cos(i * 2.4) * f * 0.7, y + 1.62 + f * 0.35 - f * f * 0.95, BELT_Z + Math.sin(i * 2.4) * f * 0.5);
            });
        });
        S.box(0.12, 1.1, 0.12, C.steel, [x + 1.75, y + 0.55, 0.15], { mat: "metal" });
        S.box(0.62, 0.42, 0.16, C.navy, [x + 1.75, y + 1.2, 0.15], { r: 0.04, rot: [0.5, -0.5, 0] });
        const op = makeWorker({ x: x + 2.1, y, z: -0.55, ry: -0.35 });
        ticks.push(({ t }) => {
            op.arm(op.L, 0.95 + Math.sin(t * 5) * 0.07, -0.15, 0.75);
            op.arm(op.R, 0.95 + Math.sin(t * 5 + 2) * 0.09, -0.15, 0.75);
            op.head.rotation.x = 0.08;
        });
    }

    /* ---------- 4 사전 조립 ---------- */
    enter(halls[1]);
    {
        const [x, y] = [-5.6, 0];
        // 부품 선반
        [0.5, 1.3, 2.1].forEach((h, r) => {
            S.box(4, 0.07, 0.8, C.steel, [x, y + h, -2.5], { r: 0.01 });
            for (let i = 0; i < 5; i++) {
                const bx = x - 1.55 + i * 0.78;
                S.box(0.62, 0.32, 0.6, (i + r) % 2 ? C.blue : C.navy, [bx, y + h + 0.2, -2.45], { r: 0.04 });
                [-0.14, 0.14].forEach((dx) => S.ball(0.13, i % 2 ? C.steel : C.orange, [bx + dx, y + h + 0.38, -2.42], { mat: i % 2 ? "metal" : "matte" }));
            }
        });
        [-2, 2].forEach((dx) => S.box(0.08, 2.4, 0.7, C.navy, [x + dx, y + 1.2, -2.5], { r: 0.01 }));
        const ends = [-1, 1].map((s) => put(kit()
            .cyl(0.19, 0.12, C.orange, [s * 0.33, 0.3, 0], { rot: along })
            .cyl(0.145, 0.34, C.orange, [s * 0.52, 0.3, 0], { rot: along }).build(), x, y + BELT_Y, BELT_Z));
        const team = [-1.2, 0, 1.2].map((dx, i) => makeWorker({ x: x + dx, y, z: 0.18, ry: -dx * 0.35, skin: i === 1 ? C.skin2 : C.skin }));
        const wrench = put(kit().box(0.05, 0.4, 0.05, C.steel, [0, -0.1, 0], { mat: "metal", r: 0.01 }).box(0.14, 0.1, 0.06, C.red, [0, 0.08, 0], { r: 0.02 }).build(), 0, -0.02, 0.05, team[1].R.hand);
        wrench.rotation.x = 1.2;
        ticks.push(({ t, d }) => {
            ends.forEach((m, i) => {
                const s = i ? 1 : -1;
                const k = seg(d, 0.15, 0.55);
                m.visible = d > 0.02 && d < 0.6;
                m.position.set(x + s * (1 - k) * 0.62, y + BELT_Y + Math.sin(k * Math.PI) * 0.18, BELT_Z);
            });
            const push = pulse(d, 0.15, 0.55, 0.7, 0.9);
            [team[0], team[2]].forEach((w, i) => {
                const inner = i ? w.L : w.R;
                const outer = i ? w.R : w.L;
                w.arm(inner, 1.05, -0.1 - push * 0.4, 0.35);
                w.arm(outer, 0.95, -0.15, 0.6);
                w.body.rotation.x = 0.12;
                w.head.rotation.x = 0.11;
            });
            const mid = team[1];
            mid.arm(mid.R, 1.05 + Math.sin(t * 8) * 0.12 * seg(d, 0.5, 0.6), -0.3, 0.55);
            mid.arm(mid.L, 1, -0.3, 0.5);
            mid.head.rotation.x = 0.13;
        });
    }

    /* ---------- 5 용착 ---------- */
    {
        const [x, y] = [0, 0];
        S.box(2.6, 0.42, 1.7, C.navy, [x, y + 0.3, BELT_Z], { r: 0.06 });
        S.box(2.6, 2.7, 0.5, C.white, [x, y + 1.35, -0.35], { r: 0.1 });
        S.box(2.62, 0.16, 0.52, C.orange, [x, y + 2.3, -0.34], { r: 0.03 });
        screen(x - 0.7, y + 1.95, -0.06, 0.8, 0.5);
        S.box(2.6, 0.24, 1.3, C.white, [x, y + 2.62, 0.35], { r: 0.06 });
        lamp(x + 1, y + 2.74, 0.2);
        [-1, 1].forEach((s) => S.bar([x + s * 1.25, y + 1.05, 0.1], [x + s * 0.4, y + 1.05, 0.1], 0.05, C.steel, { mat: "metal" }));
        const jaws = [-1, 1].map((s) => put(kit()
            .box(0.26, 0.72, 0.8, C.steel, [0, 0.3, 0], { mat: "metal", r: 0.04 })
            .box(0.16, 0.3, 0.86, C.blue, [s * 0.18, 0.3, 0]).build(), x, y + BELT_Y, BELT_Z));
        const heaters = [-1, 1].map((s) => put(kit().add(new THREE.TorusGeometry(0.27, 0.05, 10, 28), 0xff6a2a, [0, 0, 0], { mat: "glow", rot: [0, Math.PI / 2, 0] }).build(), x + s * 0.25, y + BELT_Y + 0.3, BELT_Z));
        ticks.push(({ t, d }) => {
            const grip = pulse(d, 0.05, 0.25, 0.8, 0.95);
            const press = seg(d, 0.55, 0.72);
            jaws.forEach((m, i) => { m.position.x = x + (i ? 1 : -1) * (1.12 - grip * 0.28 - press * grip * 0.07); });
            const heat = pulse(d, 0.25, 0.4, 0.7, 0.85);
            heaters.forEach((m) => {
                m.visible = heat > 0.02;
                m.scale.setScalar(0.92 + heat * 0.1 + Math.sin(t * 14) * 0.015);
            });
        });
        const op = makeWorker({ x: x + 1.95, y, z: 0.1, ry: -0.6 });
        S.box(0.1, 1, 0.1, C.steel, [x + 1.62, y + 0.5, 0.45], { mat: "metal" });
        const lever = put(kit().cyl(0.03, 0.5, C.dark, [0, 0.22, 0]).ball(0.08, C.red, [0, 0.48, 0]).build(), x + 1.62, y + 1, 0.45);
        ticks.push(({ d }) => {
            const pull = pulse(d, 0.05, 0.25, 0.8, 0.95);
            lever.rotation.x = 0.3 - pull * 0.6;
            op.arm(op.R, 1.15 - pull * 0.25, -0.25, 0.7 + pull * 0.35);
            op.arm(op.L, 0.3, 0.1, 0.5);
            op.head.rotation.x = 0.04;
        });
        // 24시간 안정화 선반
        const rx = x + 2.75;
        [0.45, 1.15, 1.85].forEach((h) => {
            S.box(1.9, 0.06, 0.8, C.steel, [rx, y + h, -2.3], { r: 0.01 });
            [-0.5, 0.5].forEach((dx) => {
                S.cyl(0.19, 0.34, C.orange, [rx + dx, y + h + 0.24, -2.25], { rot: along });
                S.cyl(0.12, 0.82, C.orange, [rx + dx, y + h + 0.24, -2.25], { rot: along });
                S.cyl(0.07, 0.2, C.orange, [rx + dx, y + h + 0.45, -2.25]);
            });
        });
        [-0.95, 0.95].forEach((dx) => S.box(0.07, 2.5, 0.75, C.navy, [rx + dx, y + 1.25, -2.3], { r: 0.01 }));
        S.cyl(0.42, 0.09, C.navy, [rx, y + 3, -2.2], { rot: [Math.PI / 2, 0, 0], seg: 32 });
        S.cyl(0.36, 0.1, C.white, [rx, y + 3, -2.18], { rot: [Math.PI / 2, 0, 0], seg: 32 });
        const hour = put(kit().box(0.045, 0.2, 0.02, C.dark, [0, 0.09, 0], { r: 0 }).build(), rx, y + 3, -2.11);
        const minute = put(kit().box(0.03, 0.3, 0.02, C.red, [0, 0.14, 0], { r: 0 }).build(), rx, y + 3, -2.09);
        ticks.push(({ t }) => {
            minute.rotation.z = -t * 2.4;
            hour.rotation.z = -t * 0.2;
        });
    }

    /* ---------- 6 공정 검사 ---------- */
    {
        const [x, y] = [5.6, 0];
        const tz = -0.75;
        S.box(2.3, 0.3, 1.3, C.navy, [x, y + 0.15, tz], { r: 0.04 });
        S.box(2.1, 0.86, 1.1, 0x4aa3e8, [x, y + 0.75, tz], { mat: "water", r: 0.02 });
        S.box(2.2, 1.1, 1.2, 0xcfeaff, [x, y + 0.85, tz], { mat: "glass", r: 0.02 });
        [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]].forEach(([dx, dz]) => S.box(0.07, 1.15, 0.07, C.steel, [x + dx, y + 0.87, tz + dz], { mat: "metal", r: 0.01 }));
        const bubbles = dots(10, 0.045, 0xffffff, "glow");
        ticks.push(({ t, d }) => {
            const on = d > 0.34 && d < 0.68;
            bubbles.forEach((m, i) => {
                const f = (t * 0.9 + i * 0.1) % 1;
                m.visible = on;
                m.position.set(x + Math.sin(i * 7.3) * 0.75, y + 0.45 + f * 0.7, tz + Math.cos(i * 4.1) * 0.35);
                m.scale.setScalar(0.5 + f * 0.6);
            });
        });
        // 압력계
        S.box(0.9, 1.9, 0.5, C.white, [x + 1.9, y + 0.95, -2.2], { r: 0.06 });
        S.cyl(0.4, 0.1, C.navy, [x + 1.9, y + 2.25, -1.95], { rot: [Math.PI / 2, 0, 0], seg: 32 });
        S.cyl(0.34, 0.11, C.white, [x + 1.9, y + 2.25, -1.93], { rot: [Math.PI / 2, 0, 0], seg: 32 });
        S.bar([x + 1.5, y + 1.4, -2], [x + 0.9, y + 1.4, -1.2], 0.05, C.dark);
        screen(x - 0.8, y + 2.2, -2.7, 1.3, 0.8);
        S.box(1.5, 0.95, 0.6, C.sky, [x - 0.8, y + 0.48, -2.5], { r: 0.04 });
        const needle = put(kit().box(0.04, 0.27, 0.02, C.red, [0, 0.11, 0], { r: 0 }).build(), x + 1.9, y + 2.25, -1.86);
        ticks.push(({ t, d }) => {
            const k = pulse(d, 0.32, 0.5, 0.64, 0.8);
            needle.rotation.z = 2 - k * 3.4 + Math.sin(t * 20) * 0.03 * k;
        });
        const a = makeWorker({ x: x - 1.65, y, z: 0, ry: 1.0, lab: true, skin: C.skin2 });
        const cb = put(clipboard(), 0.02, 0.02, 0.12, a.L.hand);
        cb.rotation.set(1.1, 0.2, 0);
        const b = makeWorker({ x: x + 1.65, y, z: 0, ry: -0.9, lab: true });
        ticks.push(({ t, d }) => {
            a.arm(a.L, 0.75, 0.05, 1.25);
            a.arm(a.R, 0.85, -0.35, 1.15 + Math.sin(t * 8) * 0.08);
            a.head.rotation.x = 0.08;
            const point = pulse(d, 0.3, 0.42, 0.62, 0.75);
            b.arm(b.R, 0.6 + point * 0.7, -0.1, 0.8 - point * 0.6);
            b.arm(b.L, 0.5, 0, 0.9);
            b.body.rotation.x = point * 0.16;
        });
    }

    /* ---------- 7 최종 조립 ---------- */
    enter(halls[2]);
    {
        const [x, y] = [-5.6, 0];
        S.box(4.2, 0.9, 0.8, C.sky, [x, y + 0.45, -2.4], { r: 0.04 });
        S.box(4.3, 0.09, 0.9, C.white, [x, y + 0.94, -2.4], { r: 0.02 });
        [-1.6, -0.75, 0.1].forEach((dx) => put(templates.final.clone(), x + dx, y + 0.98, -2.3).scale.setScalar(0.75));
        // 추적용 QR 화면
        S.box(1.2, 1.2, 0.1, C.dark, [x + 1.25, y + 1.85, -2.6], { r: 0.04 });
        const qr = document.createElement("canvas");
        qr.width = qr.height = 23;
        const g = qr.getContext("2d");
        g.fillStyle = "#ffffff";
        g.fillRect(0, 0, 23, 23);
        g.fillStyle = "#003466";
        for (let i = 0; i < 19; i++) for (let j = 0; j < 19; j++) if ((i * 7 + j * 13 + i * j * 3) % 5 < 2) g.fillRect(i + 2, j + 2, 1, 1);
        [[2, 2], [14, 2], [2, 14]].forEach(([i, j]) => {
            g.fillStyle = "#ffffff";
            g.fillRect(i - 1, j - 1, 9, 9);
            g.fillStyle = "#003466";
            g.fillRect(i, j, 7, 7);
            g.fillStyle = "#ffffff";
            g.fillRect(i + 1, j + 1, 5, 5);
            g.fillStyle = "#003466";
            g.fillRect(i + 2, j + 2, 3, 3);
        });
        const tex = new THREE.CanvasTexture(qr);
        tex.magFilter = THREE.NearestFilter;
        tex.colorSpace = THREE.SRGBColorSpace;
        put(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex })), x + 1.25, y + 1.85, -2.54);

        const fitter = makeWorker({ x: x - 0.45, y, z: 0.18, ry: 0.25 });
        const key = put(kit().cyl(0.035, 0.5, C.steel, [0, 0.25, 0], { mat: "metal" }).box(0.62, 0.07, 0.07, C.red, [0, 0.5, 0], { r: 0.03 }).build(), x, y + BELT_Y + 0.72, BELT_Z);
        ticks.push(({ t, d }) => {
            const on = pulse(d, 0.05, 0.2, 0.55, 0.7);
            key.visible = on > 0.05;
            key.position.y = y + BELT_Y + 0.72 + (1 - on) * 0.4;
            key.rotation.y = Math.sin(t * 5) * 0.9;
            fitter.arm(fitter.R, 1.35 + Math.sin(t * 5) * 0.12 * on, -0.15, 0.3);
            fitter.arm(fitter.L, 1.35 - Math.sin(t * 5) * 0.12 * on, -0.35, 0.3);
            fitter.head.rotation.x = 0.08;
        });
        const scan = makeWorker({ x: x + 1.25, y, z: 0.25, ry: -0.75, skin: C.skin2 });
        put(kit().box(0.2, 0.36, 0.05, C.dark, [0, 0, 0], { r: 0.03 }).box(0.16, 0.3, 0.02, 0x7fd0ff, [0, 0, -0.025], { mat: "glow", r: 0.01 }).build(), 0, -0.04, 0.08, scan.R.hand);
        const beam = put(kit().box(0.5, 0.02, 0.02, C.green, [0, 0, 0], { mat: "glow", r: 0 }).build(), x, y + BELT_Y + 0.3, BELT_Z + 0.32);
        ticks.push(({ t, d }) => {
            const on = pulse(d, 0.62, 0.72, 0.9, 0.98);
            scan.arm(scan.R, 0.7 + on * 0.55, -0.15, 0.9 - on * 0.5);
            scan.arm(scan.L, 0.25, 0.1, 0.5);
            scan.head.rotation.x = 0.06;
            beam.visible = on > 0.3;
            beam.position.y = y + BELT_Y + 0.3 + Math.sin(t * 9) * 0.16;
        });
    }

    /* ---------- 8 포장·출하 ---------- */
    {
        const [x, y] = [0, 0];
        // 빈 상자와 적재 상자
        S.box(1.7, 0.06, 0.8, C.steel, [x - 1.1, y + 1, -2.4], { r: 0.01 });
        S.box(1.6, 0.95, 0.7, C.sky, [x - 1.1, y + 0.48, -2.4], { r: 0.03 });
        for (let i = 0; i < 6; i++) S.box(1.1, 0.06, 0.6, i % 2 ? C.carton : C.tape, [x - 1.1, y + 1.07 + i * 0.065, -2.4], { r: 0.01 });
        pallet(S, x + 1.5, y, -2.2);
        [0, 1, 2].forEach((l) => [-0.36, 0.36].forEach((dx) => cartonKit(S, x + 1.5 + dx, y + 0.18 + l * 0.54, -2.2, 0.64)));
        const packer = [-0.6, 0.65].map((dx, i) => makeWorker({ x: x + dx, y, z: 0.18, ry: -dx * 0.4, skin: i ? C.skin2 : C.skin }));
        const taper = put(kit().cyl(0.1, 0.07, C.tape, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] }).box(0.05, 0.2, 0.08, C.red, [0, 0.13, 0], { r: 0.02 }).build(), 0, -0.05, 0.05, packer[1].R.hand);
        taper.rotation.x = 0.8;
        ticks.push(({ d }) => {
            const fold = pulse(d, 0.3, 0.5, 0.6, 0.75);
            const tape = Math.sin(seg(d, 0.62, 0.95) * Math.PI * 2);
            const [a, b] = packer;
            a.arm(a.L, 1.05 + fold * 0.3, -0.1, 0.4);
            a.arm(a.R, 1.05 + fold * 0.3, -0.35, 0.4);
            b.arm(b.R, 1.15 + tape * 0.2, -0.2, 0.4);
            b.arm(b.L, 1.05, -0.35 + tape * 0.05, 0.4);
            packer.forEach((w) => { w.head.rotation.x = 0.11; });
        });

        // 상자 운반: 벨트 끝에서 팔레트로
        const PX = 5.2;
        const PZ = -0.7;
        const carrier = makeWorker({ x: 3, y, z: 0.15 });
        const held = put(cartonKit(kit(), 0, -0.27, 0, 0.55).build(), 0, 0.34, 0.5, carrier.body);
        const base = put(pallet(kit(), 0, 0, 0).build(), PX, y, PZ);
        const load = put(new THREE.Group(), 0, 0, 0);
        load.add(pallet(kit(), 0, 0, 0).build());
        const spots = [[-0.34, 0.18, -0.02], [0.34, 0.18, -0.02], [-0.34, 0.71, -0.02], [0.34, 0.71, -0.02]];
        const stacked = spots.map((s) => put(cartonKit(kit(), 0, 0, 0).build(), ...s, base));
        spots.forEach((s) => put(cartonKit(kit(), 0, 0, 0).build(), ...s, load));

        const { lift, forks } = makeLift();
        put(lift, 6.7, y, PZ);

        ticks.push(({ t, n, p }) => {
            const j = n % 4;
            const u = j + p;
            // 운반 작업자
            const go = seg(p, 0.48, 0.7);
            const back = seg(p, 0.8, 1);
            const k = go - back;
            carrier.root.position.set(lerp(3, 4.05, k), y, lerp(0.15, -0.55, k));
            carrier.root.rotation.y = go * (Math.PI / 2) - back * (Math.PI / 2) + Math.sin(back * Math.PI) * -1.2;
            const moving = (p > 0.48 && p < 0.7) || p > 0.8 ? 1 : 0;
            carrier.walk(t * 11, moving);
            held.visible = p > 0.475 && p < 0.75;
            const up = held.visible ? 1 : 0.55;
            carrier.arm(carrier.L, 1.2 * up, -0.12, 0.5);
            carrier.arm(carrier.R, 1.2 * up, -0.12, 0.5);
            // 팔레트 적재: 네 상자가 차면 지게차가 싣고 간다
            base.visible = u > 0.7;
            stacked.forEach((m, i) => { m.visible = u > i + 0.75; });
            lift.position.x = keys(u, [[0.2, 6.7], [0.7, 7.1], [1.15, 7.1], [1.7, 8.6], [1.95, 8.6], [2.4, 7.1], [2.9, 7.1], [3.5, 6.7]]);
            lift.rotation.y = keys(u, [[0.65, Math.PI], [1.2, 0], [2.4, 0], [2.95, -Math.PI], [4, -Math.PI]]);
            const h = keys(u, [[0, 0.1], [0.2, 0.45], [1.1, 0.45], [1.6, 1.25], [1.85, 1.12], [2.3, 1.12], [2.9, 0.1]]);
            forks.position.y = h;
            load.visible = u < 1.88;
            load.position.set(lift.position.x + Math.cos(lift.rotation.y) * 1.5, h - 0.08, PZ - Math.sin(lift.rotation.y) * 1.5);
            load.rotation.y = lift.rotation.y;
        });

        // 출하 트럭 (뒷문이 건물 쪽으로 열려 있다)
        const z = PZ;
        cab(15.5, 1, z);
        S.box(5, 0.2, 2.1, C.dark, [12.1, 0.83, z], { r: 0.03 });
        S.box(5, 2.3, 0.1, C.white, [12.1, 2.07, z + 1.05], { r: 0.03 });
        S.box(5, 2.3, 0.1, C.white, [12.1, 2.07, z - 1.05], { r: 0.03 });
        S.box(5, 0.1, 2.2, C.white, [12.1, 3.25, z], { r: 0.03 });
        S.box(0.1, 2.3, 2.1, C.white, [14.6, 2.07, z], { r: 0.03 });
        S.box(5.02, 0.16, 0.12, C.blue, [12.1, 1.05, z + 1.06], { r: 0.01 });
        [1.1, -1.1].forEach((s) => S.box(0.9, 2.2, 0.07, C.sky, [9.25, 2.07, z + s], { r: 0.02 }));
        for (let i = 0; i < 3; i++) [0, 1].forEach((l) => cartonKit(S, 13.9 - i * 0.7, 0.93 + l * 0.56, z, 0.64));
        wheels([10.6, 11.8, 15.4], z);
        const cv = document.createElement("canvas");
        cv.width = 1024;
        cv.height = 320;
        const c2 = cv.getContext("2d");
        c2.fillStyle = "#003466";
        c2.textAlign = "center";
        c2.font = "italic 800 190px Arial, sans-serif";
        c2.fillText("DAEYOUN", 512, 190);
        c2.font = "600 62px Arial, sans-serif";
        c2.fillText("DAEYOUN CO., LTD", 512, 280);
        const logo = new THREE.CanvasTexture(cv);
        logo.colorSpace = THREE.SRGBColorSpace;
        logo.anisotropy = 8;
        put(new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.31), new THREE.MeshStandardMaterial({ map: logo, transparent: true, roughness: 0.6 })), 12.1, 2.15, z + 1.112);
    }

    [...halls, yard].forEach((z) => z.g.add(z.kit.build()));

    /* ---------- 카메라 ---------- */
    const camera = new THREE.PerspectiveCamera(17, 2, 1, 600);
    const stationPos = STATIONS.map(([h, x]) => world(h, x, 0.4));
    const badgePos = STATIONS.map(([h, x]) => world(h, x, ZR).setY(BUILD[h].h + BUILD[h].rise + 1));
    // 전체는 항공 사진처럼 내려다보고, 공정을 고르면 그 동의 정면으로 돌아 들어간다. keep은 앞쪽에서 잘라 낼 거리다.
    // 세로로 긴 화면에서는 석축이 아래 끝에 오도록 시점을 올린다
    const frameOf = (i) => (i == null
        ? { x: 2.2, y: 3.6 + Math.max(0, 35 / camera.aspect - 14.4), z: 0, w: 70, h: 25, yaw: 0, pitch: 0.4, keep: 40 }
        : { x: stationPos[i].x, y: 1.7, z: stationPos[i].z, w: 8, h: 5.2, yaw: HALLS[STATIONS[i][0]].ry, pitch: 0.24, keep: 3.8 });
    const view = frameOf(null);
    let target = frameOf(null);
    let focused = null;
    const applyCamera = () => {
        const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const dist = Math.max(view.h / 2 / tan, view.w / 2 / (tan * camera.aspect));
        const c = new THREE.Vector3(view.x, view.y, view.z);
        const flat = Math.cos(view.pitch);
        camera.position.set(Math.sin(view.yaw) * flat, Math.sin(view.pitch), Math.cos(view.yaw) * flat).multiplyScalar(dist).add(c);
        camera.lookAt(c);
        camera.near = Math.max(1, dist - view.keep);
        camera.far = dist + 160;
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let time = T * 8 + T * 0.62;
    let last = 0;
    let raf = 0;
    let playing = !reduced.matches;
    let visible = false;
    const v3 = new THREE.Vector3();
    // 처음에는 외관을 보여 주고 잠시 뒤 스캔해 안을 드러낸다
    let xray = reduced.matches;
    let scan = xray ? 1 : 0;
    let intro = xray ? 0 : 1.4;
    function setXray(on) {
        xray = on;
        intro = 0;
        if (reduced.matches) {
            scan = on ? 1 : 0;
            draw();
        } else wake();
    }

    const draw = () => {
        const cycle = time / T;
        const n = Math.floor(cycle);
        const p = cycle - n;
        const ctx = { t: time, n, p, d: clamp01((p - MOVE) / (1 - MOVE)) };
        ticks.forEach((f) => f(ctx));
        uScan.value = lerp(-42, 42, scan);
        edgeMat.opacity = seg(scan, 0.55, 1) * 0.85;
        sign.material.opacity = 1 - seg(scan, 0.45, 0.6);
        shells.forEach((m) => { m.castShadow = scan < 0.5; });
        applyCamera();
        renderer.render(scene, camera);
        onFrame?.(badgePos.map((b) => {
            v3.copy(b).project(camera);
            return [(v3.x + 1) / 2 * host.clientWidth, (1 - v3.y) / 2 * host.clientHeight];
        }), xray);
    };
    const settled = () => scan === (xray ? 1 : 0) && !intro && Object.keys(view).every((k) => Math.abs(view[k] - target[k]) < 0.005);
    const loop = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000 || 0);
        last = now;
        if (playing) time += dt;
        if (intro > 0) {
            intro = Math.max(0, intro - dt);
            if (!intro) xray = true;
        }
        scan = clamp01(scan + (xray ? dt : -dt) / 2.2);
        const k = 1 - Math.exp(-dt * 4);
        for (const key in view) view[key] = lerp(view[key], target[key], k);
        draw();
        raf = visible && (playing || !settled()) ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
        if (raf || !visible) return;
        last = performance.now();
        raf = requestAnimationFrame(loop);
    };

    const resize = () => {
        const { clientWidth: w, clientHeight: h } = host;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        if (focused == null) Object.assign(view, target = frameOf(null));
        draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        wake();
    });
    io.observe(host);

    return {
        focus(i) {
            focused = i;
            target = frameOf(i);
            if (i != null) setXray(true);
            if (reduced.matches) {
                Object.assign(view, target);
                draw();
            } else wake();
        },
        setXray,
        isXray: () => xray,
        setPlaying(on) {
            playing = on;
            wake();
        },
        isPlaying: () => playing,
        // 특정 시각의 장면을 그린다 (확인용)
        renderAt(sec) {
            time = sec;
            Object.assign(view, target);
            scan = xray ? 1 : 0;
            draw();
        },
        info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
        dispose() {
            cancelAnimationFrame(raf);
            ro.disconnect();
            io.disconnect();
            // 시안을 바꿀 때마다 새로 만들므로 GPU 자원까지 바로 돌려준다
            scene.traverse((o) => {
                o.geometry?.dispose();
                [o.material].flat().forEach((m) => {
                    m?.map?.dispose();
                    m?.dispose();
                });
            });
            renderer.dispose();
            renderer.forceContextLoss();
            renderer.domElement.remove();
        },
    };
}
