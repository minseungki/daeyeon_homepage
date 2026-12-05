"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "../i18n";

type Open = { src: string; alt: string };

// v1 인증서 갤러리(.cert-card)에 클릭 확대를 덧입힌다. 썸네일 자리에서 그대로 커지는 FLIP 은 transform 으로만 처리한다.
// 이 모션이 꺼져 있을 때는 아무 동작도 하지 않는다 (data-m-tech-certs 가 on 일 때만 동작)
export default function CertLightbox({ lang = "ko" }: { lang?: Lang }) {
    const en = lang === "en";
    const [open, setOpen] = useState<Open | null>(null);
    const originRef = useRef<HTMLElement | null>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const closingRef = useRef(false);

    useEffect(() => {
        const isOn = () => document.documentElement.getAttribute("data-m-tech-certs") === "on";
        const openCard = (card: HTMLElement) => {
            const img = card.querySelector("img");
            if (!img) return;
            originRef.current = card;
            closingRef.current = false;
            setOpen({ src: img.currentSrc || img.src, alt: img.alt });
        };
        // 확대가 켜져 있을 때만 카드를 버튼처럼 키보드로 접근하게 한다 (v1 마크업은 그대로 두고 속성만 덧붙였다 뗀다)
        const syncCards = () => {
            document.querySelectorAll<HTMLElement>(".cert-card").forEach((card) => {
                if (isOn()) {
                    card.setAttribute("tabindex", "0");
                    card.setAttribute("role", "button");
                    card.setAttribute("aria-label", en ? `Enlarge ${card.querySelector("img")?.alt || "certificate"}` : `${card.querySelector("img")?.alt || "인증서"} 확대`);
                } else {
                    card.removeAttribute("tabindex");
                    card.removeAttribute("role");
                    card.removeAttribute("aria-label");
                }
            });
        };
        const onClick = (e: MouseEvent) => {
            if (!isOn()) return;
            const card = (e.target as Element).closest<HTMLElement>(".cert-card");
            if (card) openCard(card);
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (!isOn() || (e.key !== "Enter" && e.key !== " ")) return;
            const card = (e.target as Element).closest<HTMLElement>(".cert-card");
            if (!card || card !== e.target) return;
            e.preventDefault();
            openCard(card);
        };
        syncCards();
        const mo = new MutationObserver(syncCards);
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-m-tech-certs"] });
        document.addEventListener("click", onClick);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            mo.disconnect();
            document.removeEventListener("click", onClick);
            document.removeEventListener("keydown", onKeyDown);
            document.querySelectorAll<HTMLElement>(".cert-card").forEach((c) => {
                c.removeAttribute("tabindex"); c.removeAttribute("role"); c.removeAttribute("aria-label");
            });
        };
    }, [en]);

    // 열릴 때: 썸네일 크기·위치에서 시작해 제자리로 커진다
    useEffect(() => {
        if (!open) return;
        const big = imgRef.current;
        const thumb = originRef.current?.querySelector("img");
        closeRef.current?.focus();
        if (!big || !thumb || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const from = thumb.getBoundingClientRect();
        const to = big.getBoundingClientRect();
        if (!to.width || !to.height) return;
        big.animate(
            [
                { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
                { transform: "none" },
            ],
            { duration: 350, easing: "cubic-bezier(0.2, 0, 0, 1)" }
        );
    }, [open]);

    const close = () => {
        if (closingRef.current) return;
        closingRef.current = true;
        const big = imgRef.current;
        const origin = originRef.current;
        const done = () => {
            setOpen(null);
            origin?.focus();
        };
        const thumb = origin?.querySelector("img");
        if (!big || !thumb || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            done();
            return;
        }
        const from = thumb.getBoundingClientRect();
        const to = big.getBoundingClientRect();
        const anim = big.animate(
            [
                { transform: "none" },
                { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
            ],
            { duration: 250, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" }
        );
        // 탭이 백그라운드일 때처럼 finish 이벤트가 오지 않아도 닫히도록 타이머를 함께 둔다 (done 은 두 번 불려도 안전하다)
        const fallback = setTimeout(done, 320);
        anim.onfinish = () => { clearTimeout(fallback); done(); };
    };

    if (!open) return null;

    return (
        <div
            className="v2-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={en ? "Enlarged certificate" : "인증서 확대"}
            onClick={(e) => { if (e.target === e.currentTarget) close(); }}
            onKeyDown={(e) => {
                if (e.key === "Escape") close();
                // 대화상자 안에 포커스할 곳이 닫기 버튼 하나뿐이라 Tab 으로 밖으로 나가지 않게 한다
                if (e.key === "Tab") { e.preventDefault(); closeRef.current?.focus(); }
            }}
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={imgRef} src={open.src} alt={open.alt} />
            <button type="button" className="v2-lightbox-close" ref={closeRef} onClick={close}>{en ? "Close" : "닫기"}</button>
        </div>
    );
}
