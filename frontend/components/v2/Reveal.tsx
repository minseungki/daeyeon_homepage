"use client";

import { useEffect } from "react";

type RevealProps = {
    // 화면에 들어오면 is-play 를 달 대상 (v1 마크업 포함 어떤 선택자든 가능)
    selector: string;
    // 대상 안에서 --i(0부터) 순번을 매길 하위 요소. 없으면 대상 자신을 형제 사이 순번으로 매긴다
    item?: string;
};

// 화면에 처음 들어올 때 한 번만 is-play 를 단다. 실제 모션은 v2-sections.css 가 data-m-* 켜기·끄기에 맞춰 입힌다.
// 동작 줄이기를 켠 사용자에게는 바로 is-play 를 달아 완성 상태로 보여 준다.
export default function Reveal({ selector, item }: RevealProps) {
    useEffect(() => {
        const targets = Array.from(document.querySelectorAll<HTMLElement>(selector));
        targets.forEach((el) => {
            if (item) {
                el.querySelectorAll<HTMLElement>(item).forEach((child, i) => child.style.setProperty("--i", String(i)));
            } else if (el.parentElement) {
                el.style.setProperty("--i", String(Array.from(el.parentElement.children).indexOf(el)));
            }
        });

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
            targets.forEach((el) => el.classList.add("is-play"));
            return;
        }

        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-play");
                io.unobserve(entry.target);
            });
        }, { rootMargin: "0px 0px -15% 0px" });
        targets.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [selector, item]);

    return null;
}
