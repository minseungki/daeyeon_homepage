"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "./i18n";

export type SceneKind = "floors" | "factory";

type Scene = {
    focus: (i: number | null) => void;
    setPlaying: (on: boolean) => void;
    isPlaying: () => boolean;
    setXray?: (on: boolean) => void;
    dispose: () => void;
};
type Point = readonly [number, number];

// 문구는 레거시 공정도 원문을 따른다
const TEXT = {
    ko: {
        stage: {
            floors: "3층 공장에서 8개 공정이 차례로 진행되는 3D 공정도",
            factory: "아산공장 3개 동 안에서 8개 공정이 차례로 진행되는 3D 공정도",
        },
        intro: {
            floors: "3층에서 원료를 받아 1층에서 출하합니다. 공정을 누르면 작업 모습을 가까이에서 볼 수 있습니다.",
            factory: "왼쪽 동에서 원료를 받아 가운데 동을 거쳐 오른쪽 동에서 출하합니다. 공정을 누르면 건물 안의 작업 모습을 가까이에서 볼 수 있습니다.",
        },
        title: "원료 입고부터 제품 출하까지",
        all: "전체 보기",
        outside: "외관 보기",
        inside: "내부 보기",
        pause: "일시 정지",
        play: "재생",
        loading: "공정도를 불러오는 중입니다.",
        failed: "3D 공정도를 표시하지 못했습니다. 아래에서 공정별 설명을 확인해 주세요.",
        steps: [
            ["수입 검사", "대연은 자체 QA 검사를 통하여 모든 수입 검사를 실시합니다. 특히 원료 입고 시에는 LOT별 자체 검사를 통하여 품질을 보증합니다. 예: 용융지수(MFR), 산화유도시간(OIT), 수분 함량 등"],
            ["사출 성형", "QA에서 승인한 원재료를 지정된 사출기 호퍼에 투입하여 1차로 초품을 제작하고 철저히 검사합니다. 양산 전에 외관, 치수, 중량, 색상을 검사하며, 초품 검사가 승인된 후에 제품 양산을 시작할 수 있습니다. 밸브 바디, 엔드, 스템 등은 사출 후 추가로 가공합니다."],
            ["기계 가공", "구성 부품은 사이즈에 맞게 가공한 후 12시간(냉각 시간) 방치하고, 사전 조립 전에 다시 검사를 실시합니다."],
            ["사전 조립", "밸브 사전 조립은 바디, 엔드, 볼 등 모든 부품을 수동으로 조립하며 작업자가 100% 전수 육안 검사를 실시합니다."],
            ["용착", "밸브 바디와 엔드는 최신 용착기로 자동 용착됩니다. 용착이 끝나면 용착기에서 일련번호가 자동 생성됩니다. 다음 조립 단계를 진행하기 전에 용착된 모든 밸브는 육안으로 전수 검사하고 24시간 동안 방치하여 안정화합니다."],
            ["공정 검사", "모든 볼밸브는 EN 1555-4, KS M ISO 10933, ASME 16.40, EN 12201-4, GB 15558.3 등 국제 규격에 따라 검사합니다. 검사 항목은 치수, 외관, 색상, 표시 항목, 기밀 시험, 정수압 강도, 작동 토크 등입니다."],
            ["최종 조립", "대연의 제품은 100% 전수 검사 후에 최종적으로 완제품으로 조립됩니다. 품질 보증을 위하여 고객의 요청에 따라 추적성 바코드(ISO 12176-4)가 제공되며, 스마트폰 앱을 통해 QR 코드로 추적할 수 있습니다."],
            ["포장", "최종 완제품은 발주 수량으로 포장되어 운송 차량에 적재하여 고객에게 전달됩니다."],
        ],
    },
    en: {
        stage: {
            floors: "3D process diagram of eight steps running through a three-story plant",
            factory: "3D process diagram of eight steps running inside the three buildings of the Asan plant",
        },
        intro: {
            floors: "Raw material arrives on the third floor and finished products ship from the first. Select a step to see the work up close.",
            factory: "Raw material arrives at the left building, passes through the center building and ships from the right one. Select a step to see the work inside.",
        },
        title: "From receiving to shipping",
        all: "Full view",
        outside: "Exterior",
        inside: "Interior",
        pause: "Pause",
        play: "Play",
        loading: "Loading the process diagram.",
        failed: "The 3D diagram could not be displayed. Please read the step descriptions below.",
        steps: [
            ["Incoming Inspection", "DAEYOUN carries out all incoming inspections through its own QA. Raw material is tested lot by lot on arrival, for example for melt flow rate (MFR), oxidation induction time (OIT) and moisture content."],
            ["Injection Molding", "Material approved by QA is fed into the designated machine hopper to make a first article. Appearance, dimensions, weight and color are inspected, and mass production starts only after the first article is approved. Valve bodies, ends and stems are machined further after molding."],
            ["Machining", "Components are machined to size, left to cool for 12 hours, and inspected again before pre-assembly."],
            ["Pre-assembly", "The body, ends, ball and all other parts are assembled by hand, and operators visually inspect 100% of the valves."],
            ["Fusion", "Valve bodies and ends are fused automatically on modern fusion machines, which generate a serial number when fusion is complete. Every fused valve is visually inspected and left for 24 hours to stabilize before the next assembly step."],
            ["Process Inspection", "All ball valves are inspected to international standards such as EN 1555-4, KS M ISO 10933, ASME 16.40, EN 12201-4 and GB 15558.3. Checks cover dimensions, appearance, color, marking, leak tightness, hydrostatic strength and operating torque."],
            ["Final Assembly", "Products are assembled into finished goods after 100% inspection. A traceability barcode (ISO 12176-4) is available on request, and products can be traced by QR code with a smartphone app."],
            ["Packing", "Finished products are packed by order quantity, loaded onto trucks and delivered to the customer."],
        ],
    },
};

