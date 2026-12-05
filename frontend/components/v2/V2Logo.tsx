import type { CSSProperties } from "react";
import type { LogoId } from "./design";
import type { Lang } from "./i18n";

// 로고 시안 A~E (design-samples/로고시안.html). 색은 currentColor(주색)와 --acc(보조색)로 바뀐다
function Mark({ id }: { id: Exclude<LogoId, "c"> }) {
    switch (id) {
        case "a":
            return (
                <svg className="v2-logo-mark" viewBox="0 0 64 64" aria-hidden="true">
                    <rect x="8" y="10" width="11" height="44" rx="1.5" fill="currentColor"/>
                    <path d="M24 15.5 H33 A16.5 16.5 0 0 1 33 48.5 H24" fill="none" stroke="currentColor" strokeWidth="11"/>
                    <circle cx="33" cy="32" r="5.5" style={{ fill: "var(--acc, #f2b705)" }}/>
                </svg>
            );
        case "b":
            return (
                <svg className="v2-logo-mark" viewBox="0 0 64 64" aria-hidden="true">
                    <rect x="3" y="27" width="58" height="10" rx="5" style={{ fill: "var(--acc, #2d6fd6)" }}/>
                    <ellipse cx="32" cy="32" rx="16" ry="24" fill="none" stroke="currentColor" strokeWidth="7"/>
                    <rect x="43.5" y="27" width="11" height="10" style={{ fill: "var(--acc, #2d6fd6)", stroke: "var(--tile-bg, #fff)", strokeWidth: 2 }}/>
                    <rect x="42" y="28" width="14" height="8" style={{ fill: "var(--acc, #2d6fd6)" }}/>
                </svg>
            );
        case "d":
            return (
                <svg className="v2-logo-mark" viewBox="0 0 64 64" aria-hidden="true">
                    <path d="M10 36 A22 22 0 1 0 54 36 A22 22 0 1 0 10 36 Z M15 31 H49 V41 H15 Z" fill="currentColor" fillRule="evenodd"/>
                    <rect x="27" y="7" width="8" height="9" style={{ fill: "var(--acc, #f2b705)" }}/>
                    <rect x="27" y="4" width="31" height="7" rx="3.5" style={{ fill: "var(--acc, #f2b705)" }}/>
                </svg>
            );
        default:
            return (
                <svg className="v2-logo-mark" viewBox="0 0 64 64" aria-hidden="true">
                    <rect x="3" y="27" width="58" height="12" rx="2" fill="currentColor"/>
                    <rect x="17" y="19" width="30" height="28" rx="6" style={{ fill: "var(--acc, #f2b705)" }}/>
                    <rect x="31" y="19" width="2" height="28" fill="currentColor" opacity="0.35"/>
                    <rect x="21" y="10" width="6" height="9" rx="1.5" fill="currentColor"/>
                    <rect x="37" y="10" width="6" height="9" rx="1.5" fill="currentColor"/>
                </svg>
            );
    }
}

// tone: dark = 어두운 배경 위(흰 글자), light = 밝은 배경 위(네이비 글자)
// lang: en 이면 C안 아랫줄을 해외용 문구(PE Valves & Fittings)로 바꾼다
export default function V2Logo({ id, tone = "dark", lang = "ko" }: { id: LogoId; tone?: "dark" | "light"; lang?: Lang }) {
    const style = {
        "--fg": tone === "dark" ? "#ffffff" : "#003466",
        // 보조색은 어두운 배경에서 시안 지정값(B·C 는 밝은 파랑)을 쓴다
        "--acc": tone === "dark" && (id === "b" || id === "c") ? "#7eb3ff" : undefined,
        "--tile-bg": tone === "dark" ? "#04101f" : "#ffffff",
    } as CSSProperties;

    if (id === "c") {
        return (
            <span className="v2-logo v2-logo-word" style={style} role="img" aria-label={lang === "en" ? "DAEYOUN" : "대연 DAEYOUN"}>
                <span className="v2-logo-row" aria-hidden="true">
                    DAEY
                    <svg className="v2-logo-o" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="22"/>
                        <circle cx="50" cy="50" r="19" fill="none" style={{ stroke: "var(--acc, #2d6fd6)" }} strokeWidth="5"/>
                    </svg>
                    UN
                </span>
                {lang === "en"
                    ? <span className="v2-logo-descriptor" aria-hidden="true">PE Valves &amp; Fittings</span>
                    : <span className="v2-logo-ko-line" aria-hidden="true">주식회사 대연</span>}
            </span>
        );
    }

    return (
        <span className="v2-logo" style={style} role="img" aria-label="대연 DAEYOUN">
            <Mark id={id} />
            <span className="v2-logo-words" aria-hidden="true">
                <span className="v2-logo-ko">대연</span>
                <span className="v2-logo-en-sub">DAEYOUN</span>
            </span>
        </span>
    );
}
