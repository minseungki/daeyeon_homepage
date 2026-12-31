// 대연 제조 공정도 3D 장면. 3층 단면 공장에서 8개 공정이 동시에 돌아간다.
// 한 주기(T초)마다 라인 전체가 한 칸씩 움직이고, 멈춘 동안 각 공정이 작업한다.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const T = 4.6;
const MOVE = 0.3;
const F3 = 9.6;
const F2 = 4.8;
const F1 = 0;
const BELT_Y = 0.75;
const BELT_Z = 1;
const TAU = Math.PI * 2;

const C = {
    navy: 0x003466, deep: 0x12263d, blue: 0x2d6fd6, sky: 0x9fc0e6, pale: 0xe3ebf4, white: 0xf7f9fc,
    gold: 0xf2b705, orange: 0xf07f1a, orangeDark: 0xc9610a, steel: 0xb9c4d0, dark: 0x2b3440,
    carton: 0xd2a06a, tape: 0xe9cfa6, wood: 0xb98a55, green: 0x37b26c, red: 0xe5533d, sack: 0xf4f1e6,
    skin: 0xf0bf98, skin2: 0xd99c70, hair: 0x33251d,
};

// 공정 위치 (화면 배지와 카메라가 함께 쓴다)
export const STATIONS = [
    { x: -5.6, y: F3 }, { x: 0, y: F3 }, { x: 5.6, y: F3 },
    { x: 5.6, y: F2 }, { x: 0, y: F2 }, { x: -5.6, y: F2 },
    { x: -5.6, y: F1 }, { x: 0, y: F1 },
];

