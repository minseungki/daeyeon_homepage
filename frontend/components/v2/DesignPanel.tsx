"use client";

import { useRef, useState } from "react";
import {
    BENCH_GROUP, CHAT_BTN_OPTIONS, CHAT_CHAR_OPTIONS, CHAT_GREET_KEY, CHAT_WIN_OPTIONS, GNB_OPTIONS, MOTION_ITEMS, PROCESS_OPTIONS, SPLASH_OPTIONS, formatSelection,
    type DesignState,
} from "./design";
import { useDesign } from "./DesignProvider";

type RadioKey = "splash" | "gnb" | "flow" | "chatOpen" | "chatView" | "chatChar";

const GROUPS: { key: RadioKey; legend: string; options: readonly { id: string; label: string; badge: string }[] }[] = [
    { key: "splash", legend: "스플래시", options: SPLASH_OPTIONS },
    { key: "gnb", legend: "GNB(상단 메뉴)", options: GNB_OPTIONS },
    { key: "flow", legend: "제조 공정도", options: PROCESS_OPTIONS },
    { key: "chatOpen", legend: "챗봇 여는 버튼", options: CHAT_BTN_OPTIONS },
    { key: "chatView", legend: "챗봇 대화창", options: CHAT_WIN_OPTIONS },
    { key: "chatChar", legend: "챗봇 캐릭터 (처음 디자인에는 안 보임)", options: CHAT_CHAR_OPTIONS },
];

// 클립보드 API 를 쓸 수 없을 때(비보안 환경 등)의 대체 복사
function fallbackCopy(text: string): boolean {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
        ok = document.execCommand("copy");
    } catch {
        ok = false;
    }
    document.body.removeChild(area);
    return ok;
}

export default function DesignPanel() {
    const { state, update, setMotion, reset, replaySplash } = useDesign();
    const [open, setOpen] = useState(false);
    const [notice, setNotice] = useState("");
    const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const say = (message: string) => {
        setNotice(message);
        if (noticeTimer.current) clearTimeout(noticeTimer.current);
        noticeTimer.current = setTimeout(() => setNotice(""), 2500);
    };

    const copy = async () => {
        const text = formatSelection(state);
        let ok = false;
        try {
            await navigator.clipboard.writeText(text);
            ok = true;
        } catch {
            ok = fallbackCopy(text);
        }
        say(ok ? "선택 결과를 복사했습니다" : "복사하지 못했습니다. 직접 선택해 주세요");
    };

    const choose = (key: RadioKey, id: string) => {
        if (key === "chatOpen") {
            try {
                window.localStorage.removeItem(CHAT_GREET_KEY);
            } catch {
                // 저장소를 못 쓰면 지울 것도 없다
            }
        }
        update({ [key]: id } as Partial<Pick<DesignState, RadioKey>>);
        if (key === "splash") replaySplash();
    };

    const checkGroup = (legend: string, items: readonly (typeof MOTION_ITEMS)[number][]) => (
        <fieldset className="v2-panel-group">
            <legend>{legend}</legend>
            {items.map((m) => (
                <label key={m.key} className="v2-panel-check">
                    <input
                        type="checkbox"
                        checked={state.motion[m.key]}
                        onChange={(e) => setMotion(m.key, e.target.checked)}
                    />
                    <span><small>{m.group}</small>{m.label}</span>
                </label>
            ))}
        </fieldset>
    );

    return (
        <aside className={`v2-panel${open ? " is-open" : ""}`} aria-label="시안 전환 패널">
            <button
                type="button"
                className="v2-panel-toggle"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-controls="v2-panel-body"
            >
                시안 전환 {open ? "닫기" : "열기"}
            </button>
            <div className="v2-panel-body" id="v2-panel-body" hidden={!open}>
                {/* 벤치마킹 시안은 지금 검토 중인 항목이라 맨 위에 둔다 */}
                {checkGroup("벤치마킹 시안 (켜기·끄기)", MOTION_ITEMS.filter((m) => m.group === BENCH_GROUP))}

                {GROUPS.map((g) => (
                    <fieldset key={g.key} className="v2-panel-group">
                        <legend>{g.legend}</legend>
                        {g.options.map((o) => (
                            <label key={o.id} className="v2-panel-radio">
                                <input
                                    type="radio"
                                    name={`v2-${g.key}`}
                                    value={o.id}
                                    checked={state[g.key] === o.id}
                                    onChange={() => choose(g.key, o.id)}
                                />
                                <span>{o.label}</span>
                                <em>{o.badge}</em>
                            </label>
                        ))}
                    </fieldset>
                ))}

                {checkGroup("페이지별 모션 (켜기·끄기)", MOTION_ITEMS.filter((m) => m.group !== BENCH_GROUP))}

                <div className="v2-panel-actions">
                    <button type="button" onClick={replaySplash}>스플래시 다시 보기</button>
                    <button type="button" onClick={reset}>기본값으로</button>
                    <button type="button" className="primary" onClick={copy}>선택 결과 복사</button>
                </div>
                <p className="v2-panel-notice" role="status" aria-live="polite">{notice}</p>
            </div>
        </aside>
    );
}
