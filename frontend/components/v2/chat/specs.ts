import DATA from "./spec-tables.json";
import type { Lang } from "../i18n";

// 규격 조회: 질문에서 제품과 규격(40mm, 63*40, 2인치, 30A)을 뽑아 치수표의 해당 행을 그대로 보여 준다
// 숫자는 화면 치수표에서 뽑은 spec-tables.json 값만 쓴다 (scripts/extract-spec-tables.py 로 갱신)
// 나중에 Ollama 를 붙이면 "질문 해석"만 모델에 맡기고 이 조회는 그대로 쓴다

type Page = (typeof DATA)[number];
type RawTable = Page["tables"][number];
export type SpecTable = { caption: string; header: string[]; rows: string[][]; more: number };

type Family = "bv" | "ef" | "hf";
type Product = {
    id: string;
    family: Family;
    name: string;
    en: string;            // 영문 페이지 챗봇에 보이는 이름
    aliases: string[];
    page: string;          // spec-tables.json 의 page
    path: string;          // v2 페이지 경로
    pick: (t: RawTable) => boolean;
    hfTitle?: string;      // HF 는 치수 없이 생산 규격 목록만 있다
};

const BV = "/product/ball-valve-dimension";
const EF = "/product/ef-coupling-dimension";
const HF = "/product/hf-normal-coupling-dimension";
const cap = (s: string) => (t: RawTable) => t.caption.includes(s);
const title = (s: string) => (t: RawTable) => t.title.includes(s);
const none = () => false;

