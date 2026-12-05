"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { Lang } from "../i18n";

type HomeHeroProps = {
    slides: { src: string }[];
    title: string;
    description: string;
    interval?: number;
    lang?: Lang;
};

// 홈 메인 비주얼: 슬라이드가 바뀔 때마다 제목이 단어 단위로 나타나고, 아래 막대가 다음 슬라이드까지 남은 시간을 채운다
export default function HomeHero({ slides, title, description, interval = 5000, lang = "ko" }: HomeHeroProps) {
    const en = lang === "en";
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (slides.length <= 1) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), interval);
        return () => clearTimeout(timer);
    }, [index, slides.length, interval]);

    return (
        <section className="v2-hero" style={{ "--v2-dur": `${interval}ms` } as CSSProperties}>
            <div className="v2-hero-slides">
                {slides.map((s, i) => (
                    <div
                        key={s.src}
                        className={`v2-hero-slide${i === index ? " is-active" : ""}`}
                        style={{ backgroundImage: `url("${s.src}")` }}
                    />
                ))}
            </div>
            <div className="v2-hero-copy" key={index}>
                <h1 aria-label={title}>
                    {title.split(" ").map((w, i) => (
                        <span className="v2-w" aria-hidden="true" key={i} style={{ "--i": i } as CSSProperties}>{w}</span>
                    ))}
                </h1>
                <p>{description}</p>
            </div>
            <div className="v2-hero-dots" role="group" aria-label={en ? "Select slide" : "슬라이드 선택"}>
                {slides.map((_, i) => (
                    <button
                        type="button"
                        key={i}
                        className={`${i === index ? "is-active" : ""}${i < index ? " is-done" : ""}`.trim()}
                        onClick={() => setIndex(i)}
                        aria-label={en ? `Slide ${i + 1}` : `슬라이드 ${i + 1}`}
                        aria-current={i === index ? "true" : undefined}
                    >
                        <i />
                    </button>
                ))}
            </div>
        </section>
    );
}
