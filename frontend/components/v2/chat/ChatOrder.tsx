"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { PREFIX, type Lang } from "../i18n";
import { productGroups, productInfo, productName, sizeGroups } from "./specs";

// 대화창 3안 요청서형과 보낸 뒤의 접수 화면 (원본: design-samples/chatbot.html)
// 받는 서버가 없어 실제로 보내지 않는다. 문의하기 폼(QuoteForm)처럼 보낸 뒤의 화면까지만 보여 주고, 화면에 예시라고 밝힌다
const SEND_MS = 1200;
const MAX_QTY = 99999;
const PHOTOS = { bv: "content_02_list_01.jpg", ef: "content_02_list_02.jpg", hf: "content_02_list_03.jpg" };

const TEXT = {
    ko: {
        pickProduct: "견적이 필요한 제품을 골라 주세요.",
        pickSize: "필요한 규격과 수량을 골라 주세요.",
        size: "규격", production: "생산 규격", qty: "수량", less: "수량 줄이기", more: "수량 늘리기",
        empty: "규격을 골라 주세요.",
        count: (n: number) => `${n}개`,
        send: "견적 요청 보내기", sending: "보내는 중", other: "다른 제품 고르기",
        note: "시안 화면입니다. 요청은 실제로 전송되지 않습니다.",
        got: "요청을 접수했어요.", title: "견적 요청", sample: "예시 화면",
        done: "접수 완료", checking: "담당자 확인 중", team: "영업팀", reply: "견적서 회신", replySub: "이메일로 보내 드려요",
        show: "요청 내용 보기", hide: "요청 내용 닫기", product: "제품",
        sms: "진행 상황 문자로 받기",
        sampleNote: "예시 화면이며 실제로 접수되지 않았습니다. 견적은 문의하기나 전화로 요청해 주세요.",
        contact: "문의하기로 이동",
        ask: (name: string, size: string, n: number) => `${name} ${size} ${n}개 견적 부탁드려요`,
    },
    en: {
        pickProduct: "Which product do you need a quote for?",
        pickSize: "Choose the size and quantity.",
        size: "Size", production: "Production sizes", qty: "Quantity", less: "Decrease quantity", more: "Increase quantity",
        empty: "Choose a size.",
        count: (n: number) => `${n} pcs`,
        send: "Send quote request", sending: "Sending", other: "Choose another product",
        note: "Prototype screen. Your request is not actually sent.",
        got: "We received your request.", title: "Quote request", sample: "Sample screen",
        done: "Received", checking: "Under review", team: "Sales team", reply: "Quote sent", replySub: "By email",
        show: "View request", hide: "Hide request", product: "Product",
        sms: "Text me status updates",
        sampleNote: "This is a sample. Nothing was submitted. Please request quotes through Contact or by phone.",
        contact: "Go to Contact",
        ask: (name: string, size: string, n: number) => `Please quote ${n} pcs of ${name}, ${size}`,
    },
};

type Request = { id: string; size: string; qty: number };

function Receipt({ lang, request: r, onNavigate }: { lang: Lang; request: Request; onNavigate: () => void }) {
    const t = TEXT[lang];
    const name = productName(r.id, lang);
    const [detail, setDetail] = useState(false);
    const [sms, setSms] = useState(true);
    return (
        <>
            <div className="v2-chat-msg is-user"><p>{t.ask(name, r.size, r.qty)}</p></div>
            <div className="v2-chat-msg is-bot is-wide">
                <p>{t.got}</p>
                <div className="v2-chat-card">
                    <div className="v2-chat-card-top"><b>{t.title}</b><small>{t.sample}</small></div>
                    <ol className="v2-chat-track">
                        <li className="is-done">
                            <span className="v2-chat-chk" aria-hidden="true"><span><svg viewBox="0 0 14 14"><path d="M3 7.4 5.8 10.2 11 4.4" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg></span></span>
                            <b>{t.done}</b>
                        </li>
                        <li className="is-now" aria-current="step"><b>{t.checking}</b><small>{t.team}</small></li>
                        <li><b>{t.reply}</b><small>{t.replySub}</small></li>
                    </ol>
                    {detail && (
                        <dl className="v2-chat-detail">
                            <dt>{t.product}</dt><dd>{name}</dd>
                            <dt>{t.size}</dt><dd>{r.size}</dd>
                            <dt>{t.qty}</dt><dd>{t.count(r.qty)}</dd>
                        </dl>
                    )}
                    <button type="button" className="v2-chat-ghost" aria-expanded={detail} onClick={() => setDetail(!detail)}>{detail ? t.hide : t.show}</button>
                </div>
                <label className="v2-chat-switch">
                    {t.sms}
                    <input type="checkbox" role="switch" checked={sms} onChange={(e) => setSms(e.target.checked)}/>
                </label>
                <p className="v2-chat-sample">{t.sampleNote}</p>
                <Link className="v2-chat-link" href={`${PREFIX[lang]}/contact/information`} onClick={onNavigate}>{t.contact}</Link>
            </div>
        </>
    );
}