// aliases 는 띄어쓰기를 뺀 소문자로 비교한다. 앞에 있는 제품이 먼저 잡힌다 (서비스티가 티보다 먼저)
const PRODUCTS: Product[] = [
    { id: "bv-nopurge", family: "bv", name: "PE 볼밸브 노퍼지 타입", en: "PE Ball Valve No-Purge Type", aliases: ["노퍼지", "nopurge", "무퍼지", "0퍼지", "0purge"], page: "ball-valve-dimension", path: BV, pick: title("NO - 퍼지") },
    { id: "bv-1purge", family: "bv", name: "PE 볼밸브 1퍼지 타입", en: "PE Ball Valve 1-Purge Type", aliases: ["1퍼지", "원퍼지", "1purge", "1-purge", "onepurge", "singlepurge"], page: "ball-valve-dimension", path: BV, pick: title("1 - 퍼지") },
    { id: "bv-2purge", family: "bv", name: "PE 볼밸브 2퍼지 타입", en: "PE Ball Valve 2-Purge Type", aliases: ["2퍼지", "투퍼지", "2purge", "2-purge", "twopurge", "doublepurge"], page: "ball-valve-dimension", path: BV, pick: title("2 - 퍼지") },
    { id: "bv-short", family: "bv", name: "PE 볼밸브 꼬마타입(Short)", en: "PE Ball Valve Short Type", aliases: ["꼬마", "숏타입", "short"], page: "ball-valve-dimension", path: BV, pick: title("Short") },
    { id: "bv-std", family: "bv", name: "PE 볼밸브 스탠다드", en: "PE Ball Valve Standard", aliases: ["볼밸브", "밸브", "ballvalve", "valve", "스탠다드", "스텐다드"], page: "ball-valve-dimension", path: BV, pick: title("스텐다드") },
    { id: "ef-tapping", family: "ef", name: "EF 서비스티(탭핑 티)", en: "EF Tapping Tee", aliases: ["서비스티", "탭핑티", "태핑티", "tappingtee", "tapping", "servicetee"], page: "ef-coupling-dimension", path: EF, pick: cap("Tapping Tee") },
    { id: "ef-stopper", family: "ef", name: "EF 스톱퍼 새들", en: "EF Stopper Saddle", aliases: ["스톱퍼", "스토퍼", "stopper", "새들", "saddle"], page: "ef-coupling-dimension", path: EF, pick: cap("Stopper") },
    { id: "ef-combination", family: "ef", name: "EF 조합형 이음관", en: "EF Combination Coupler", aliases: ["조합형", "combination"], page: "ef-coupling-dimension", path: EF, pick: cap("Combination") },
    { id: "ef-socket", family: "ef", name: "EF 소켓", en: "EF Socket (Coupler)", aliases: ["소켓", "커플러", "커플링", "coupler", "socket"], page: "ef-coupling-dimension", path: EF, pick: (t) => t.caption.includes("EF Coupler") },
    { id: "ef-elbow90", family: "ef", name: "EF 90° 엘보", en: "EF 90° Elbow", aliases: ["90엘보", "90°엘보", "90도엘보", "90elbow", "elbow90", "90degreeelbow"], page: "ef-coupling-dimension", path: EF, pick: cap("90° Elbow") },
    { id: "ef-elbow45", family: "ef", name: "EF 45° 엘보", en: "EF 45° Elbow", aliases: ["45엘보", "45°엘보", "45도엘보", "45elbow", "elbow45", "45degreeelbow"], page: "ef-coupling-dimension", path: EF, pick: cap("45° Elbow") },
    { id: "ef-reducer", family: "ef", name: "EF 레듀셔", en: "EF Reducer", aliases: ["레듀셔", "레듀서", "리듀서", "리듀샤", "레듀샤", "reducer"], page: "ef-coupling-dimension", path: EF, pick: cap("Reducer") },
    { id: "ef-endcap", family: "ef", name: "EF 엔드캡", en: "EF End Cap", aliases: ["엔드캡", "endcap", "캡", "cap"], page: "ef-coupling-dimension", path: EF, pick: cap("End Cap") },
    { id: "ef-tee", family: "ef", name: "EF 티(TEE)", en: "EF Tee", aliases: ["tee", "티"], page: "ef-coupling-dimension", path: EF, pick: cap("EF TEE") },
    { id: "hf-elbow90", family: "hf", name: "HF 90° 엘보", en: "HF 90° Elbow", aliases: ["90엘보", "90°엘보", "90도엘보", "90elbow", "elbow90", "90degreeelbow"], page: "hf-normal-coupling-dimension", path: HF, pick: none, hfTitle: "90° Elbow" },
    { id: "hf-elbow45", family: "hf", name: "HF 45° 엘보", en: "HF 45° Elbow", aliases: ["45엘보", "45°엘보", "45도엘보", "45elbow", "elbow45", "45degreeelbow"], page: "hf-normal-coupling-dimension", path: HF, pick: none, hfTitle: "45° Elbow" },
    { id: "hf-reducer", family: "hf", name: "HF 레듀셔", en: "HF Reducer", aliases: ["레듀셔", "레듀서", "리듀서", "리듀샤", "레듀샤", "reducer"], page: "hf-normal-coupling-dimension", path: HF, pick: none, hfTitle: "Reducer" },
    { id: "hf-endcap", family: "hf", name: "HF 엔드캡", en: "HF End Cap", aliases: ["엔드캡", "endcap", "캡", "cap"], page: "hf-normal-coupling-dimension", path: HF, pick: none, hfTitle: "End Cap" },
    { id: "hf-flange", family: "hf", name: "HF 플랜지 어댑터", en: "HF Flange Adapter", aliases: ["플랜지", "어댑터", "flange", "adapter"], page: "hf-normal-coupling-dimension", path: HF, pick: none, hfTitle: "Flange Adapter" },
    { id: "hf-tee", family: "hf", name: "HF 티(TEE)", en: "HF Tee", aliases: ["tee", "티"], page: "hf-normal-coupling-dimension", path: HF, pick: none, hfTitle: "TEE" },
];

const FAMILY_WORDS: Record<Family, string[]> = {
    bv: ["볼밸브", "밸브", "valve"],
    ef: ["ef", "e/f", "전기융착", "전자식", "전기", "electrofusion", "electro"],
    hf: ["hf", "h/f", "열융착", "버트", "일반이음관", "buttfusion", "butt", "heatfusion"],
};

// 압력·인증·가격처럼 치수가 아닌 질문은 일반 답변(knowledge.ts)으로 넘긴다
const NOT_SPEC = [
    "압력", "bar", "온도", "인증", "가격", "단가", "견적", "재질", "시공", "융착방법", "카탈로그", "카다로그", "승인원",
    "pressure", "temperature", "certif", "price", "quot", "material", "install", "catalog", "approval",
];
const SPEC_WORDS = ["치수", "규격", "사이즈", "크기", "size", "mm", "파이", "인치", "길이", "높이", "외경", "dimension", "inch", "diameter", "length"];
const MAX_ROWS = 8;

