"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDesign } from "../DesignProvider";
import { PREFIX, type Lang } from "../i18n";
import { OrderForm } from "./ChatOrder";
import { Avatar, Greet, Icon } from "./ChatParts";
import { entriesFor, type Entry } from "./knowledge";
import { search } from "./search";
import { koreanNumbers, lookupSpec, productGroups, productInfo, productName, sizeGroups, specById, specFor, type SpecAnswer, type SpecResult } from "./specs";

// 챗봇 시안: 사이트에 있는 내용(knowledge.ts)과 치수표(spec-tables.json)에서 찾아 보여 준다
// 상품 → 원하는 내용 → 규격을 버튼으로 고르는 단계 안내형이고, 입력칸에 직접 물어봐도 된다 (규격 조회 → 일반 답변 순으로 찾는다)
// 챗봇 버전 (대화창 위에서 고르고 localStorage 에 남긴다)
//   v1 기본: 브라우저 안에서만 찾는다 (서버 호출 없음)
//   v2 AI: v1 으로 못 찾은 질문을 챗봇 API(chat-api/, 로컬 AI 모델)에 제품·규격·주제 해석만 맡기고, 답은 같은 데이터에서 꺼낸다
// 여는 버튼·대화창·캐릭터 모양은 시안 패널에서 고르고(design.ts 의 CHAT_*), .v2-chat 의 data 속성으로 CSS 에 넘긴다
// 켜고 끄기는 시안 패널의 data-m-bench-chat (v2-sections.css). 국문·영문 v2 레이아웃에 붙어 있고, lang 으로 문구·답변 데이터를 고른다
// 모션: 대화창 열기·닫기, 새 메시지 등장, 답변 전 타이핑 표시, 칩 누름 반응 (동작 줄이기 설정이면 모두 끈다)
const CLOSE_MS = 160;
const GROW_CLOSE_MS = 210; // 새 시안: 버튼 자리로 줄어들며 닫힌다
const TYPING_MS = 500;
const CHAT_API = "https://daeyeon-chat.duckdns.org/daeyeon-chat/ask";
const CHAT_API_TIMEOUT_MS = 10000;
const VERSION_KEY = "dy_chat_ver";
type ChatVer = "v1" | "v2";
// 바텀시트형 첫 화면의 큰 버튼. size 는 상품 고르기로, 나머지는 같은 id 의 답변(knowledge.ts)으로 이어진다
type TileId = "size" | "quote" | "manual" | "contact";
const TILE_ICONS = { size: "find", quote: "doc", manual: "pipe", contact: "phone" } as const;
const savedVersion = (): ChatVer => (typeof window !== "undefined" && localStorage.getItem(VERSION_KEY) === "v1" ? "v1" : "v2");
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 화면 문구. 영문은 초벌 번역 (영문 사이트와 같은 수준)
const TEXT = {
    ko: {
        title: "대연 안내",
        versions: [
            { id: "v1", label: "v1 기본", sub: "상품과 규격을 골라 찾아보세요", note: "챗봇 시안입니다. 입력한 내용은 저장하거나 전송하지 않습니다." },
            { id: "v2", label: "v2 AI", sub: "편하게 물어보시면 챗봇이 찾아 드려요", note: "" },
        ] as { id: ChatVer; label: string; sub: string; note: string }[],
        verGroup: "챗봇 버전",
        restart: "처음으로",
        close: "닫기",
        welcome: "안녕하세요. 찾으시는 상품이 무엇인가요?",
        familyPrefix: /^(PE 볼밸브|EF|HF) /,
        sizeHf: "생산 규격 보기",
        size: "규격(치수) 찾기",
        spec: "주요 사양 (압력·온도 등)",
        catalog: "카탈로그·승인원",
        quote: "견적 문의",
        otherProduct: "다른 상품 고르기",
        backToIntent: "원하는 내용 다시 고르기",
        intentQ: (name: string) => `${name}에 대해 원하시는 내용이 무엇인가요?`,
        pickHf: "생산 규격을 골라 주세요.",
        pickSize: "규격을 골라 주세요.",
        production: "생산 규격",
        anythingElse: "더 필요하신 게 있나요?",
        otherSize: (name: string) => `${name} 다른 규격`,
        unit: "(단위 mm)",
        more: (n: number) => `외 ${n}개 규격은 치수표 페이지에서 확인해 주세요.`,
        hfAvail: (sizes: string) => `${sizes} 규격을 생산합니다. HF 이음관은 치수표 대신 생산 규격만 안내하고 있어, 세부 치수는 승인원이나 문의로 확인해 주세요.`,
        hfNone: (label: string) => `${label} 규격은 생산 목록에 없습니다.`,
        nearby: (list: string) => ` 가까운 규격: ${list}`,
        summaryAsk: (example: string) => `규격을 함께 알려 주시면 치수를 찾아 드립니다. (예: ${example})`,
        count: (n: number) => `(${n}종)`,
        notFound: (label: string) => `${label} 규격은 찾지 못했습니다.`,
        specLink: "치수표 페이지 보기",
        which: (label: string) => `${label} 규격이 있는 상품입니다. 어떤 상품인가요?`,
        whichNone: (label: string) => `${label} 규격은 치수표에서 찾지 못했습니다.`,
        miss: (q: string) => `“${q}”에 맞는 답을 찾지 못했습니다. 다른 낱말로 물어보시거나 담당자에게 문의해 주세요.`,
        missLink: "문의하기로 이동",
        pageLink: (label: string) => `${label} 페이지 보기`,
        related: "관련 질문",
        typing: "답변을 찾는 중",
        inputLabel: "질문",
        placeholder: "직접 입력: EF 소켓 40mm",
        send: "보내기",
        open: "챗봇에게 물어보세요",
        closeChat: "챗봇 닫기",
        tab: "챗봇 문의",
        today: "오늘",
        greet: "제품 규격이 궁금하신가요?",
        greetSub: "상품과 규격을 골라 바로 찾아보세요",
        greetClose: "인사말 닫기",
        sheetTitle: "무엇을 찾으시나요?",
        orderTitle: "견적 요청 도우미",
        orderSub: "제품, 규격, 수량만 골라 주세요",
        tiles: [
            { id: "size", label: "제품 규격 찾기", sub: "상품과 규격으로 치수 보기" },
            { id: "quote", label: "견적 문의", sub: "요청 방법 안내" },
            { id: "manual", label: "시공 방법", sub: "융착, 설치 방법" },
            { id: "contact", label: "연락처", sub: "전화번호와 이메일" },
        ] as { id: TileId; label: string; sub: string }[],
    },
    en: {
        title: "DAEYOUN Guide",
        versions: [
            { id: "v1", label: "v1 Basic", sub: "Pick a product and size to look it up", note: "Chatbot prototype. Nothing you type is stored or sent anywhere." },
            { id: "v2", label: "v2 AI", sub: "Ask in your own words and AI will find it", note: "Chatbot prototype. Only questions the site can't answer are sent to our server for interpretation, and nothing is stored." },
        ] as { id: ChatVer; label: string; sub: string; note: string }[],
        verGroup: "Chatbot version",
        restart: "Start over",
        close: "Close",
        welcome: "Hello. Which product are you looking for?",
        familyPrefix: /^(PE Ball Valve|EF|HF) /,
        sizeHf: "Production sizes",
        size: "Find dimensions",
        spec: "Key specs (pressure, temperature)",
        catalog: "Catalogs & approvals",
        quote: "Request a quote",
        otherProduct: "Choose another product",
        backToIntent: "Back to options",
        intentQ: (name: string) => `What would you like to know about the ${name}?`,
        pickHf: "Choose a production size.",
        pickSize: "Choose a size.",
        production: "Production sizes",
        anythingElse: "Anything else?",
        otherSize: (name: string) => `Other ${name} sizes`,
        unit: "(unit: mm)",
        more: (n: number) => `${n} more sizes are on the dimensions page.`,
        hfAvail: (sizes: string) => `We produce ${sizes}. For HF fittings we list production sizes only; please check the approval documents or contact us for detailed dimensions.`,
        hfNone: (label: string) => `${label} is not in our production range.`,
        nearby: (list: string) => ` Nearest sizes: ${list}`,
        summaryAsk: (example: string) => `Tell me the size as well and I'll find the dimensions (e.g. ${example}).`,
        count: (n: number) => `(${n} sizes)`,
        notFound: (label: string) => `Couldn't find ${label}.`,
        specLink: "View dimensions page",
        which: (label: string) => `These products come in ${label}. Which one do you mean?`,
        whichNone: (label: string) => `Couldn't find ${label} in the dimension tables.`,
        miss: (q: string) => `I couldn't find an answer for “${q}”. Try other words, or contact our team.`,
        missLink: "Go to Contact",
        pageLink: (label: string) => `View ${label}`,
        related: "Related questions",
        typing: "Finding an answer",
        inputLabel: "Question",
        placeholder: "Type a question: EF socket 40mm",
        send: "Send",
        open: "Ask our chatbot",
        closeChat: "Close chatbot",
        tab: "Chatbot",
        today: "Today",
        greet: "Looking for product sizes?",
        greetSub: "Pick a product and size to find it",
        greetClose: "Dismiss greeting",
        sheetTitle: "What are you looking for?",
        orderTitle: "Quote request",
        orderSub: "Just pick a product, size and quantity",
        tiles: [
            { id: "size", label: "Find sizes", sub: "Dimensions by product and size" },
            { id: "quote", label: "Request a quote", sub: "How to send a request" },
            { id: "manual", label: "Installation", sub: "Fusion and fitting" },
            { id: "contact", label: "Contact", sub: "Phone and email" },
        ] as { id: TileId; label: string; sub: string }[],
    },
};
type Text = (typeof TEXT)["ko"];

