"use client";

import { useEffect } from "react";

const LOADING_TEXT = "지도를 불러오는 중";

// 카카오 지도는 SDK 를 받은 뒤에 그려져서 잠깐 안내 문구만 보인다. 그 자리(KakaoMap 의 로딩 박스)에
// v2-map-loading 클래스를 달아 시머가 지나가게 한다 (v1 컴포넌트는 수정하지 않는다). 지도가 그려지면 박스 자체가 사라진다.
export default function MapSkeleton() {
    useEffect(() => {
        const mark = () => {
            document.querySelectorAll<HTMLElement>("main span").forEach((span) => {
                if (!span.textContent?.includes(LOADING_TEXT)) return;
                span.parentElement?.classList.add("v2-map-loading");
                span.parentElement?.setAttribute("aria-busy", "true");
            });
        };
        mark();
        const target = document.querySelector("main");
        if (!target) return;
        const observer = new MutationObserver(mark);
        observer.observe(target, { childList: true, subtree: true });
        return () => observer.disconnect();
    }, []);

    return null;
}
