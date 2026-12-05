"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import type { Lang } from "../i18n";

// 생산시스템 페이지 원스탑 솔루션 4단계 (이미지·단계 이름은 v1 페이지와 같다)
const STEPS_BY_LANG = {
    ko: [
        { name: "금형제작", imgs: ["02", "03"], alts: ["금형제작 1", "금형제작 2"] },
        { name: "사출 설비", imgs: ["04", "05"], alts: ["사출 설비 1", "사출 설비 2"] },
        { name: "정밀 가공", imgs: ["06", "07"], alts: ["가공팀 1", "가공팀 2"] },
        { name: "조립·검수", imgs: ["08", "09"], alts: ["밸브팀 1", "밸브팀 2"] },
    ],
    en: [
        { name: "Mold Making", imgs: ["02", "03"], alts: ["Mold making 1", "Mold making 2"] },
        { name: "Injection", imgs: ["04", "05"], alts: ["Injection machines 1", "Injection machines 2"] },
        { name: "Machining", imgs: ["06", "07"], alts: ["Machining team 1", "Machining team 2"] },
        { name: "Assembly & Test", imgs: ["08", "09"], alts: ["Valve team 1", "Valve team 2"] },
    ],
};
const STEP_COUNT = 4;

// 화면에 들어오면 1단계부터 4단계까지 선이 차례로 이어지며 사진이 바뀐다. 한 바퀴 돈 뒤에는 멈추고 직접 눌러 볼 수 있다
export default function OneStopSteps({ lang = "ko" }: { lang?: Lang }) {
    const STEPS = STEPS_BY_LANG[lang];
    const [step, setStep] = useState(0);
    const rootRef = useRef<HTMLDivElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        const el = rootRef.current;
        if (!el) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const advance = (n: number) => {
            if (n >= STEP_COUNT) return;
            setStep(n);
            timer.current = setTimeout(() => advance(n + 1), 1600);
        };
        const io = new IntersectionObserver((entries) => {
            if (!entries[0].isIntersecting) return;
            io.disconnect();
            timer.current = setTimeout(() => advance(1), 1600);
        }, { rootMargin: "0px 0px -20% 0px" });
        io.observe(el);
        return () => {
            io.disconnect();
            if (timer.current) clearTimeout(timer.current);
        };
    }, []);

    const pick = (i: number) => {
        if (timer.current) clearTimeout(timer.current);
        setStep(i);
    };

    return (
        <div className="v2-steps-wrap" ref={rootRef}>
            <ol className="v2-steps" style={{ "--p": step / (STEPS.length - 1) } as React.CSSProperties}>
                {STEPS.map((s, i) => (
                    <li key={s.name} className={i < step ? "done" : i === step ? "current" : ""}>
                        <button type="button" onClick={() => pick(i)} aria-current={i === step ? "step" : undefined}>
                            <span className="node">{i + 1}</span>{s.name}
                        </button>
                    </li>
                ))}
            </ol>
            <div className="v2-step-view">
                {[0, 1].map((k) => (
                    <div className="frame" key={k}>
                        {STEPS.map((s, i) => (
                            <img
                                key={s.name}
                                className={i === step ? "on" : ""}
                                loading="lazy"
                                decoding="async"
                                src={asset(`img/tech/production_img_${s.imgs[k]}.jpg`)}
                                alt={s.alts[k]}
                                aria-hidden={i === step ? undefined : true}
                            />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
