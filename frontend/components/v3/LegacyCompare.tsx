"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";

// v3: 왼쪽 레거시(daeyoun.kr), 오른쪽 v2 를 iframe 두 개로 나란히 보여 준다
// 레거시는 http 전용이라 https(GitHub Pages)에서는 실제 사이트를 iframe 에 못 띄운다(혼합 콘텐츠 차단)
// → http(로컬)에서는 실제 사이트, https 에서는 scripts/legacy-snapshot.py 로 받아 둔 public/legacy/ 사본을 띄운다
const LEGACY_ORIGIN = "http://www.daeyoun.kr";

const PAIRS = [
    { group: "홈", label: "메인", legacy: "/index", v2: "" },
    { group: "회사소개", label: "회사 개요", legacy: "/about/company", v2: "about/index/" },
    { group: "회사소개", label: "CEO 인사말", legacy: "/about/greeting", v2: "about/ceo/" },
    { group: "회사소개", label: "연혁", legacy: "/about/history", v2: "about/history/" },
    { group: "회사소개", label: "조직도", legacy: "/about/organization", v2: "about/organization/" },
    { group: "회사소개", label: "수출 현황", legacy: "/about/export", v2: "about/export/" },
    { group: "회사소개", label: "오시는 길", legacy: "/about/map", v2: "about/location/" },
    { group: "제품", label: "PE 볼밸브 강도", legacy: "/products/pe", v2: "product/ball-valve-strength/" },
    { group: "제품", label: "PE 볼밸브 치수", legacy: "/products/pe_02", v2: "product/ball-valve-dimension/" },
    { group: "제품", label: "EF 이음관 강도", legacy: "/products/ef", v2: "product/ef-coupling-strength/" },
    { group: "제품", label: "EF 이음관 치수", legacy: "/products/ef_02", v2: "product/ef-coupling-dimension/" },
    { group: "제품", label: "HF 이음관", legacy: "/products/hf", v2: "product/hf-normal-coupling-dimension/" },
    { group: "기술", label: "생산 시스템", legacy: "/technology/production", v2: "tech/production-system/" },
    { group: "기술", label: "품질보증", legacy: "/technology/quality_assurance", v2: "tech/quality-assurance-system/" },
    { group: "기술", label: "인증서", legacy: "/technology/certificate", v2: "tech/certificate/" },
    { group: "기술", label: "시공 설명서", legacy: "/technology/instruction", v2: "tech/manual/" },
    { group: "고객지원", label: "문의하기", legacy: "/contact/inquiry", v2: "contact/information/" },
    { group: "고객지원", label: "카탈로그", legacy: "/contact/cardalog", v2: "contact/catalog/" },
];
const GROUPS = Array.from(new Set(PAIRS.map((p) => p.group)));

const WIDTHS = { desktop: 1440, mobile: 375 } as const;
type Device = keyof typeof WIDTHS;

// 칸 너비에 맞춰 가상 화면 폭(1440/375)을 줄여 보여 준다
function useScale(device: Device) {
    const ref = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ w: 0, h: 0 });
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    const vw = WIDTHS[device];
    const scale = size.w ? Math.min(1, size.w / vw) : 1;
    // 칸이 가상 폭보다 넓으면(모바일 375) 가운데에 둔다
    return { ref, vw, scale, vh: size.h / scale, left: Math.max(0, (size.w - vw * scale) / 2) };
}

function Pane({ title, src, device, frameRef, onLoad }: {
    title: string;
    src: string;
    device: Device;
    frameRef: React.RefObject<HTMLIFrameElement | null>;
    onLoad?: () => void;
}) {
    const { ref, vw, vh, scale, left } = useScale(device);
    return (
        <div className="v3-pane">
            <div className="v3-pane-head">
                <strong>{title}</strong>
                <a href={src} target="_blank" rel="noopener noreferrer">새 창 ↗</a>
            </div>
            <div className="v3-stage" ref={ref}>
                {/* 출처가 바뀌면(실제 사이트 ↔ 사본) src 만 바꾸지 않고 새로 만든다 */}
                <iframe
                    key={src}
                    ref={frameRef}
                    title={title}
                    src={src}
                    onLoad={onLoad}
                    style={{ width: vw, height: vh, left, transform: `scale(${scale})` }}
                    className={device === "mobile" ? "is-mobile" : undefined}
                />
            </div>
        </div>
    );
}

