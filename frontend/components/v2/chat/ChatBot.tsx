"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ENTRIES, type Entry } from "./knowledge";
import { search } from "./search";
import { PRODUCT_GROUPS, koreanNumbers, lookupSpec,productInfo, sizeGroups, specById, specFor, type SpecAnswer, type SpecResult } from "./specs";

// 챗봇 시안: 사이트에 있는 내용(knowledge.ts)과 치수표(spec-tables.json)에서 찾아 보여 준다
// 상품 → 원하는 내용 → 규격을 버튼으로 고르는 단계 안내형이고, 입력칸에 직접 물어봐도 된다 (규격 조회 → 일반 답변 순으로 찾는다)
// 챗봇 버전 (대화창 위에서 고르고 localStorage 에 남긴다)
//   v1 기본: 브라우저 안에서만 찾는다 (서버 호출 없음)
//   v2 AI: v1 으로 못 찾은 질문을 챗봇 API(chat-api/, 로컬 AI 모델)에 제품·규격·주제 해석만 맡기고, 답은 같은 데이터에서 꺼낸다
// 켜고 끄기는 시안 패널의 data-m-bench-chat (v2-sections.css). 국문 v2 에만 붙어 있다
// 모션: 대화창 열기·닫기, 새 메시지 등장, 답변 전 타이핑 표시, 칩 누름 반응 (동작 줄이기 설정이면 모두 끈다)
const BASE = "/v2/ko";
const CLOSE_MS = 160;
const TYPING_MS = 500;
const CHAT_API = "https://daeyeon-chat.duckdns.org/daeyeon-chat/ask";
const CHAT_API_TIMEOUT_MS = 10000;
const VERSION_KEY = "dy_chat_ver";
type ChatVer = "v1" | "v2";
const VERSIONS: { id: ChatVer; label: string; sub: string; note: string }[] = [
    { id: "v1", label: "v1 기본", sub: "상품과 규격을 골라 찾아보세요", note: "챗봇 시안입니다. 입력한 내용은 저장하거나 전송하지 않습니다." },
    { id: "v2", label: "v2 AI", sub: "편하게 물어보시면 AI가 찾아 드려요", note: "챗봇 시안입니다. 사이트에서 못 찾은 질문만 해석을 위해 서버로 보내며, 저장하지 않습니다." },
];
const savedVersion = (): ChatVer => (typeof window !== "undefined" && localStorage.getItem(VERSION_KEY) === "v1" ? "v1" : "v2");
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const byId = (id: string) => ENTRIES.find((e) => e.id === id)!;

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

const welcome = (): Omit<Extract<Msg, { from: "prompt" }>, "id"> => ({
    from: "prompt",
    text: "안녕하세요. 찾으시는 상품이 무엇인가요?",
    groups: PRODUCT_GROUPS.map((g) => ({
        title: g.label,
        choices: g.products.map((p) => ({ label: p.name.replace(/^(PE 볼밸브|EF|HF) /, ""), action: { t: "product", id: p.id } as Action })),
    })),
});

function intentPrompt(id: string): Omit<Extract<Msg, { from: "prompt" }>, "id"> {
    const p = productInfo(id)!;
    const choices: Choice[] = [{ label: p.family === "hf" ? "생산 규격 보기" : "규격(치수) 찾기", action: { t: "intent", id, intent: "size" } }];
    if (SPEC_ENTRIES[p.family]) choices.push({ label: "주요 사양 (압력·온도 등)", action: { t: "intent", id, intent: "spec" } });
    choices.push(
        { label: "카탈로그·승인원", action: { t: "intent", id, intent: "catalog" } },
        { label: "견적 문의", action: { t: "intent", id, intent: "quote" } },
        { label: "다른 상품 고르기", action: { t: "restart" } },
    );
    return { from: "prompt", text: `${p.name}에 대해 원하시는 내용이 무엇인가요?`, groups: [{ choices }] };
}

function sizePrompt(id: string): Omit<Extract<Msg, { from: "prompt" }>, "id"> {
    const p = productInfo(id)!;
    const groups: ChoiceGroup[] = sizeGroups(id).map((g) => ({
        title: g.caption,
        choices: g.labels.map((label) => ({ label, action: { t: "size", id, table: g.table, label } as Action })),
    }));
    groups.push({ choices: [{ label: "원하는 내용 다시 고르기", action: { t: "product", id } }, { label: "다른 상품 고르기", action: { t: "restart" } }] });
    return { from: "prompt", text: p.family === "hf" ? "생산 규격을 골라 주세요." : "규격을 골라 주세요.", groups };
}