export function OrderForm({ lang, tr, onNavigate }: { lang: Lang; tr: (s: string) => string; onNavigate: () => void }) {
    const t = TEXT[lang];
    const [id, setId] = useState("");
    const [size, setSize] = useState<{ table: number; label: string } | null>(null);
    const [qty, setQty] = useState(1);
    const [stage, setStage] = useState<"edit" | "sending" | "sent">("edit");
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const logRef = useRef<HTMLDivElement>(null);
    useEffect(() => () => clearTimeout(timer.current), []);
    // 단계가 바뀌면 누른 버튼이 사라지므로 초점을 새 내용으로 옮긴다 (처음 열 때는 대화창이 초점을 받는다)
    const moved = useRef(false);
    useEffect(() => {
        if (moved.current) logRef.current?.focus();
        if (logRef.current) logRef.current.scrollTop = 0;
    }, [id, stage]);

    const product = id ? productInfo(id) : undefined;
    const name = id ? productName(id, lang) : "";
    const step = stage === "sent" ? 4 : size ? 3 : id ? 2 : 1;
    const change = (n: number) => setQty(Math.min(MAX_QTY, Math.max(1, Math.floor(n) || 1)));
    const reset = () => {
        moved.current = true;
        setId("");
        setSize(null);
        setQty(1);
        setStage("edit");
    };
    const send = () => {
        moved.current = true;
        setStage("sending");
        timer.current = setTimeout(() => setStage("sent"), SEND_MS);
    };

    return (
        <>
            <div className="v2-chat-steps" aria-hidden="true">{[1, 2, 3, 4].map((n) => <i key={n} className={n <= step ? "is-on" : undefined}/>)}</div>
            <div className="v2-chat-log" ref={logRef} tabIndex={-1} aria-live="polite">
                {!product && (
                    <div className="v2-chat-msg is-bot is-wide">
                        <p>{t.pickProduct}</p>
                        {productGroups(lang).map((g) => (
                            <div key={g.family} className="v2-chat-group">
                                <small>{g.label}</small>
                                <div className="v2-chat-chips">
                                    {g.products.map((p) => (
                                        <button key={p.id} type="button" onClick={() => { moved.current = true; setId(p.id); }}>{productName(p.id, lang)}</button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                {product && stage !== "sent" && (
                    <>
                        <div className="v2-chat-msg is-user"><p>{name}</p></div>
                        <div className="v2-chat-msg is-bot is-wide">
                            <p>{t.pickSize}</p>
                            <fieldset className="v2-chat-card" disabled={stage === "sending"}>
                                <div className="v2-chat-product">
                                    <img src={asset(`img/home/solution/${PHOTOS[product.family]}`)} alt=""/>
                                    <b>{name}</b>
                                </div>
                                <div className="v2-chat-qty">
                                    <label htmlFor="v2-chat-qty">{t.qty}</label>
                                    <div>
                                        <button type="button" aria-label={t.less} disabled={qty <= 1} onClick={() => change(qty - 1)}>-</button>
                                        <input id="v2-chat-qty" type="number" inputMode="numeric" min={1} max={MAX_QTY} value={qty} onChange={(e) => change(Number(e.target.value))} onFocus={(e) => e.target.select()}/>
                                        <button type="button" aria-label={t.more} onClick={() => change(qty + 1)}>+</button>
                                    </div>
                                </div>
                                {sizeGroups(id).map((g) => (
                                    <div key={g.table} className="v2-chat-sizes" role="group" aria-label={`${t.size} ${tr(g.caption)}`}>
                                        <small>{g.caption ? tr(g.caption) : t.production}</small>
                                        <div className="v2-chat-chips">
                                            {g.labels.map((label) => (
                                                <button key={label} type="button" aria-pressed={size?.table === g.table && size.label === label} onClick={() => setSize({ table: g.table, label })}>{tr(label)}</button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </fieldset>
                        </div>
                    </>
                )}
                {stage === "sent" && size && <Receipt lang={lang} request={{ id, size: tr(size.label), qty }} onNavigate={onNavigate}/>}
            </div>
            {product && (
                <div className="v2-chat-bar">
                    <div>
                        {stage !== "sent" && <p>{size ? <><b>{tr(size.label)}</b>, <b>{t.count(qty)}</b></> : t.empty}</p>}
                        <button type="button" disabled={stage === "sending"} onClick={reset}>{t.other}</button>
                    </div>
                    {stage !== "sent" && (
                        <button type="button" className="v2-chat-cta" disabled={!size || stage === "sending"} aria-busy={stage === "sending" || undefined} onClick={send}>{stage === "sending" && <span className="v2-chat-spin" aria-hidden="true"/>}{stage === "sending" ? t.sending : t.send}</button>
                    )}
                </div>
            )}
            <p className="v2-chat-note">{t.note}</p>
        </>
    );
}