// 치수표 데이터(spec-tables.json)의 표 제목·머리줄에 남은 한글을 영문 화면에서만 바꿔 보여 준다
const EN_TABLE_WORDS: [string, string][] = [
    ["(국내사양)", "(Domestic)"], ["(미국사양)", "(US)"], ["(일본사양)", "(Japan)"],
    ["KS 볼 밸브 (꼬마타입)", "KS Ball Valve (Short Type)"], ["PE 볼 밸브 (Short type)", "PE Ball Valve (Short Type)"],
    ["Remark / 비고", "Remark"], ["허용공차", "Tolerance"], ["규격", "Size"], ["높이", "Height"], ["인치", " inch"],
];
const tr = (s: string, lang: Lang) => (lang === "en" ? EN_TABLE_WORDS.reduce((out, [ko, en]) => out.split(ko).join(en), s) : s);

// v2 에서 버튼을 누르면 실행되는 동작
type Action =
    | { t: "product"; id: string }
    | { t: "intent"; id: string; intent: Intent }
    | { t: "size"; id: string; table: number; label: string }
    | { t: "restart" };
type Intent = "size" | "spec" | "catalog" | "quote";
type Choice = { label: string; action: Action };
type ChoiceGroup = { title?: string; choices: Choice[] };

type Msg =
    | { id: number; from: "user"; text: string }
    | { id: number; from: "bot"; entry: Entry; related: Entry[] }
    | { id: number; from: "miss"; text: string }
    | { id: number; from: "spec"; result: SpecResult }
    | { id: number; from: "prompt"; text: string; groups: ChoiceGroup[] };