function SpecView({ a, onNavigate }: { a: SpecAnswer; onNavigate: () => void }) {
    return (
        <div className="v2-chat-spec">
            <p className="v2-chat-spec-title"><b>{a.product}</b>{a.sizeLabel && <> · {a.sizeLabel}</>}</p>
            {a.tables.map((t) => (
                <div key={t.caption} className="v2-chat-table">
                    <small>{t.caption} (단위 mm)</small>
                    <div className="v2-chat-table-scroll">
                        <table>
                            <thead><tr>{t.header.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                            <tbody>{t.rows.map((r) => <tr key={r.join("|")}>{r.map((v, i) => (i === 0 ? <th key={i} scope="row">{v}</th> : <td key={i}>{v}</td>))}</tr>)}</tbody>
                        </table>
                    </div>
                    {t.more > 0 && <small>외 {t.more}개 규격은 치수표 페이지에서 확인해 주세요.</small>}
                </div>
            ))}
            {a.hf && (a.hf.available
                ? <p>{a.hf.sizes.join(", ")} 규격을 생산합니다. HF 이음관은 치수표 대신 생산 규격만 안내하고 있어, 세부 치수는 승인원이나 문의로 확인해 주세요.</p>
                : <p>{a.sizeLabel} 규격은 생산 목록에 없습니다.{a.nearby?.length ? ` 가까운 규격: ${a.nearby.join(", ")}` : ""}</p>)}
            {a.summary && (
                <>
                    <p>규격을 함께 알려 주시면 치수를 찾아 드립니다. (예: {a.product} {a.summary[0].range.split(" ~ ")[0]})</p>
                    <ul className="v2-chat-ranges">{a.summary.map((s) => <li key={s.caption}><small>{s.caption}</small>{s.range}</li>)}</ul>
                </>
            )}
            {a.nearby && !a.hf && <p>{a.sizeLabel} 규격은 찾지 못했습니다.{a.nearby.length ? ` 가까운 규격: ${a.nearby.join(", ")}` : ""}</p>}
            <Link className="v2-chat-link" href={BASE + a.path} onClick={onNavigate}>치수표 페이지 보기</Link>
        </div>
    );
}

// 브라우저 검색이 못 찾은 질문을 API 에 보내 { product, size, topic } 으로 받는다. 실패·시간 초과·해석 못 함이면 fallback
async function askApi(q: string, fallback: NewMsg[]): Promise<NewMsg[]> {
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
        const entry = ENTRIES.find((e) => e.id === r.topic);
        if (entry) return [{ from: "bot", entry, related: [] }];
        if (r.product && productInfo(r.product)) return [intentPrompt(r.product)];
        return miss;
    } catch {
        return miss;
    }
}