// 제품이 지나가는 칸. 3층은 오른쪽, 2층은 왼쪽, 1층은 오른쪽으로 흐른다
const SLOTS = [
    [-12, F3], [-8.6, F3], [-5.6, F3], [-2.8, F3], [0, F3], [2.8, F3], [5.6, F3], [9, F3],
    [9, F2], [5.6, F2], [2.8, F2], [0, F2], [-2.8, F2], [-5.6, F2], [-9, F2],
    [-9, F1], [-5.6, F1], [-2.8, F1], [0, F1], [3, F1],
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
    sun.position.set(-14, 27, 34);
    sun.target.position.set(0, 7, 0);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(window.innerWidth < 768 ? 2048 : 4096);
    Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 14, bottom: -14, near: 5, far: 80 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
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
    const put = (obj, x, y, z, parent = scene) => {
        obj.position.set(x, y, z);
        parent.add(obj);
        return obj;
    };

    const ticks = [];
    const S = kit(); // 움직이지 않는 구조물과 설비는 모두 여기에 모은다

    /* ---------- 건물 ---------- */
    S.box(160, 0.3, 14, 0xd5dfea, [0, -0.45, 1], { r: 0 });
    [F1, F2, F3].forEach((y, i) => {
        S.box(17.2, 0.3, 5.6, C.pale, [0, y - 0.15, -0.4], { r: 0 });
        S.box(17.3, 0.34, 0.14, C.navy, [0, y - 0.16, 2.44], { r: 0.03 });
        S.box(16.8, 4.5, 0.12, [0xcfdff0, 0xc3d6eb, 0xb8cee6][i], [0, y + 2.25, -3.1], { r: 0 });
        // 창문
        for (let w = 0; w < 7; w++) {
            const x = -7.2 + w * 2.4;
            S.box(1.9, 1.1, 0.06, C.white, [x, y + 3.35, -3.02], { r: 0.04 });
            S.box(1.76, 0.96, 0.06, 0xb5d6f5, [x, y + 3.35, -2.99], { r: 0.02 });
            S.box(0.05, 0.96, 0.08, C.white, [x, y + 3.35, -2.98], { r: 0 });
        }
        // 천장 보와 조명
        S.box(16.8, 0.12, 0.16, C.blue, [0, y + 4.36, 0.6], { r: 0 });
        for (let l = 0; l < 5; l++) S.box(1.5, 0.07, 0.22, 0xfff6dc, [-6.4 + l * 3.2, y + 4.22, 0.6], { mat: "glow", r: 0.02 });
        // 기둥
        [-8.4, 8.4].forEach((x) => {
            S.box(0.3, 4.5, 0.3, C.navy, [x, y + 2.25, -2.8], { r: 0.03 });
            S.box(0.2, 4.5, 0.2, C.navy, [x, y + 2.25, 2.3], { r: 0.03 });
        });
        S.box(16, 0.012, 0.08, C.gold, [0, y + 0.006, 1.72], { r: 0 });
    });
    S.box(18, 0.5, 6.2, C.navy, [0, 14.45, -0.4], { r: 0.06 });
    [-5, -3.4, 4.6].forEach((x) => S.box(1.1, 0.7, 1.2, C.steel, [x, 15.05, -1.4]));

    /* ---------- 컨베이어와 승강기 ---------- */
    const belt = (x0, x1, y) => {
        const len = x1 - x0;
        const cx = (x0 + x1) / 2;
        S.box(len, 0.1, 0.72, C.dark, [cx, y + BELT_Y - 0.05, BELT_Z], { r: 0.04 });
        [-0.4, 0.4].forEach((dz) => S.box(len, 0.16, 0.07, C.blue, [cx, y + BELT_Y - 0.06, BELT_Z + dz], { r: 0.02 }));
        const n = Math.round(len / 1.9);
        for (let i = 0; i <= n; i++) {
            const x = lerp(x0 + 0.25, x1 - 0.25, i / n);
            [-0.32, 0.32].forEach((dz) => S.box(0.09, BELT_Y - 0.12, 0.09, C.steel, [x, y + (BELT_Y - 0.12) / 2, BELT_Z + dz], { r: 0.01 }));
        }
    };
    belt(-12.6, 9.6, F3);
    belt(-9.6, 9.6, F2);
    belt(-9.6, 3.6, F1);

    const shaft = (x, y0, y1) => {
        [[-0.75, 0.3], [0.75, 0.3], [-0.75, 1.75], [0.75, 1.75]].forEach(([dx, z]) => S.box(0.1, y1 - y0, 0.1, C.navy, [x + dx, (y0 + y1) / 2, z], { r: 0.02 }));
        [y0, (y0 + y1) / 2, y1].forEach((y) => {
            [0.3, 1.75].forEach((z) => S.box(1.6, 0.1, 0.1, C.navy, [x, y, z], { r: 0.02 }));
            [-0.75, 0.75].forEach((dx) => S.box(0.1, 0.1, 1.5, C.navy, [x + dx, y, 1.02], { r: 0.02 }));
        });
        S.box(1.4, y1 - y0, 0.03, 0xbfe0ff, [x, (y0 + y1) / 2, 0.3], { mat: "glass", r: 0 });
    };
    shaft(9, F2 + 0.1, F3 + 2.4);
    shaft(-9, F1, F2 + 2.4);
    const liftGeo = () => kit().box(1.2, 0.08, 0.8, C.gold, [0, -0.04, 0], { r: 0.02 }).build();
    const lifts = [[9, F3, F2], [-9, F2, F1]].map(([x, a, b]) => ({ obj: put(liftGeo(), x, a, BELT_Z), a, b }));
    ticks.push(({ p }) => {
        lifts.forEach(({ obj, a, b }) => {
            obj.position.y = lerp(a, b, p < MOVE ? seg(p, 0, MOVE) : 1 - seg(p, 0.6, 0.95)) + BELT_Y;
        });
    });

    /* ---------- 작업자 ---------- */
    // 무릎·팔꿈치만 접히는 미니어처. 원점은 발바닥, 정면은 +z
    function makeWorker({ x, y, z, ry = 0, lab = false, skin = C.skin, scale = 1.28 }) {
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

        const head = put(new THREE.Group(), 0, 0.62, 0, body);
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
        scene.add(root);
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
            g.position.set(lerp(SLOTS[prev][0], SLOTS[s][0], e), lerp(SLOTS[prev][1], SLOTS[s][1], e) + BELT_Y, BELT_Z);
            g.rotation.set(0, 0, 0);
            let scale = s === 0 ? seg(p, 0.02, MOVE) : 1;
            const name = moving && s > 0 ? variantAt(prev, 1) : variantAt(s, moving ? 0 : d);
            if (!moving) {
                if (s === 13) {
                    // 수압 검사: 수조로 옮겨 담갔다가 되돌린다
                    const over = pulse(d, 0.05, 0.22, 0.78, 0.95);
                    const dip = pulse(d, 0.2, 0.34, 0.66, 0.8);
                    g.position.z = lerp(BELT_Z, -0.75, over);
                    g.position.y += Math.sin(over * Math.PI / 2) * 0.95 - dip * 1.25;
                }
                if (s === 18) scale = 1 - 0.35 * pulse(d, 0.42, 0.54, 0.55, 0.68);
            }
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
        scene.add(m);
        return m;
    });

    /* ---------- 입고: 트럭, 타워크레인, 하역 발판 ---------- */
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
    cab(-15.7, -1, 0);
    S.box(5, 0.22, 2, C.dark, [-12.6, 0.72, 0], { r: 0.04 });
    wheels([-15.6, -12.4, -11.2], 0);
    sackPallet(S, -11.3, 0.83, 0);
    sackPallet(S, -12.95, 0.83, 0, 2);

    S.box(3.6, 0.25, 5, C.pale, [-11.4, F3 - 0.13, -0.2], { r: 0.02 });
    S.box(3.64, 0.3, 0.12, C.navy, [-11.4, F3 - 0.14, 2.3], { r: 0.02 });
    S.bar([-13, F3 - 0.25, -2], [-8.6, F3 - 3.2, -2], 0.09, C.navy);
    S.bar([-13, F3 - 0.25, 0], [-9.8, F3 - 2.2, 0], 0.07, C.navy);
    [-13.1, -11.6, -10.1].forEach((x) => S.box(0.06, 1, 0.06, C.gold, [x, F3 + 0.5, -2.6], { r: 0 }));
    S.box(3.1, 0.06, 0.06, C.gold, [-11.6, F3 + 1, -2.6], { r: 0 });

    const mastX = -17.3;
    const jibY = 16.9;
    for (let y = -0.3; y < jibY - 0.2; y += 1.15) {
        [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].forEach(([dx, dz]) => S.box(0.1, 1.15, 0.1, C.gold, [mastX + dx, y + 0.57, -0.6 + dz], { r: 0 }));
        S.bar([mastX - 0.35, y, -0.25], [mastX + 0.35, y + 1.15, -0.25], 0.035, C.gold);
        S.bar([mastX + 0.35, y, -0.95], [mastX - 0.35, y + 1.15, -0.95], 0.035, C.gold);
        S.box(0.8, 0.07, 0.07, C.gold, [mastX, y + 1.15, -0.25], { r: 0 });
    }
    S.box(1.9, 0.4, 1.9, C.steel, [mastX, -0.15, -0.6]);
    S.box(0.9, 0.95, 0.9, C.navy, [mastX + 0.75, jibY - 0.75, -0.1], { r: 0.08 });
    S.box(0.5, 0.5, 0.92, 0x9fd0f5, [mastX + 0.98, jibY - 0.66, -0.08], { r: 0.05 });
    for (let x = mastX - 0.6; x < -9.2; x += 0.8) {
        S.bar([x, jibY, -0.85], [x + 0.4, jibY + 0.55, -0.6], 0.03, C.gold);
        S.bar([x + 0.4, jibY + 0.55, -0.6], [x + 0.8, jibY, -0.35], 0.03, C.gold);
    }
    [[0, -0.85], [0, -0.35], [0.55, -0.6]].forEach(([dy, z]) => S.bar([mastX - 0.6, jibY + dy, z], [-9, jibY + dy, z], 0.05, C.gold));
    S.bar([mastX, jibY, -0.6], [mastX, jibY + 1.7, -0.6], 0.08, C.gold);
    S.bar([mastX, jibY + 1.7, -0.6], [-11, jibY + 0.55, -0.6], 0.025, C.dark);
    S.bar([mastX, jibY + 1.7, -0.6], [mastX - 0.7, jibY + 0.1, -0.6], 0.025, C.dark);
    S.box(0.7, 0.8, 0.8, C.steel, [mastX - 0.8, jibY - 0.35, -0.6]);

    const trolley = put(kit().box(0.6, 0.22, 0.7, C.navy, [0, -0.12, 0]).build(), 0, jibY, -0.6);
    const cable = put(kit().cyl(0.025, 1, C.dark, [0, -0.5, 0]).build(), 0, 0, 0, trolley);
    const hook = put(new THREE.Group(), 0, 0, 0, trolley);
    hook.add(kit().box(0.3, 0.3, 0.2, C.gold, [0, 0.1, 0]).build());
    const slingLoad = new THREE.Group();
    slingLoad.add(sackPallet(kit(), 0, -1.75, 0, 3).bar([0, 0, 0], [-0.75, -1.6, 0.5], 0.02, C.dark).bar([0, 0, 0], [0.75, -1.6, 0.5], 0.02, C.dark).bar([0, 0, 0], [-0.75, -1.6, -0.5], 0.02, C.dark).bar([0, 0, 0], [0.75, -1.6, -0.5], 0.02, C.dark).build());
    hook.add(slingLoad);
    const landed = put(sackPallet(kit(), 0, 0, 0, 3).build(), -12, F3, -0.95);
    ticks.push(({ t }) => {
        const v = (t / (T * 3)) % 1;
        trolley.position.x = keys(v, [[0.36, -14.4], [0.5, -12], [0.72, -12], [0.86, -14.4]]);
        const y = keys(v, [[0, 2.6], [0.06, 2.6], [0.36, 13.4], [0.5, 13.4], [0.6, F3 + 1.76], [0.66, F3 + 1.76], [0.74, 13.4], [0.86, 13.4], [1, 2.6]]);
        hook.position.y = y - jibY;
        cable.scale.y = jibY - y;
        slingLoad.visible = v < 0.63 || v > 0.985;
        slingLoad.rotation.y = Math.sin(t * 0.9) * 0.05;
        landed.visible = v >= 0.63 || v < 0.45;
        landed.position.z = -0.6;
    });
    const signal = makeWorker({ x: -10.3, y: F3, z: -0.7, ry: -0.9 });
    ticks.push(({ t }) => {
        signal.arm(signal.L, 2.5 + Math.sin(t * 3) * 0.25, 0.35, 0.3);
        signal.arm(signal.R, 2.2 + Math.sin(t * 3 + 1.2) * 0.25, 0.4, 0.4);
        signal.head.rotation.x = -0.2;
    });
    const rigger = makeWorker({ x: -14.1, y: -0.3, z: 1.75, ry: 2.8, skin: C.skin2 });
    ticks.push(({ t }) => {
        rigger.arm(rigger.R, 2.6 + Math.sin(t * 2.4) * 0.3, 0.2, 0.2);
        rigger.arm(rigger.L, 0.2, 0.15, 0.4);
        rigger.head.rotation.x = -0.3;
    });

    /* ---------- 1 수입 검사 ---------- */
    {
        const [x, y] = [-5.6, F3];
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
        const [x, y] = [0, F3];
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
        const [x, y] = [5.6, F3];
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
    {
        const [x, y] = [5.6, F2];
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
        const [x, y] = [0, F2];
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
        const rx = x - 2.8;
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
        const [x, y] = [-5.6, F2];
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
        screen(x - 1.6, y + 2.2, -2.7, 1.3, 0.8);
        S.box(1.5, 0.95, 0.6, C.sky, [x - 1.6, y + 0.48, -2.5], { r: 0.04 });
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
    {
        const [x, y] = [-5.6, F1];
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
        const [x, y] = [0, F1];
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
        put(lift, 6.7, y, PZ);
        const driver = makeWorker({ x: 0, y: 0, z: 0, scale: 0.96 });
        lift.add(driver.root);
        driver.root.position.set(-0.28, 0.38, 0);
        driver.root.rotation.y = Math.PI / 2;
        driver.legL.rotation.x = driver.legR.rotation.x = -1.35;
        driver.arm(driver.L, 1.15, -0.25, 0.5);
        driver.arm(driver.R, 1.15, -0.25, 0.5);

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

    scene.add(S.build());

    /* ---------- 카메라 ---------- */
    const camera = new THREE.PerspectiveCamera(17, 2, 1, 400);
    // 휴대폰 폭에서도 크레인부터 트럭까지 모두 담는다. 남는 폭이 없어 가운데를 맞춘다
    const overview = () => (host.clientWidth < 480 ? { x: 0, y: 8.75, w: 36, h: 19.6 } : { x: -0.8, y: 8.75, w: 36, h: 19.6 });
    const view = overview();
    let target = overview();
    let focused = null;
    const dir = new THREE.Vector3(0.1, 0.13, 1).normalize();
    const applyCamera = () => {
        const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const dist = Math.max(view.h / 2 / tan, view.w / 2 / (tan * camera.aspect)) + 2;
        const c = new THREE.Vector3(view.x, view.y, 0);
        camera.position.copy(c).addScaledVector(dir, dist);
        camera.lookAt(c);
        camera.updateMatrixWorld();
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let time = T * 8 + T * 0.62;
    let last = 0;
    let raf = 0;
    let playing = !reduced.matches;
    let visible = false;
    const v3 = new THREE.Vector3();

    const draw = () => {
        const cycle = time / T;
        const n = Math.floor(cycle);
        const p = cycle - n;
        const ctx = { t: time, n, p, d: clamp01((p - MOVE) / (1 - MOVE)) };
        ticks.forEach((f) => f(ctx));
        applyCamera();
        renderer.render(scene, camera);
        onFrame?.((x, y, z) => {
            v3.set(x, y, z).project(camera);
            return [(v3.x + 1) / 2 * host.clientWidth, (1 - v3.y) / 2 * host.clientHeight];
        });
    };
    const settled = () => ["x", "y", "w", "h"].every((k) => Math.abs(view[k] - target[k]) < 0.01);
    const loop = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000 || 0);
        last = now;
        if (playing) time += dt;
        const k = 1 - Math.exp(-dt * 5);
        for (const key of ["x", "y", "w", "h"]) view[key] = lerp(view[key], target[key], k);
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
        if (focused == null) Object.assign(view, target = overview());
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
            target = i == null ? overview() : { x: STATIONS[i].x, y: STATIONS[i].y + 2.05, w: 7.2, h: 4.9 };
            if (reduced.matches) {
                Object.assign(view, target);
                draw();
            } else wake();
        },
        setPlaying(on) {
            playing = on;
            wake();
        },
        isPlaying: () => playing,
        // 특정 시각의 장면을 그린다 (확인용)
        renderAt(sec) {
            time = sec;
            Object.assign(view, target);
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