// 새로 붙일 메시지 (id 는 붙일 때 매긴다). 종류별로 나눠서 id 만 뺀다
type NewMsg = Msg extends infer M ? (M extends Msg ? Omit<M, "id"> : never) : never;

// 제품별로 "주요 사양"에 보여 줄 답변 (HF 는 사양 답변이 없어 이 선택지를 뺀다)
const SPEC_ENTRIES: Record<string, string[]> = { bv: ["valve-pressure", "valve-temp", "valve-standard"], ef: ["ef-spec"] };

const welcome = (lang: Lang): Omit<Extract<Msg, { from: "prompt" }>, "id"> => ({
    from: "prompt",
    text: TEXT[lang].welcome,
    groups: productGroups(lang).map((g) => ({
        title: g.label,
        choices: g.products.map((p) => ({ label: productName(p.id, lang).replace(TEXT[lang].familyPrefix, ""), action: { t: "product", id: p.id } as Action })),
    })),
});

function intentPrompt(id: string, lang: Lang): Omit<Extract<Msg, { from: "prompt" }>, "id"> {
    const p = productInfo(id)!;
    const t = TEXT[lang];
    const choices: Choice[] = [{ label: p.family === "hf" ? t.sizeHf : t.size, action: { t: "intent", id, intent: "size" } }];
    if (SPEC_ENTRIES[p.family]) choices.push({ label: t.spec, action: { t: "intent", id, intent: "spec" } });
    choices.push(
        { label: t.catalog, action: { t: "intent", id, intent: "catalog" } },
        { label: t.quote, action: { t: "intent", id, intent: "quote" } },
        { label: t.otherProduct, action: { t: "restart" } },
    );
    return { from: "prompt", text: t.intentQ(productName(id, lang)), groups: [{ choices }] };
}

