"use client";

import { useRef, useState, type CSSProperties } from "react";
import type { Lang } from "../i18n";

// 사이즈 칩을 누르면 해당 행으로 부드럽게 스크롤되고 잠깐 강조된다
export default function SizeFinder({ title, rows, header, chips, lang = "ko" }: { title: string; rows: string[][]; header: string[]; chips: string[]; lang?: Lang }) {
    const en = lang === "en";
    const [picked, setPicked] = useState<string | null>(null);
    const [status, setStatus] = useState("");
    const boxRef = useRef<HTMLDivElement>(null);
    const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});

    const pick = (size: string) => {
        const row = rowRefs.current[size];
        if (!row) return;
        setPicked(size);
        setStatus(`${size}${en ? " row" : " 행"}: ${header.map((h, i) => `${h} ${rows.find((r) => r[0] === size)?.[i + 1] ?? ""}`).join(", ")}`);
        if (boxRef.current) boxRef.current.scrollTop = row.offsetTop - 40;
    };

    return (
        <section className="v2-spec v2-finder" aria-label={en ? `${title} quick size finder` : `${title} 사이즈 빠른 찾기`}>
            <h2 className="v2-spec-title">{title} <small>{en ? "Quick size finder" : "사이즈 빠른 찾기"}</small></h2>
            <div className="v2-chips" role="group" aria-label={en ? "Jump to size" : "사이즈 바로가기"}>
                {chips.map((c) => (
                    <button type="button" className="v2-chip" key={c} aria-pressed={picked === c} onClick={() => pick(c)}>{c}</button>
                ))}
            </div>
            <div className="v2-table-box" ref={boxRef} tabIndex={0}>
                <table className="v2-dim-table">
                    <thead>
                        <tr><th>{en ? "Size" : "규격"}</th>{header.map((h) => <th key={h}>{h}</th>)}</tr>
                    </thead>
                    <tbody>
                        {rows.map((r, i) => (
                            <tr
                                key={r[0]}
                                ref={(el) => { rowRefs.current[r[0]] = el; }}
                                className={picked === r[0] ? "is-hit" : ""}
                                style={{ "--i": i } as CSSProperties}
                            >
                                {r.map((c, j) => <td key={j}>{c}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="v2-sr" role="status" aria-live="polite">{status}</p>
        </section>
    );
}
