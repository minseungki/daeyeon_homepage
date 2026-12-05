"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "../i18n";

// 견적·문의 폼 (design-samples/미국페이지.html 의 Request a quote 폼을 옮김)
// 정적 사이트라 실제로 보내지 않는다: 검증 → 버튼 로딩 → 완료 표시까지만 보여 준다
const TEXT = {
    ko: {
        title: "문의하기",
        lead: "필요한 제품과 규격, 수량을 알려 주시면 담당자가 이메일로 답변드립니다.",
        name: "이름", company: "회사명", email: "이메일", phone: "연락처", optional: "(선택)",
        product: "문의 제품", products: ["PE 볼밸브", "EF 이음관", "HF 이음관", "아직 정하지 않음"],
        message: "규격·수량 등 문의 내용",
        errName: "이름을 입력해 주세요.", errCompany: "회사명을 입력해 주세요.", errEmail: "올바른 이메일 주소를 입력해 주세요.",
        note: "샘플 폼입니다. 실제로 전송되지 않습니다.",
        send: "문의 보내기", sending: "보내는 중",
        sent: "문의가 접수되었습니다. 실제 사이트에서는 지금 담당자에게 전달됩니다.",
    },
    en: {
        title: "Request a Quote",
        lead: "Tell us the product, size and quantity you need. Our export team will reply by email.",
        name: "Full name", company: "Company", email: "Work email", phone: "Phone", optional: "(optional)",
        product: "Product", products: ["PE ball valves", "Electrofusion fittings", "Heat fusion fittings", "Not sure yet"],
        message: "Sizes and quantities",
        errName: "Please enter your name.", errCompany: "Please enter your company.", errEmail: "Please enter a valid email address.",
        note: "Sample form. Nothing is sent.",
        send: "Send request", sending: "Sending",
        sent: "Thank you. In the live site, our export team would receive your request now.",
    },
};

type Field = "name" | "company" | "email";

export default function QuoteForm({ lang = "ko" }: { lang?: Lang }) {
    const t = TEXT[lang];
    const formRef = useRef<HTMLFormElement>(null);
    const [invalid, setInvalid] = useState<Field[]>([]);
    const [shakeKey, setShakeKey] = useState(0);
    const [loading, setLoading] = useState(false);
    const [sentKey, setSentKey] = useState(0);

    // 흔들기용으로 입력칸이 새로 그려진 뒤에 첫 번째 틀린 칸으로 포커스를 옮긴다
    useEffect(() => {
        if (shakeKey && invalid.length) document.getElementById(`qf-${invalid[0]}`)?.focus();
    }, [shakeKey, invalid]);

    const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget;
        const bad = (["name", "company", "email"] as Field[]).filter((key) => {
            const input = form.elements.namedItem(key) as HTMLInputElement;
            return !input.value.trim() || !input.checkValidity();
        });
        setInvalid(bad);
        if (bad.length) {
            // 같은 칸이 다시 틀려도 흔들림이 다시 재생되도록 key 를 바꾼다
            setShakeKey((k) => k + 1);
            return;
        }
        setLoading(true);
        setSentKey(0);
        setTimeout(() => {
            setLoading(false);
            setSentKey((k) => k + 1);
            formRef.current?.reset();
        }, 1200);
    };

    const field = (key: Field, label: string, error: string, type = "text", autoComplete?: string) => {
        const bad = invalid.includes(key);
        return (
            <div className={`v2-qf-field${bad ? " is-invalid" : ""}`}>
                <label htmlFor={`qf-${key}`}>{label}</label>
                <input
                    key={bad ? `${key}-${shakeKey}` : key}
                    id={`qf-${key}`}
                    name={key}
                    type={type}
                    autoComplete={autoComplete}
                    required
                    aria-invalid={bad || undefined}
                    aria-describedby={bad ? `qf-${key}-err` : undefined}
                />
                {bad && <span className="v2-qf-error" id={`qf-${key}-err`}>{error}</span>}
            </div>
        );
    };

    return (
        <section className="v2-qf" aria-labelledby="qf-title">
            <div className="v2-qf-head">
                <h2 id="qf-title">{t.title}</h2>
                <p>{t.lead}</p>
            </div>
            <form ref={formRef} className="v2-qf-form" noValidate onSubmit={onSubmit}>
                {field("name", t.name, t.errName, "text", "name")}
                {field("company", t.company, t.errCompany, "text", "organization")}
                {field("email", t.email, t.errEmail, "email", "email")}
                <div className="v2-qf-field">
                    <label htmlFor="qf-phone">{t.phone} <span>{t.optional}</span></label>
                    <input id="qf-phone" name="phone" type="tel" autoComplete="tel"/>
                </div>
                <div className="v2-qf-field full">
                    <label htmlFor="qf-product">{t.product}</label>
                    <select id="qf-product" name="product">
                        {t.products.map((p) => <option key={p}>{p}</option>)}
                    </select>
                </div>
                <div className="v2-qf-field full">
                    <label htmlFor="qf-message">{t.message} <span>{t.optional}</span></label>
                    <textarea id="qf-message" name="message"/>
                </div>
                <div className="v2-qf-foot">
                    <small>{t.note}</small>
                    <button className={`v2-qf-submit${loading ? " is-loading" : ""}`} type="submit" disabled={loading} aria-busy={loading || undefined}>
                        <span className="spinner" aria-hidden="true"/>
                        <span className="label">{loading ? t.sending : t.send}</span>
                    </button>
                </div>
                <div className="v2-qf-sent" role="status">
                    {sentKey > 0 && (
                        <p key={sentKey}>
                            <svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="#16a34a"/><path d="M7.5 13.5 L11 17 L18.5 9.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            <span>{t.sent}</span>
                        </p>
                    )}
                </div>
            </form>
        </section>
    );
}