function sizePrompt(id: string, lang: Lang): Omit<Extract<Msg, { from: "prompt" }>, "id"> {
    const p = productInfo(id)!;
    const t = TEXT[lang];
    const groups: ChoiceGroup[] = sizeGroups(id).map((g) => ({
        title: g.caption ? tr(g.caption, lang) : t.production,
        choices: g.labels.map((label) => ({ label, action: { t: "size", id, table: g.table, label } as Action })),
    }));
    groups.push({ choices: [{ label: t.backToIntent, action: { t: "product", id } }, { label: t.otherProduct, action: { t: "restart" } }] });
    return { from: "prompt", text: p.family === "hf" ? t.pickHf : t.pickSize, groups };
}

function SpecView({ a, lang, onNavigate }: { a: SpecAnswer; lang: Lang; onNavigate: () => void }) {
    const t: Text = TEXT[lang];
    const name = productName(a.id, lang);
    const size = a.sizeLabel && tr(a.sizeLabel, lang);
    return (
        <div className="v2-chat-spec">
            <p className="v2-chat-spec-title"><b>{name}</b>{size && <> · {size}</>}</p>
            {a.tables.map((tb) => (
                <div key={tb.caption} className="v2-chat-table">
                    <small>{tr(tb.caption, lang)} {t.unit}</small>
                    <div className="v2-chat-table-scroll">
                        <table>
                            <thead><tr>{tb.header.map((h) => <th key={h} scope="col">{tr(h, lang)}</th>)}</tr></thead>
                            <tbody>{tb.rows.map((r) => <tr key={r.join("|")}>{r.map((v, i) => (i === 0 ? <th key={i} scope="row">{v}</th> : <td key={i}>{v}</td>))}</tr>)}</tbody>
                        </table>
                    </div>
                    {tb.more > 0 && <small>{t.more(tb.more)}</small>}
                </div>
            ))}
            {a.hf && (a.hf.available
                ? <p>{t.hfAvail(a.hf.sizes.join(", "))}</p>
                : <p>{t.hfNone(size ?? "")}{a.nearby?.length ? t.nearby(a.nearby.join(", ")) : ""}</p>)}
            {a.summary && (
                <>
                    <p>{t.summaryAsk(`${name} ${a.summary[0].first}`)}</p>
                    <ul className="v2-chat-ranges">
                        {a.summary.map((s) => <li key={s.caption}><small>{s.caption ? tr(s.caption, lang) : t.production}</small>{`${s.first} ~ ${s.last} ${t.count(s.count)}`}</li>)}
                    </ul>
                </>
            )}
            {a.nearby && !a.hf && <p>{t.notFound(size ?? "")}{a.nearby.length ? t.nearby(a.nearby.join(", ")) : ""}</p>}
            <Link className="v2-chat-link" href={PREFIX[lang] + a.path} onClick={onNavigate}>{t.specLink}</Link>
        </div>
    );
}