export default function ChatBot() {
    const [open, setOpen] = useState(false);
    const [closing, setClosing] = useState(false);
    const [typing, setTyping] = useState(false);
    const [msgs, setMsgs] = useState<Msg[]>([]);
    const [text, setText] = useState("");
    const [ver, setVer] = useState<ChatVer>(savedVersion);
    const verInfo = VERSIONS.find((v) => v.id === ver)!;
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
    const seq = useRef(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const logRef = useRef<HTMLDivElement>(null);

    // 열면 입력칸으로, 새 메시지가 오면 맨 아래로
    useEffect(() => {
        if (open) inputRef.current?.focus();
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
        toggleRef.current?.focus();
        setClosing(true);
        later(() => {
            setOpen(false);
            setClosing(false);
        }, reduced() ? 0 : CLOSE_MS);
    };

    // 사용자 말은 바로, 답은 타이핑 표시를 잠깐 보여 준 뒤에 붙인다 (API 를 기다리는 동안에도 타이핑 표시)
    const say = (userText: string, replies: NewMsg[] | Promise<NewMsg[]>) => {
        // 첫 안내는 대화가 비어 있을 때 화면에만 그려 두므로, 첫 선택 때 기록에 넣는다
        setMsgs((m) => [
            ...(m.length === 0 ? [{ ...welcome(), id: ++seq.current } as Msg] : []),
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
        const q = koreanNumbers(raw);
        const spec = lookupSpec(q);
        if (spec) return [{ from: "spec", result: spec }];
        const hits = search(q);
        const local: NewMsg[] = hits.length
            ? [{ from: "bot", entry: hits[0].entry, related: hits.slice(1).map((h) => h.entry) }]
            : [{ from: "miss", text: raw }];
        // v2: 규격 숫자가 있는데 치수 조회가 못 찾았으면 일반 답변보다 API 해석을 먼저 본다
        if (ver === "v1" || (hits.length && !/\d|미리|밀리|파이/.test(q))) return local;
        return askApi(q, local);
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
        if (a.t === "restart") return say(choice.label, [welcome()]);
        if (a.t === "product") return say(choice.label, [intentPrompt(a.id)]);
        if (a.t === "size") {
            const spec = specFor(a.id, a.table, a.label);
            const p = productInfo(a.id)!;
            return say(a.label, [
                ...(spec ? [{ from: "spec", result: { kind: "answers", answers: [spec] } } as NewMsg] : []),
                { from: "prompt", text: "더 필요하신 게 있나요?", groups: [{ choices: [
                    { label: `${p.name} 다른 규격`, action: { t: "intent", id: a.id, intent: "size" } },
                    { label: "원하는 내용 다시 고르기", action: { t: "product", id: a.id } },
                    { label: "다른 상품 고르기", action: { t: "restart" } },
                ] }] },
            ]);
        }
        const p = productInfo(a.id)!;
        const back: NewMsg = { from: "prompt", text: "더 필요하신 게 있나요?", groups: [{ choices: [
            { label: "원하는 내용 다시 고르기", action: { t: "product", id: a.id } },
            { label: "다른 상품 고르기", action: { t: "restart" } },
        ] }] };
        if (a.intent === "size") return say(choice.label, [sizePrompt(a.id)]);
        if (a.intent === "spec") {
            const entries = SPEC_ENTRIES[p.family].map(byId);
            return say(choice.label, [...entries.map((e) => ({ from: "bot", entry: e, related: [] }) as NewMsg), back]);
        }
        return say(choice.label, [{ from: "bot", entry: byId(a.intent === "catalog" ? "catalog" : "quote"), related: [] }, back]);
    };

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
        <div className="v2-chat" onKeyDown={(e) => e.key === "Escape" && open && close()}>
            {open && (
                <section className={`v2-chat-panel${closing ? " is-closing" : ""}`} role="dialog" aria-modal="false" aria-labelledby="v2-chat-title">
                    <header className="v2-chat-head">
                        <div>
                            <h2 id="v2-chat-title">대연 안내</h2>
                            <p>{verInfo.sub}</p>
                            <div className="v2-chat-ver" role="radiogroup" aria-label="챗봇 버전">
                                {VERSIONS.map((v) => (
                                    <button key={v.id} type="button" role="radio" aria-checked={ver === v.id} onClick={() => chooseVersion(v.id)}>
                                        {v.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="v2-chat-head-actions">
                            {msgs.length > 0 && <button type="button" className="v2-chat-close" onClick={() => setMsgs([])}>처음으로</button>}
                            <button type="button" className="v2-chat-close" onClick={close}>닫기</button>
                        </div>
                    </header>

                    <div className="v2-chat-log" ref={logRef} role="log" aria-live="polite">
                        {msgs.length === 0 && renderPrompt({ id: 0, ...welcome() }, true)}
                        {msgs.map((m) => {
                            if (m.from === "user") {
                                return <div key={m.id} className="v2-chat-msg is-user"><p>{m.text}</p></div>;
                            }
                            if (m.from === "prompt") return renderPrompt(m, m.id === lastPrompt);
                            if (m.from === "miss") {
                                return (
                                    <div key={m.id} className="v2-chat-msg is-bot">
                                        <p>&ldquo;{m.text}&rdquo;에 맞는 답을 찾지 못했습니다. 다른 낱말로 물어보시거나 담당자에게 문의해 주세요.</p>
                                        <Link className="v2-chat-link" href={`${BASE}/contact/information`} onClick={close}>문의하기로 이동</Link>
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
                                                    <p>{r.sizeLabel} 규격이 있는 상품입니다. 어떤 상품인가요?</p>
                                                    <div className="v2-chat-chips">
                                                        {r.products.map((name) => (
                                                            <button key={name} type="button" onClick={() => ask(`${name} ${r.sizeLabel}`)}>{name}</button>
                                                        ))}
                                                    </div>
                                                </>
                                            ) : <p>{r.sizeLabel} 규격은 치수표에서 찾지 못했습니다.</p>
                                        ) : r.answers.map((a) => <SpecView key={a.product} a={a} onNavigate={close}/>)}
                                    </div>
                                );
                            }
                            return (
                                <div key={m.id} className="v2-chat-msg is-bot">
                                    <p>{m.entry.a}</p>
                                    {m.entry.link && (
                                        <Link className="v2-chat-link" href={BASE + m.entry.link.path} onClick={close}>
                                            {m.entry.link.label} 페이지 보기
                                        </Link>
                                    )}
                                    {m.related.length > 0 && (
                                        <div className="v2-chat-chips is-related" aria-label="관련 질문">
                                            {m.related.map((e) => (
                                                <button key={e.id} type="button" onClick={() => ask(e.q, e)}>{e.q}</button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        {typing && (
                            <div className="v2-chat-msg is-bot is-typing" aria-label="답변을 찾는 중">
                                <p><span/><span/><span/></p>
                            </div>
                        )}
                    </div>

                    <form className="v2-chat-form" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
                        <label htmlFor="v2-chat-input" className="v2-chat-sr">질문</label>
                        <input
                            id="v2-chat-input"
                            ref={inputRef}
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="직접 입력: EF 소켓 40mm"
                            autoComplete="off"
                            maxLength={100}
                        />
                        <button type="submit" disabled={!text.trim() || typing}>보내기</button>
                    </form>
                    <p className="v2-chat-note">{verInfo.note}</p>
                </section>
            )}
            <button
                ref={toggleRef}
                type="button"
                className="v2-chat-toggle"
                aria-expanded={open && !closing}
                onClick={() => (open ? close() : setOpen(true))}
            >
                {open ? "챗봇 닫기" : "챗봇에게 물어보세요"}
            </button>
        </div>
    );
}
