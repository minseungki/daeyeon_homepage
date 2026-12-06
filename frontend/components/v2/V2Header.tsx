"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { asset } from "@/lib/asset";
import { useDesign } from "./DesignProvider";
import LangSwitch from "./LangSwitch";
import { NAV_GROUPS, PREFIX as PREFIXES, UI, type Lang } from "./i18n";

// GNB 시안의 짧은 메뉴 이름 (navGroups 와 같은 순서, 국문·영문 공통)
const SHORT = ["ABOUT", "PRODUCTS", "TECHNOLOGY", "CONTACT"];

function subscribeScroll(callback: () => void) {
    window.addEventListener("scroll", callback, { passive: true });
    return () => window.removeEventListener("scroll", callback);
}

const trim = (p: string) => p.replace(/\/+$/, "");

// lang 에 따라 경로 접두사(/v2/ko, /v2/en)와 메뉴·버튼 문구를 바꾼다. navGroups 의 href 는 접두사 없는 형태다
export default function V2Header({ lang = "ko" }: { lang?: Lang }) {
    const PREFIX = PREFIXES[lang];
    const QUOTE_HREF = `${PREFIX}/contact/information`;
    const t = UI[lang];
    const navGroups = NAV_GROUPS[lang];
    const { state } = useDesign();
    const gnb = state.gnb;
    const pathname = trim(usePathname());
    const solid = useSyncExternalStore(subscribeScroll, () => window.scrollY > 40, () => false);

    // 모바일 메뉴·C안 전체 화면 메뉴: 열린 시점의 경로를 기억해 페이지가 바뀌면 저절로 닫힌다
    const [openAt, setOpenAt] = useState<string | null>(null);
    const menuOpen = openAt === pathname;
    // 데스크톱 호버 상태 (A·A+: 패널 열림, B: 드롭다운 열림)
    const [focusIdx, setFocusIdx] = useState<number | null>(null);
    const [mark, setMark] = useState({ x: 0, w: 0, instant: true });
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const linkRefs = useRef<(HTMLElement | null)[]>([]);

    const panelOpen = focusIdx !== null;

    useEffect(() => {
        document.body.style.overflow = menuOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [menuOpen]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return;
            setFocusIdx(null);
            setOpenAt(null);
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, []);

    const focusMenu = (i: number) => {
        if (closeTimer.current) clearTimeout(closeTimer.current);
        const el = linkRefs.current[i];
        if (el) {
            // 인디케이터·하이라이트 위치는 transform 으로만 옮긴다 (처음 들어올 때는 미끄러지지 않고 그 자리에서 나타난다)
            setMark({ x: el.offsetLeft, w: el.offsetWidth, instant: focusIdx === null });
        }
        setFocusIdx(i);
    };

    const closeMenu = () => {
        if (closeTimer.current) clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => setFocusIdx(null), 140);
    };

    const toggleMenu = () => setOpenAt(menuOpen ? null : pathname);
    const closeAll = () => { setFocusIdx(null); setOpenAt(null); };

    const isActive = (href: string) => trim(PREFIX + href) === pathname;
    const isMega = gnb === "a" || gnb === "a2";
    const headClass = [
        "v2-head",
        `v2-head-${gnb}`,
        solid ? "is-solid" : "",
        panelOpen ? "is-open" : "",
        menuOpen ? "is-menu" : "",
    ].filter(Boolean).join(" ");
    // 밝은 바탕(흰 헤더) 위에서는 네이비 로고를 쓴다
    const lightLogo = gnb === "b" || ((isMega) && ((solid || panelOpen) && !menuOpen));

    const burger = (text?: string) => (
        <button
            type="button"
            className="v2-burger"
            onClick={toggleMenu}
            aria-label={menuOpen ? t.menuClose : t.menuOpen}
            aria-expanded={menuOpen}
            aria-controls="v2-mobile-nav"
        >
            {text ? <span className="v2-burger-text">{text}</span> : null}
            <span className="v2-burger-bar" aria-hidden="true" />
        </button>
    );

    return (
        <header className={headClass} data-gnb={gnb}>
            <div className="v2-head-bar">
                <Link href={PREFIX} className="v2-head-logo" aria-label={t.home} onClick={closeAll}>
                    {/* 로고는 레거시 CI 를 SVG 로 옮긴 것. 밝은 배경용(색)과 어두운 배경용(흰색)을 둘 다 불러 두고 바꿔 보여 준다 (전환 때 깜빡임 방지) */}
                    <img className="v2-head-logo-img" src={asset("img/v2/logo-header.svg")} alt="" hidden={!lightLogo} />
                    <img className="v2-head-logo-img" src={asset("img/v2/logo-header-dark.svg")} alt="" hidden={lightLogo} />
                </Link>

                {/* A / A+ : 메가 패널 */}
                {isMega && (
                    <nav className="v2-ga-nav" aria-label={t.mainNav} onMouseLeave={closeMenu}>
                        <ul className="v2-ga-menu">
                            {navGroups.map((g, i) => (
                                <li key={g.label}>
                                    <Link
                                        href={PREFIX + g.items[0].href}
                                        ref={(el) => { linkRefs.current[i] = el; }}
                                        onMouseEnter={() => focusMenu(i)}
                                        onFocus={() => focusMenu(i)}
                                        onClick={closeAll}
                                        aria-haspopup="true"
                                        aria-expanded={focusIdx === i}
                                    >
                                        {SHORT[i]}
                                    </Link>
                                </li>
                            ))}
                            <li className="v2-ga-ind" aria-hidden="true" style={{ transform: `translateX(${mark.x}px) scaleX(${mark.w})` }} />
                        </ul>
                    </nav>
                )}

                {gnb === "a" && (
                    <div className="v2-util" onMouseEnter={closeMenu}>
                        <LangSwitch current={lang} />
                    </div>
                )}

                {gnb === "a2" && (
                    <div className="v2-util" onMouseEnter={closeMenu}>
                        <LangSwitch current={lang} />
                        <Link className="v2-quote" href={QUOTE_HREF} onClick={closeAll}>{t.quote}</Link>
                    </div>
                )}

                {/* B : 떠 있는 바 + 메뉴별 드롭다운 */}
                {gnb === "b" && (
                    <>
                        <ul className={`v2-gb-menu${panelOpen ? " is-hover" : ""}`} onMouseLeave={closeMenu}>
                            {navGroups.map((g, i) => (
                                <li key={g.label} className={focusIdx === i ? "on" : ""} ref={(el) => { linkRefs.current[i] = el; }} onMouseEnter={() => focusMenu(i)}>
                                    <Link
                                        href={PREFIX + g.items[0].href}
                                        onFocus={() => focusMenu(i)}
                                        onClick={closeAll}
                                        aria-haspopup="true"
                                        aria-expanded={focusIdx === i}
                                    >
                                        {SHORT[i]}
                                    </Link>
                                    <ul className="v2-gb-drop">
                                        {g.items.map((it) => (
                                            <li key={it.href}>
                                                <Link href={PREFIX + it.href} onClick={closeAll} aria-current={isActive(it.href) ? "page" : undefined}>{it.label}</Link>
                                            </li>
                                        ))}
                                    </ul>
                                </li>
                            ))}
                            <li
                                className={`v2-gb-pill${mark.instant ? " is-instant" : ""}`}
                                aria-hidden="true"
                                style={{ width: mark.w, transform: `translateX(${mark.x}px)` }}
                            />
                        </ul>
                        <div className="v2-util">
                            <LangSwitch current={lang} />
                            <Link className="v2-quote" href={QUOTE_HREF} onClick={closeAll}>{t.quote}</Link>
                        </div>
                    </>
                )}

                {gnb === "c" ? burger("MENU") : burger()}
            </div>

            {/* A / A+ 메가 패널 */}
            {isMega && (
                <div className="v2-ga-panel" onMouseEnter={() => { if (closeTimer.current) clearTimeout(closeTimer.current); }} onMouseLeave={closeMenu}>
                    {navGroups.map((g, i) => (
                        <div key={g.label} className={`v2-ga-col${focusIdx === i ? " on" : ""}`} onMouseEnter={() => focusMenu(i)}>
                            <h3>{g.label}</h3>
                            <small>{t.menuDesc[i]}</small>
                            <ul>
                                {g.items.map((it) => (
                                    <li key={it.href}>
                                        <Link
                                            href={PREFIX + it.href}
                                            tabIndex={panelOpen ? 0 : -1}
                                            onClick={closeAll}
                                            aria-current={isActive(it.href) ? "page" : undefined}
                                        >
                                            {it.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                    <Link
                        className="v2-ga-cta"
                        href={`${PREFIX}/contact/catalog`}
                        tabIndex={panelOpen ? 0 : -1}
                        onClick={closeAll}
                        style={{ "--v2-cta-img": `url("${asset("img/home/solution/content_02_list_02.jpg")}")` } as CSSProperties}
                    >
                        <span><b>{t.catalogCta}</b>{t.catalogCtaSub}</span>
                    </Link>
                </div>
            )}

            {/* C : 전체 화면 메뉴 (PC·모바일 공통) */}
            {gnb === "c" && (
                <div className="v2-gc-overlay" id="v2-mobile-nav" aria-hidden={!menuOpen} inert={!menuOpen}>
                    <ul className="v2-gc-groups">
                        {navGroups.map((g, i) => (
                            <li key={g.label} style={{ "--i": i } as CSSProperties}>
                                <h3><em>0{i + 1}</em>{g.label}</h3>
                                <ul>
                                    {g.items.map((it) => (
                                        <li key={it.href}>
                                            <Link href={PREFIX + it.href} onClick={closeAll} aria-current={isActive(it.href) ? "page" : undefined}>{it.label}</Link>
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ul>
                    <div className="v2-gc-side">
                        <LangSwitch current={lang} />
                        <Link className="v2-quote" href={QUOTE_HREF} onClick={closeAll}>{t.quote}</Link>
                    </div>
                </div>
            )}

            {/* A / A+ / B 모바일: 햄버거 → 아코디언 */}
            {gnb !== "c" && (
                <div className="v2-drawer" id="v2-mobile-nav" aria-hidden={!menuOpen} inert={!menuOpen}>
                    {navGroups.map((g) => (
                        <details key={g.label}>
                            <summary>{g.label}</summary>
                            <div>
                                {g.items.map((it) => (
                                    <Link key={it.href} href={PREFIX + it.href} onClick={closeAll} aria-current={isActive(it.href) ? "page" : undefined}>{it.label}</Link>
                                ))}
                            </div>
                        </details>
                    ))}
                    <div className="v2-drawer-util">
                        <LangSwitch current={lang} />
                    </div>
                </div>
            )}
        </header>
    );
}