// 브라우저 검색이 못 찾은 질문을 API 에 보내 { product, size, topic } 으로 받는다. 실패·시간 초과·해석 못 함이면 fallback
async function askApi(q: string, lang: Lang, fallback: NewMsg[]): Promise<NewMsg[]> {
    const miss = fallback;
    try {
        const res = await fetch(CHAT_API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ q: q.slice(0, 200) }),
            signal: AbortSignal.timeout(CHAT_API_TIMEOUT_MS),
        });
        if (!res.ok) return miss;
        const r: { product: string | null; size: string; topic: string | null } = await res.json();
        // 규격까지 말했으면 치수, 아니면 일반 답변, 제품만 알면 그 제품의 단계 안내
        if (r.product && r.size) {
            const spec = specById(r.product, r.size);
            if (spec) return [{ from: "spec", result: spec }];
        }
        const entry = entriesFor(lang).find((e) => e.id === r.topic);
        if (entry) return [{ from: "bot", entry, related: [] }];
        if (r.product && productInfo(r.product)) return [intentPrompt(r.product, lang)];
        return miss;
    } catch {
        return miss;
    }
}

export default function ChatBot({ lang = "ko" }: { lang?: Lang }) {
    const t: Text = TEXT[lang];
    const BASE = PREFIX[lang];
    const pathname = usePathname();
    const { chatOpen: chatBtn, chatView, chatChar } = useDesign().state;
    const byId = (id: string) => entriesFor(lang).find((e) => e.id === id)!;
    const [open, setOpen] = useState(false);
    const [closing, setClosing] = useState(false);
    const [typing, setTyping] = useState(false);
    const [msgs, setMsgs] = useState<Msg[]>([]);
    const [text, setText] = useState("");
    const [ver, setVer] = useState<ChatVer>(savedVersion);
    const verInfo = t.versions.find((v) => v.id === ver)!;
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
    const seq = useRef(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const logRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLElement>(null);
    const wasOpen = useRef(false);
    // 바텀시트형 + 메신저형: 대화를 시작하기 전에는 바텀시트형, 시작하면 메신저형으로 그린다 ("처음으로"를 누르면 바텀시트형으로 돌아간다)
    const chatWin = chatView !== "combo" ? chatView : msgs.length === 0 && !typing ? "sheet" : "messenger";
    const grow = chatBtn !== "now" || chatWin !== "now";
    const order = chatWin === "order";
    const home = chatWin === "sheet" && msgs.length === 0 && !typing;

    // 열면 입력칸으로(바텀시트는 키보드가 큰 버튼을 가리지 않게 창으로), 닫으면 여는 버튼으로, 새 메시지가 오면 맨 아래로
    useEffect(() => {
        if (open) (chatWin === "sheet" || !inputRef.current ? panelRef : inputRef).current?.focus();
        else if (wasOpen.current) toggleRef.current?.focus();
        wasOpen.current = open;
        // 열린 채로 시안만 바꿀 때는 초점을 옮기지 않는다
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);
    useEffect(() => {
        const log = logRef.current;
        if (log) log.scrollTop = log.scrollHeight;
    }, [msgs, typing]);
    useEffect(() => () => timers.current.forEach(clearTimeout), []);

    const later = (fn: () => void, ms: number) => {
        if (ms <= 0) return fn();
        timers.current.push(setTimeout(fn, ms));
    };

    // 닫을 때는 사라지는 모션이 끝난 뒤에 대화창을 뺀다
    const close = () => {
        if (closing) return;
        setClosing(true);
        later(() => {
            setOpen(false);
            setClosing(false);
        }, reduced() ? 0 : grow ? GROW_CLOSE_MS : CLOSE_MS);
    };

    // 사용자 말은 바로, 답은 타이핑 표시를 잠깐 보여 준 뒤에 붙인다 (API 를 기다리는 동안에도 타이핑 표시)
    const say = (userText: string, replies: NewMsg[] | Promise<NewMsg[]>) => {
        // 첫 안내는 대화가 비어 있을 때 화면에만 그려 두므로, 첫 선택 때 기록에 넣는다
        setMsgs((m) => [
            ...(m.length === 0 && chatWin !== "sheet" ? [{ ...welcome(lang), id: ++seq.current } as Msg] : []),
            ...m,
            { id: ++seq.current, from: "user", text: userText },
        ]);
        setTyping(true);
        // 타이핑 표시는 최소 TYPING_MS 동안 보이고, API 답이 늦으면 그때까지 이어진다
        const minWait = new Promise<void>((done) => later(done, reduced() ? 0 : TYPING_MS));
        void Promise.all([replies, minWait]).then(([list]) => {
            setTyping(false);
            setMsgs((m) => [...m, ...list.map((r) => ({ ...r, id: ++seq.current }) as Msg)]);
        });
    };

    const answerText = (raw: string): NewMsg[] | Promise<NewMsg[]> => {
        const q = lang === "ko" ? koreanNumbers(raw) : raw;
        const spec = lookupSpec(q);
        if (spec) return [{ from: "spec", result: spec }];
        const hits = search(q, lang);
        const local: NewMsg[] = hits.length
            ? [{ from: "bot", entry: hits[0].entry, related: hits.slice(1).map((h) => h.entry) }]
            : [{ from: "miss", text: raw }];
        // v2: 규격 숫자가 있는데 치수 조회가 못 찾았으면 일반 답변보다 API 해석을 먼저 본다
        if (ver === "v1" || (hits.length && !/\d|미리|밀리|파이/.test(q))) return local;
        return askApi(q, lang, local);
    };

    const chooseVersion = (v: ChatVer) => {
        setVer(v);
        localStorage.setItem(VERSION_KEY, v);
    };

    const ask = (question: string, picked?: Entry) => {
        const q = question.trim();
        if (!q || typing) return;
        setText("");
        say(q, picked ? [{ from: "bot", entry: picked, related: [] }] : answerText(q));
    };

    const run = (choice: Choice) => {
        if (typing) return;
        const a = choice.action;
        if (a.t === "restart") return say(choice.label, [welcome(lang)]);
        if (a.t === "product") return say(choice.label, [intentPrompt(a.id, lang)]);
        if (a.t === "size") {
            const spec = specFor(a.id, a.table, a.label);
            return say(a.label, [
                ...(spec ? [{ from: "spec", result: { kind: "answers", answers: [spec] } } as NewMsg] : []),
                { from: "prompt", text: t.anythingElse, groups: [{ choices: [
                    { label: t.otherSize(productName(a.id, lang)), action: { t: "intent", id: a.id, intent: "size" } },
                    { label: t.backToIntent, action: { t: "product", id: a.id } },
                    { label: t.otherProduct, action: { t: "restart" } },
                ] }] },
            ]);
        }
        const p = productInfo(a.id)!;
        const back: NewMsg = { from: "prompt", text: t.anythingElse, groups: [{ choices: [
            { label: t.backToIntent, action: { t: "product", id: a.id } },
            { label: t.otherProduct, action: { t: "restart" } },
        ] }] };
        if (a.intent === "size") return say(choice.label, [sizePrompt(a.id, lang)]);
        if (a.intent === "spec") {
            const entries = SPEC_ENTRIES[p.family].map(byId);
            return say(choice.label, [...entries.map((e) => ({ from: "bot", entry: e, related: [] }) as NewMsg), back]);
        }
        return say(choice.label, [{ from: "bot", entry: byId(a.intent === "catalog" ? "catalog" : "quote"), related: [] }, back]);
    };

    const runTile = (id: TileId, label: string) => {
        if (typing) return;
        // 누른 버튼이 사라지므로 초점을 대화창으로 옮긴다
        panelRef.current?.focus();
        if (id === "size") return say(label, [welcome(lang)]);
        say(label, [
            { from: "bot", entry: byId(id), related: [] },
            { from: "prompt", text: t.anythingElse, groups: [{ choices: [{ label: t.size, action: { t: "restart" } }] }] },
        ]);
    };

    const openChat = () => setOpen(true);

    // 마지막 안내의 버튼만 보여 준다. 지난 단계는 질문만 남긴다 (고른 값은 사용자 말풍선에 남아 있다)
    const lastPrompt = [...msgs].reverse().find((m) => m.from === "prompt")?.id;

    const renderPrompt = (m: Extract<Msg, { from: "prompt" }>, live: boolean) => (
        <div key={m.id} className="v2-chat-msg is-bot">
            <p>{m.text}</p>
            {live && m.groups.map((g, gi) => (
                <div key={gi} className="v2-chat-group">
                    {g.title && <small>{g.title}</small>}
                    <div className="v2-chat-chips">
                        {g.choices.map((c) => (
                            <button key={c.label} type="button" onClick={() => run(c)}>{c.label}</button>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <div
            className={`v2-chat${open ? " is-open" : ""}${grow ? " is-grow" : ""}`}
            data-btn={chatBtn}
            data-win={chatWin}
            data-char={chatChar}
            onKeyDown={(e) => e.key === "Escape" && open && close()}
        >
            {open && (
                <section ref={panelRef} tabIndex={-1} className={`v2-chat-panel${closing ? " is-closing" : ""}${home ? " is-home" : ""}`} role="dialog" aria-modal="false" aria-labelledby="v2-chat-title">
                    <header className="v2-chat-head">
                        {chatWin !== "now" && <Avatar/>}
                        <div>
                            <h2 id="v2-chat-title">{order ? t.orderTitle : home ? t.sheetTitle : t.title}</h2>
                            <p>{order ? t.orderSub : verInfo.sub}</p>
                            {!order && <div className="v2-chat-ver" role="radiogroup" aria-label={t.verGroup}>
                                {t.versions.map((v) => (
                                    <button key={v.id} type="button" role="radio" aria-checked={ver === v.id} onClick={() => chooseVersion(v.id)}>
                                        {v.label}
                                    </button>
                                ))}
                            </div>}
                        </div>
                        <div className="v2-chat-head-actions">
                            {!order && msgs.length > 0 && <button type="button" className="v2-chat-close" onClick={() => setMsgs([])}>{t.restart}</button>}
                            <button type="button" className="v2-chat-close" onClick={close}>{t.close}</button>
                        </div>
                    </header>

                    {order && <OrderForm lang={lang} tr={(s) => tr(s, lang)} onNavigate={close}/>}
                    {home && (
                        <div className="v2-chat-tiles">
                            {t.tiles.map((tile) => (
                                <button key={tile.id} type="button" onClick={() => runTile(tile.id, tile.label)}>
                                    <Icon name={TILE_ICONS[tile.id]}/>
                                    <b>{tile.label}</b>
                                    <small>{tile.sub}</small>
                                </button>
                            ))}
                        </div>
                    )}
                    {!order && <div className="v2-chat-log" ref={logRef} role="log" aria-live="polite">
                        {(chatWin === "messenger" || chatWin === "sms") && <p className="v2-chat-day">{t.today}</p>}
                        {msgs.length === 0 && chatWin !== "sheet" && renderPrompt({ id: 0, ...welcome(lang) }, true)}
                        {msgs.map((m) => {
                            if (m.from === "user") {
                                return <div key={m.id} className="v2-chat-msg is-user"><p>{m.text}</p></div>;
                            }
                            if (m.from === "prompt") return renderPrompt(m, m.id === lastPrompt);
                            if (m.from === "miss") {
                                return (
                                    <div key={m.id} className="v2-chat-msg is-bot">
                                        <p>{t.miss(m.text)}</p>
                                        <Link className="v2-chat-link" href={`${BASE}/contact/information`} onClick={close}>{t.missLink}</Link>
                                    </div>
                                );
                            }
                            if (m.from === "spec") {
                                const r = m.result;
                                return (
                                    <div key={m.id} className="v2-chat-msg is-bot is-wide">
                                        {r.kind === "which" ? (
                                            r.products.length ? (
                                                <>
                                                    <p>{t.which(tr(r.sizeLabel, lang))}</p>
                                                    <div className="v2-chat-chips">
                                                        {r.products.map((id) => (
                                                            <button key={id} type="button" onClick={() => ask(`${productName(id, lang)} ${tr(r.sizeLabel, lang)}`)}>{productName(id, lang)}</button>
                                                        ))}
                                                    </div>
                                                </>
                                            ) : <p>{t.whichNone(tr(r.sizeLabel, lang))}</p>
                                        ) : r.answers.map((a) => <SpecView key={a.id} a={a} lang={lang} onNavigate={close}/>)}
                                    </div>
                                );
                            }
                            return (
                                <div key={m.id} className="v2-chat-msg is-bot">
                                    <p>{m.entry.a}</p>
                                    {m.entry.link && (
                                        <Link className="v2-chat-link" href={BASE + m.entry.link.path} onClick={close}>
                                            {t.pageLink(m.entry.link.label)}
                                        </Link>
                                    )}
                                    {m.related.length > 0 && (
                                        <div className="v2-chat-chips is-related" aria-label={t.related}>
                                            {m.related.map((e) => (
                                                <button key={e.id} type="button" onClick={() => ask(e.q, e)}>{e.q}</button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        {typing && (
                            <div className="v2-chat-msg is-bot is-typing" aria-label={t.typing}>
                                <p><span/><span/><span/></p>
                            </div>
                        )}
                    </div>}

                    {!order && <form className="v2-chat-form" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
                        <label htmlFor="v2-chat-input" className="v2-chat-sr">{t.inputLabel}</label>
                        <input
                            id="v2-chat-input"
                            ref={inputRef}
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder={t.placeholder}
                            autoComplete="off"
                            maxLength={100}
                        />
                        <button type="submit" disabled={!text.trim() || typing} aria-label={t.send}>{chatWin === "now" ? t.send : <Icon name="send"/>}</button>
                    </form>}
                    {!order && verInfo.note && <p className="v2-chat-note">{verInfo.note}</p>}
                </section>
            )}
            {chatBtn === "phone" && !open && <Greet key={pathname} text={t.greet} sub={t.greetSub} closeLabel={t.greetClose}/>}
            <button
                ref={toggleRef}
                type="button"
                className="v2-chat-toggle"
                aria-expanded={open && !closing}
                aria-label={open ? t.closeChat : t.open}
                onClick={() => (open ? close() : openChat())}
            >
                {chatBtn === "now" && (open ? t.closeChat : t.open)}
                {chatBtn === "pill" && <><Avatar/>{t.open}</>}
                {(chatBtn === "circle" || chatBtn === "bubble") && <Avatar/>}
                {chatBtn === "tab" && <><Avatar/><span className="label">{t.tab}</span></>}
                {chatBtn === "phone" && <Icon name="phone"/>}
            </button>
        </div>
    );
}
