"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Lang } from "../i18n";

type Spec = { key: string; label: string; rows: string[][] };

// 규격(KR·US·JP) 표를 한 자리에서 탭으로 바꿔 본다. 탭 폭이 같아 밑줄은 translateX 로만 옮기고, 표 행은 짧게 순서대로 나타난다
export default function SpecTabs({ title, specs, header, lang = "ko" }: { title: string; specs: Spec[]; header: string[]; lang?: Lang }) {
    const en = lang === "en";
    const [current, setCurrent] = useState(0);
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const next = (current + (e.key === "ArrowRight" ? 1 : specs.length - 1)) % specs.length;
        setCurrent(next);
        tabRefs.current[next]?.focus();
    };

    const spec = specs[current];
    return (
        <section className="v2-spec" aria-label={en ? `${title} standard tabs` : `${title} 규격 탭`}>
            <h2 className="v2-spec-title">{title} <small>{en ? "Quick view by standard" : "규격별 빠른 보기"}</small></h2>
            <div className="v2-tabs" role="tablist" aria-label={en ? "Select standard" : "규격 선택"} onKeyDown={onKeyDown} style={{ "--n": specs.length, "--cur": current } as CSSProperties}>
                {specs.map((s, i) => (
                    <button
                        type="button"
                        role="tab"
                        key={s.key}
                        id={`v2-spec-tab-${s.key}`}
                        aria-selected={i === current}
                        aria-controls="v2-spec-panel"
                        tabIndex={i === current ? 0 : -1}
                        ref={(el) => { tabRefs.current[i] = el; }}
                        onClick={() => setCurrent(i)}
                    >
                        {s.label}
                    </button>
                ))}
                <span className="v2-tab-ink" aria-hidden="true" />
            </div>
            <div className="v2-table-box" role="tabpanel" id="v2-spec-panel" aria-labelledby={`v2-spec-tab-${spec.key}`} tabIndex={0}>
                <table className="v2-dim-table" key={spec.key}>
                    <thead>
                        <tr><th>{en ? "Size" : "규격"}</th>{header.map((h) => <th key={h}>{h}</th>)}</tr>
                    </thead>
                    <tbody>
                        {spec.rows.map((r, i) => (
                            <tr key={r[0]} style={{ "--i": i } as CSSProperties}>
                                {r.map((c, j) => <td key={j}>{c}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