const compact = (s: string) => s.toLowerCase().replace(/\s+/g, "");
// 표의 규격 칸과 질문의 규격을 같은 꼴로: 소문자, 공백·mm 제거, x·× → *
const sizeKey = (s: string) => compact(s).replace(/[x×]/g, "*").replace(/mm/g, "").replace(/ips|cts/g, "");

type Size = { key: string; pair: boolean; label: string };

// 한글로 말한 규격(오십파이, 육십삼 미리, 이백이십오)을 숫자로 바꾼다.
// 십·백이 들어간 말이 낱말 앞에서 시작하고 뒤에 다른 글자가 붙지 않을 때만 바꾼다 (이음관·사용·백색은 그대로)
const KO_DIGIT: Record<string, number> = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 };
const koPart = (part: string | undefined, unit: number) => (part ? (part.length === 2 ? KO_DIGIT[part[0]] : 1) * unit : 0);
export function koreanNumbers(q: string): string {
    return q.replace(
        /(?<![가-힣])([일이삼사오육칠팔구]?백)?([일이삼사오육칠팔구]?십)?([일이삼사오육칠팔구])?(?=미리|밀리|파이|짜리|에서|이랑|하고|으로|로|도|mm|[^가-힣]|$)/g,
        (m, h?: string, t?: string, o?: string) => (h || t ? String(koPart(h, 100) + koPart(t, 10) + (o ? KO_DIGIT[o] : 0)) : m),
    );
}

