"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useDesign } from "../DesignProvider";
import type { Lang } from "../i18n";

const STATS = {
    ko: [
        { to: 1000, unit: "만불", label: "수출의 탑 수상 (2014)" },
        { to: 22, unit: "건", label: "국내외 인증 보유" },
        { to: 2, unit: "곳", label: "아산 생산 공장" },
    ],
    en: [
        { to: 10, unit: "M USD", label: "Export Tower Award (2014)" },
        { to: 22, unit: "", label: "Domestic & global certifications" },
        { to: 2, unit: "", label: "Factories in Asan, Korea" },
    ],
};

const TEXT = {
    ko: { heading: "숫자로 보는 대연", note: "※ 시안용 자리표시 수치입니다. 정식 오픈 전에 실제 값을 확인해야 합니다." },
    en: { heading: "DAEYOUN at a Glance", note: "※ Placeholder figures for the design draft. Verify before launch." },
};

function CountUp({ to, unit }: { to: number; unit: string }) {
    const { state } = useDesign();
    const on = state.motion["home.stats"];
    const ref = useRef<HTMLSpanElement>(null);
    const [value, setValue] = useState(to);

    // 화면에 들어오면 0에서 목표 값까지 1.2초 동안 센다. 동작 줄이기를 켠 사용자에게는 최종 값을 그대로 보여 준다
    useEffect(() => {
        const el = ref.current;
        if (!el || !on) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        // 화면에 들어오기 전에는 0 으로 두어, 들어올 때 최종값이 먼저 보였다가 0 으로 떨어지는 깜빡임을 막는다
        const reset = requestAnimationFrame(() => setValue(0));
        let raf = 0;
        const io = new IntersectionObserver((entries) => {
            if (!entries[0].isIntersecting) return;
            io.disconnect();
            const start = performance.now();
            const frame = (now: number) => {
                const t = Math.min((now - start) / 1200, 1);
                setValue(Math.round(to * (1 - Math.pow(1 - t, 3))));
                if (t < 1) raf = requestAnimationFrame(frame);
            };
            raf = requestAnimationFrame(frame);
        }, { rootMargin: "0px 0px -10% 0px" });
        io.observe(el);
        return () => { io.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(reset); setValue(to); };
    }, [on, to]);

    return (
        <span className="v2-stat-num" ref={ref}>
            {value.toLocaleString("ko-KR")}<small>{unit}</small>
        </span>
    );
}

// 신규 섹션 (시안 선택안). 수치는 시안 값을 그대로 쓴 자리표시이며 정식 오픈 전에 사람이 확인해야 한다
export default function HomeStats({ lang = "ko" }: { lang?: Lang }) {
    const t = TEXT[lang];
    return (
        <section className="v2-stats v2-heads" aria-label={t.heading}>
            <div className="container">
                <p className="section-title">DAEYOUN IN NUMBERS</p>
                <h2 className="section-heading">{t.heading}</h2>
                <Link className="v2-more" href={`/v2/${lang}/about/history`}>{lang === "en" ? "View more" : "자세히 보기"}<i aria-hidden="true">→</i></Link>
                <div className="v2-stats-grid">
                    {STATS[lang].map((s) => (
                        <div className="v2-stat" key={s.label}>
                            <CountUp to={s.to} unit={s.unit} />
                            <span className="v2-stat-label">{s.label}</span>
                        </div>
                    ))}
                </div>
                <p className="v2-stats-note">{t.note}</p>
            </div>
        </section>
    );
}
