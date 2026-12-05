"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { asset } from "@/lib/asset";
import { SPLASH_SESSION_KEY } from "./design";
import { useDesign } from "./DesignProvider";
import { UI, type Lang } from "./i18n";

// 시안별 재생 시간(ms): 이 시간이 지나면 오버레이를 걷어 낸다
const DURATION = { a: 2900, b: 2900, c: 2900 } as const;
const REDUCED_DURATION = 700;

const BRAND = Array.from("DAEYOUN");

export default function V2Splash({ lang = "ko" }: { lang?: Lang }) {
    const { state, splashNonce } = useDesign();
    const [run, setRun] = useState(0);
    const [visible, setVisible] = useState(false);
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    // 처음 들어왔을 때는 세션당 1회만, 패널에서 다시 보기를 눌렀을 때(nonce 증가)는 항상 재생한다
    useEffect(() => {
        let seen = false;
        try {
            seen = !!window.sessionStorage.getItem(SPLASH_SESSION_KEY);
        } catch {
            seen = false;
        }
        if (splashNonce === 0 && seen) return;
        const start = setTimeout(() => {
            try {
                window.sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
            } catch {
                // 저장 실패는 무시한다
            }
            setRun((n) => n + 1);
            setVisible(true);
        }, 0);
        return () => clearTimeout(start);
    }, [splashNonce]);

    // 재생이 시작되면 시안 길이만큼 뒤에 닫는다 (동작 줄이기를 켠 사용자는 완성 상태만 짧게 보여 준다)
    useEffect(() => {
        if (!visible) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        closeTimer.current = setTimeout(() => setVisible(false), reduce ? REDUCED_DURATION : DURATION[state.splash]);
        return () => { if (closeTimer.current) clearTimeout(closeTimer.current); };
    }, [visible, run, state.splash]);

    if (!visible) return null;

    const variant = state.splash;
    return (
        <div className={`v2-splash v2-splash-${variant}`} key={run} role="dialog" aria-label={UI[lang].splash}>
            {variant === "a" && (
                <>
                    <span className="v2-sp-pipe l" />
                    <span className="v2-sp-pipe r" />
                    <span className="v2-sp-joint" />
                </>
            )}
            {variant === "c" && (
                <>
                    <span className="v2-sp-curtain top" />
                    <span className="v2-sp-curtain bottom" />
                </>
            )}
            <div className="v2-sp-inner">
                {variant === "a" && <img className="v2-sp-logo" src={asset("img/home/logo.png")} alt="" />}
                <p className="v2-sp-brand" aria-label="DAEYOUN">
                    {variant === "b"
                        ? <span aria-hidden="true">DAEYOUN</span>
                        : BRAND.map((ch, i) => (
                            <span className="v2-sp-ch" aria-hidden="true" key={i} style={{ "--i": i } as CSSProperties}>{ch}</span>
                        ))}
                </p>
                <p className="v2-sp-tagline">Connecting the World</p>
                {variant === "b" && <div className="v2-sp-bar" aria-hidden="true"><i /></div>}
            </div>
            <button type="button" className="v2-sp-skip" onClick={() => setVisible(false)}>{UI[lang].skip}</button>
        </div>
    );
}