// 질문에서 규격 하나를 뽑는다. 각도(90°, 45도)·퍼지 수·PE100·SDR 숫자는 규격으로 보지 않는다
function parseSize(q: string): Size | null {
    const s = q.toLowerCase()
        .replace(/(90|45)\s*(°|도|deg(?:ree)?s?)/g, " ")
        .replace(/(90|45)\s*(엘보|elbow)|elbow\s*(90|45)/g, " ")
        .replace(/[0-2]\s*-?\s*(퍼지|purge)|pe\s*\d+|sdr\s*\d+/g, " ");
    const pair = s.match(/(\d+(?:\.\d+)?\s*a?)\s*(?:mm)?\s*[x×*]\s*(\d+(?:\.\d+)?\s*a?)/);
    if (pair) {
        const key = `${pair[1].replace(/\s/g, "")}*${pair[2].replace(/\s/g, "")}`;
        return { key, pair: true, label: key.replace("*", "×") };
    }
    const inch = s.match(/(\d+\s*\d\/\d|\d\/\d|\d+[¼½¾]?|[¼½¾])\s*(?:"|”|인치|inch|in(?![a-z]))/);
    if (inch) {
        const n = inch[1].replace(/\s+/g, "");
        return { key: `${n}"`, pair: false, label: `${n}인치` };
    }
    const jis = s.match(/(\d+)\s*a(?![a-z])/);
    if (jis) return { key: `${jis[1]}a`, pair: false, label: `${jis[1]}A` };
    const mm = s.match(/(\d+(?:\.\d+)?)\s*(?:mm|파이|φ|ø)?/);
    if (mm) return { key: mm[1], pair: false, label: `${mm[1]}mm` };
    return null;
}

function findProducts(q: string): Product[] {
    const c = compact(q).replace(/°/g, "");
    const families = (Object.keys(FAMILY_WORDS) as Family[]).filter((f) => FAMILY_WORDS[f].some((w) => c.includes(w)));
    // EF·HF 가 같이 쓰는 이름(엘보·레듀셔·엔드캡·티)은 HF 쪽에서도 다시 찾을 수 있게 따로 지운다
    // "서비스티"처럼 긴 이름을 잡으면 그 글자를 지워서 뒤의 "티"가 또 잡히지 않게 한다
    const shared = /(elbow90|elbow45|reducer|endcap|tee)$/;
    const result: Product[] = [];
    let rest = c;
    let restHf = c;
    for (const p of PRODUCTS) {
        const src = p.family === "hf" ? restHf : rest;
        const hit = p.aliases.map((a) => a.replace(/°/g, "")).find((a) => src.includes(a));
        if (!hit || (families.length && !families.includes(p.family))) continue;
        result.push(p);
        rest = rest.replace(hit, " ");
        if (!shared.test(p.id)) restHf = restHf.replace(hit, " ");
    }
    // 볼밸브 세부 타입이 잡혔으면 스탠다드는 뺀다
    if (result.some((p) => p.family === "bv" && p.id !== "bv-std")) return result.filter((p) => p.id !== "bv-std");
    // 엘보를 각도 없이 물으면 90°·45° 둘 다 보여 준다
    if (!result.length && (c.includes("엘보") || c.includes("elbow"))) {
        return PRODUCTS.filter((p) => p.id.includes("elbow") && (!families.length || families.includes(p.family)));
    }
    return result;
}

const pageData = (p: Product) => DATA.find((d) => d.page === p.page)!;

// 꼬마타입 표는 규격이 머리줄에 가로로 있어서 세로로 돌린다
function normalize(t: RawTable): RawTable {
    if (t.rows.length === 1 && t.header.slice(1).some((h) => /mm/.test(h))) {
        const [label, ...vals] = t.rows[0];
        const rows = t.header.slice(1).map((h, i) => [h, vals[i]]).filter(([h]) => h !== "허용공차");
        return { ...t, header: ["규격", label], rows };
    }
    return t;
}

const firstNum = (label: string) => parseFloat(label.replace(/[^\d.]/g, " ").trim().split(" ")[0]);

function matchRows(rows: string[][], size: Size): string[][] {
    return rows.filter((r) => {
        const k = sizeKey(r[0]);
        if (size.pair) return k === size.key;
        if (k === size.key) return true;
        // "110" 처럼 한 값만 물으면 110*90, 110*63 같은 조합 규격도 함께 보여 준다
        if (k.includes("*")) return k.split("*")[0] === size.key;
        return size.key.endsWith('"') && k.startsWith(size.key);
    });
}

const unitOf = (key: string) => (key.includes('"') ? "inch" : /\da/i.test(key) ? "jis" : "mm");

function nearest(labels: string[], size: Size): string[] {
    const n = parseFloat(size.key);
    if (Number.isNaN(n)) return labels.slice(0, 3);
    const unit = unitOf(size.key);
    return [...labels]
        .filter((l) => !Number.isNaN(firstNum(l)) && unitOf(sizeKey(l)) === unit)
        .sort((a, b) => Math.abs(firstNum(a) - n) - Math.abs(firstNum(b) - n))
        .slice(0, 3)
        .sort((a, b) => firstNum(a) - firstNum(b));
}

export type SpecAnswer = {
    id: string;
    product: string;
    path: string;
    sizeLabel?: string;
    tables: SpecTable[];                       // 찾은 치수 행
    hf?: { available: boolean; sizes: string[] }; // HF: 생산 규격 여부
    summary?: { caption: string; first: string; last: string; count: number }[]; // 규격 없이 제품만 물었을 때. caption 이 빈 값이면 HF 생산 규격
    nearby?: string[];                          // 그 규격이 없을 때 가까운 규격
};

export type SpecResult =
    | { kind: "answers"; answers: SpecAnswer[] }
    | { kind: "which"; sizeLabel: string; products: string[] }; // 규격만 있고 제품이 없을 때. products 는 제품 id

function answer(p: Product, size: Size | null): SpecAnswer {
    const data = pageData(p);
    const base: SpecAnswer = { id: p.id, product: p.name, path: p.path, sizeLabel: size?.label, tables: [] };
    if (p.hfTitle) {
        const list = data.sizes.find((s) => s.title === p.hfTitle)?.sizes ?? [];
        if (!size) return { ...base, summary: [{ caption: "", first: list[0], last: list[list.length - 1], count: list.length }] };
        const hits = list.filter((l) => (size.pair ? sizeKey(l) === size.key : sizeKey(l) === size.key || sizeKey(l).split("*")[0] === size.key));
        return { ...base, hf: { available: hits.length > 0, sizes: hits }, nearby: hits.length ? undefined : nearest(list, size) };
    }
    const tables = data.tables.filter(p.pick).map(normalize);
    if (!size) {
        return {
            ...base,
            summary: tables.map((t) => ({ caption: t.caption, first: t.rows[0][0], last: t.rows[t.rows.length - 1][0], count: t.rows.length })),
        };
    }
    const found: SpecTable[] = [];
    tables.forEach((t) => {
        const rows = matchRows(t.rows, size);
        if (rows.length) found.push({ caption: t.caption, header: t.header, rows: rows.slice(0, MAX_ROWS), more: Math.max(0, rows.length - MAX_ROWS) });
    });
    if (found.length) return { ...base, tables: found };
    const labels = Array.from(new Set(tables.flatMap((t) => t.rows.map((r) => r[0]))));
    return { ...base, nearby: nearest(labels, size) };
}

export function lookupSpec(query: string): SpecResult | null {
    const c = compact(query);
    if (NOT_SPEC.some((w) => c.includes(w))) return null;
    const products = findProducts(query);
    const size = parseSize(query);
    if (products.length) {
        // 제품만 말하고 치수 관련 낱말도 규격도 없으면 ("볼밸브 회사 어디") 일반 답변으로 넘긴다
        if (!size && !SPEC_WORDS.some((w) => c.includes(w))) return null;
        return { kind: "answers", answers: products.slice(0, 3).map((p) => answer(p, size)) };
    }
    if (size && SPEC_WORDS.some((w) => c.includes(w))) {
        const has = PRODUCTS.filter((p) => {
            const a = answer(p, size);
            return a.tables.length > 0 || a.hf?.available;
        }).map((p) => p.id);
        return { kind: "which", sizeLabel: size.label, products: has };
    }
    return null;
}

// ---------- 챗봇 v2(단계 안내)용: 제품 목록 → 규격 목록 → 선택한 규격의 치수 ----------
const FAMILY_LABEL: Record<Lang, Record<Family, string>> = {
    ko: { bv: "PE 볼밸브", ef: "EF 이음관 (전기융착)", hf: "HF 이음관 (열융착)" },
    en: { bv: "PE Ball Valves", ef: "EF Fittings (Electrofusion)", hf: "HF Fittings (Butt Fusion)" },
};

const DISPLAY_ORDER = [
    "bv-std", "bv-nopurge", "bv-1purge", "bv-2purge", "bv-short",
    "ef-socket", "ef-combination", "ef-elbow90", "ef-elbow45", "ef-reducer", "ef-endcap", "ef-tee", "ef-tapping", "ef-stopper",
    "hf-elbow90", "hf-elbow45", "hf-endcap", "hf-tee", "hf-reducer", "hf-flange",
];

export type ProductInfo = { id: string; name: string; en: string; family: Family; path: string };

export const productGroups = (lang: Lang): { family: Family; label: string; products: ProductInfo[] }[] => (["bv", "ef", "hf"] as Family[]).map((f) => ({
    family: f,
    label: FAMILY_LABEL[lang][f],
    // 버튼은 치수표 페이지에 나오는 순서로 (PRODUCTS 는 검색에서 긴 이름을 먼저 잡으려고 순서가 다르다)
    products: PRODUCTS.filter((p) => p.family === f)
        .sort((a, b) => DISPLAY_ORDER.indexOf(a.id) - DISPLAY_ORDER.indexOf(b.id))
        .map((p) => ({ id: p.id, name: p.name, en: p.en, family: p.family, path: p.path })),
}));

export const productInfo = (id: string): ProductInfo | undefined => productGroups("ko").flatMap((g) => g.products).find((p) => p.id === id);
export const productName = (id: string, lang: Lang) => {
    const p = productInfo(id);
    return p ? (lang === "en" ? p.en : p.name) : id;
};

// 표마다 규격 목록. HF 는 생산 규격 목록 하나 (caption 이 빈 값)
export function sizeGroups(id: string): { caption: string; table: number; labels: string[] }[] {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return [];
    if (p.hfTitle) {
        const list = pageData(p).sizes.find((s) => s.title === p.hfTitle)?.sizes ?? [];
        return [{ caption: "", table: 0, labels: list }];
    }
    return pageData(p).tables.filter(p.pick).map(normalize).map((t, i) => ({
        caption: t.caption,
        table: i,
        labels: Array.from(new Set(t.rows.map((r) => r[0]))),
    }));
}

// 챗봇 API(chat-api)가 해석해 준 제품 id·규격 글자로 치수를 찾는다
export function specById(id: string, sizeText: string): SpecResult | null {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return null;
    return { kind: "answers", answers: [answer(p, parseSize(sizeText))] };
}

export function specFor(id: string, table: number, label: string): SpecAnswer | null {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return null;
    const base: SpecAnswer = { id: p.id, product: p.name, path: p.path, sizeLabel: label, tables: [] };
    if (p.hfTitle) return { ...base, hf: { available: true, sizes: [label] } };
    const t = pageData(p).tables.filter(p.pick).map(normalize)[table];
    if (!t) return null;
    return { ...base, tables: [{ caption: t.caption, header: t.header, rows: t.rows.filter((r) => r[0] === label), more: 0 }] };
}