// 3D 장면은 이 시안을 고른 사람에게만 필요하므로 그때 내려받는다
async function openScene(kind: SceneKind, host: HTMLElement, onFrame: (points: Point[], xray: boolean) => void): Promise<() => Scene> {
    if (kind === "factory") {
        const { createProcessScene } = await import("./process/factory-scene");
        return () => createProcessScene(host, { onFrame });
    }
    const { createProcessScene, STATIONS } = await import("./process/floors-scene");
    return () => createProcessScene(host, {
        onFrame: (project) => onFrame(STATIONS.map((s) => project(s.x, s.y + 4.05, 2.4)), true),
    });
}

// 제조 공정도 B안(3층 공장)·C안(아산공장 3개 동). 공정을 누르면 그 작업으로 다가가고 설명이 바뀐다
export default function ProcessScene({ kind, lang }: { kind: SceneKind; lang: Lang }) {
    const t = TEXT[lang];
    const [current, setCurrent] = useState<number | null>(null);
    const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
    const [playing, setPlaying] = useState(true);
    const [inside, setInside] = useState(true);
    const hostRef = useRef<HTMLDivElement>(null);
    const badgeRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const sceneRef = useRef<Scene | null>(null);

    useEffect(() => {
        const host = hostRef.current;
        if (!host) return;
        let closed = false;
        let lastXray: boolean | null = null;
        openScene(kind, host, (points, xray) => {
            points.forEach(([x, y], i) => {
                const badge = badgeRefs.current[i];
                if (badge) badge.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
            });
            if (xray !== lastXray) {
                lastXray = xray;
                setInside(xray);
            }
        }).then((create) => {
            if (closed) return;
            const scene = create();
            sceneRef.current = scene;
            setPlaying(scene.isPlaying());
            setStatus("ready");
        }).catch((e) => {
            console.error(e);
            if (!closed) setStatus("failed");
        });
        return () => {
            closed = true;
            sceneRef.current?.dispose();
            sceneRef.current = null;
        };
    }, [kind]);

    const select = (i: number | null) => {
        setCurrent(i);
        sceneRef.current?.focus(i);
    };
    const toggle = (i: number) => select(current === i ? null : i);
    const showAll = () => {
        const from = current;
        select(null);
        if (from !== null) stepRefs.current[from]?.focus({ preventScroll: true });
    };
    const toggleInside = () => {
        if (inside && current !== null) select(null);
        sceneRef.current?.setXray?.(!inside);
    };
    const togglePlay = () => {
        sceneRef.current?.setPlaying(!playing);
        setPlaying(!playing);
    };

    return (
        <div className={`v2-scene is-${kind}`} lang={lang}>
            <div className={`v2-scene-stage${current === null ? " is-overview" : ""}${inside ? "" : " is-outside"}`} role="group" aria-label={t.stage[kind]}>
                <div className="v2-scene-canvas" ref={hostRef} />
                {status === "ready" && (
                    <>
                        {/* 아래 공정 버튼과 역할이 같으므로 키보드·스크린리더에는 한 번만 노출한다 */}
                        <div aria-hidden="true">
                            {t.steps.map(([name], i) => (
                                <button key={name} type="button" tabIndex={-1} className={`v2-scene-badge${current === i ? " is-on" : ""}`} ref={(el) => { badgeRefs.current[i] = el; }} onClick={() => toggle(i)}>
                                    <span className="no">{i + 1}</span><span className="name">{name}</span>
                                </button>
                            ))}
                        </div>
                        <div className="v2-scene-controls">
                            {current !== null && <button type="button" onClick={showAll}>{t.all}</button>}
                            {kind === "factory" && <button type="button" onClick={toggleInside}>{inside ? t.outside : t.inside}</button>}
                            <button type="button" onClick={togglePlay}>{playing ? t.pause : t.play}</button>
                        </div>
                    </>
                )}
                {status !== "ready" && <p className="v2-scene-status" role="status">{status === "loading" ? t.loading : t.failed}</p>}
            </div>
            <ol className="v2-scene-steps">
                {t.steps.map(([name], i) => (
                    <li key={name}>
                        <button type="button" aria-pressed={current === i} ref={(el) => { stepRefs.current[i] = el; }} onClick={() => toggle(i)}>
                            <span className="no">{i + 1}</span><span>{name}</span>
                        </button>
                    </li>
                ))}
            </ol>
            <div className="v2-scene-detail" aria-live="polite">
                <h3>{current === null ? t.title : t.steps[current][0]}</h3>
                <p>{current === null ? t.intro[kind] : t.steps[current][1]}</p>
            </div>
        </div>
    );
}