export default function LegacyCompare() {
    const [index, setIndex] = useState(0);
    const [device, setDevice] = useState<Device>("desktop");
    const [live, setLive] = useState(false);
    const [canLive, setCanLive] = useState(false);
    const [sync, setSync] = useState(true);
    const leftRef = useRef<HTMLIFrameElement>(null);
    const rightRef = useRef<HTMLIFrameElement>(null);
    const driver = useRef(-1);

    // 기본은 로컬·배포 모두 사본으로 본다. https 에서는 실제 사이트를 띄울 수 없으므로 http 일 때만 "실제 사이트"를 고를 수 있게 한다
    // 주소의 ?p= 로 처음 볼 페이지를 고를 수 있다
    useEffect(() => {
        // v2 스플래시는 비교할 때 방해가 되므로 이 탭에서는 건너뛴다
        try {
            window.sessionStorage.setItem("dy_v2_splash", "1");
        } catch {
            // 저장소를 못 쓰면 스플래시가 한 번 보일 뿐이다
        }
        const start = setTimeout(() => {
            setCanLive(window.location.protocol === "http:");
            const p = Number(new URLSearchParams(window.location.search).get("p"));
            if (p > 0 && p < PAIRS.length) setIndex(p);
        }, 0);
        return () => clearTimeout(start);
    }, []);

    const pair = PAIRS[index];
    const legacySrc = live ? `${LEGACY_ORIGIN}${pair.legacy}.php` : asset(`legacy${pair.legacy}.html`);
    const v2Src = asset(`v2/ko/${pair.v2}`);

    const choose = (i: number) => {
        setIndex(i);
        const url = new URL(window.location.href);
        url.searchParams.set("p", String(i));
        window.history.replaceState(null, "", url);
    };

    // 스크롤 같이 움직이기: 같은 출처(사본 ↔ v2)일 때만 가능하다. 문서 높이가 달라서 비율로 맞춘다
    // 사용자가 직접 조작한 칸(휠·터치·키·마우스)만 상대 칸을 움직인다. 양쪽이 서로 되받아 움직이면
    // 짧은 레거시 문서 쪽 위치로 v2 가 끌려가 버벅이기 때문이다
    const bindSync = () => {
        const frames = () => [leftRef.current, rightRef.current];
        frames().forEach((f, i) => {
            let win: (Window & { __v3Sync?: boolean }) | null = null;
            try {
                win = f?.contentWindow ?? null;
                if (win) void win.document;
            } catch {
                win = null;
            }
            if (!win || win.__v3Sync) return;
            win.__v3Sync = true;
            const own = win;
            const drive = () => {
                driver.current = i;
            };
            ["wheel", "touchstart", "keydown", "pointerdown"].forEach((t) => own.addEventListener(t, drive, { passive: true }));
            own.addEventListener("scroll", () => {
                if (driver.current !== i || !document.querySelector(".v3[data-sync='on']")) return;
                const other = frames()[1 - i]?.contentWindow;
                if (!other) return;
                let otherEl: HTMLElement;
                try {
                    otherEl = other.document.documentElement;
                } catch {
                    return;
                }
                const max = own.document.documentElement.scrollHeight - own.innerHeight;
                const ratio = max > 0 ? own.scrollY / max : 0;
                other.scrollTo({ top: ratio * (otherEl.scrollHeight - other.innerHeight), behavior: "instant" });
            }, { passive: true });
        });
    };

    const syncable = !live;

    return (
        <div className="v3" data-sync={sync && syncable ? "on" : "off"}>
            <header className="v3-bar">
                <a className="v3-home" href={asset("")}>대연 <b>v3</b> 비교</a>
                <label className="v3-select">
                    <span className="sr-only">비교할 페이지</span>
                    <select value={index} onChange={(e) => choose(Number(e.target.value))}>
                        {GROUPS.map((g) => (
                            <optgroup key={g} label={g}>
                                {PAIRS.map((p, i) => p.group === g && <option key={p.legacy} value={i}>{p.label}</option>)}
                            </optgroup>
                        ))}
                    </select>
                </label>
                <div className="v3-seg" role="group" aria-label="화면 폭">
                    {(Object.keys(WIDTHS) as Device[]).map((d) => (
                        <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)}>
                            {d === "desktop" ? "PC 1440" : "모바일 375"}
                        </button>
                    ))}
                </div>
                <div className="v3-seg" role="group" aria-label="레거시 출처">
                    <button type="button" aria-pressed={live} disabled={!canLive} onClick={() => setLive(true)}
                        title={canLive ? undefined : "https 에서는 http 사이트를 띄울 수 없어 사본만 볼 수 있습니다"}>
                        실제 사이트
                    </button>
                    <button type="button" aria-pressed={!live} onClick={() => setLive(false)}>사본</button>
                </div>
                <label className={`v3-check${syncable ? "" : " is-off"}`}
                    title={syncable ? undefined : "실제 사이트는 다른 출처라 스크롤을 맞출 수 없습니다. 사본으로 바꾸면 됩니다"}>
                    <input type="checkbox" checked={sync && syncable} disabled={!syncable} onChange={(e) => setSync(e.target.checked)}/>
                    스크롤 같이
                </label>
            </header>
            <main className="v3-split">
                <Pane title={live ? "레거시 · daeyoun.kr" : "레거시 · 사본"} src={legacySrc} device={device} frameRef={leftRef} onLoad={bindSync}/>
                <Pane title="v2" src={v2Src} device={device} frameRef={rightRef} onLoad={bindSync}/>
            </main>
        </div>
    );
}
