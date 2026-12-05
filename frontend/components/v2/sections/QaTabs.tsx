"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { asset } from "@/lib/asset";

// 품질보증시스템 페이지의 품질보증 설비 4종 (문구·이미지는 v1 페이지와 같다)
const ITEMS = [
    {
        title: "통인장 시험기",
        desc: "국내 PE 밸브 및 연결 피팅 업체 유일 통인장 시험기 보유. 최대 인장 하중 250Ton, 최대 외경 1,000mm 제품의 통인장 강도 시험을 통하여 제품의 품질을 보증함.",
        img: "01",
    },
    {
        title: "열간내압 시험기",
        desc: "시험 가능 온도 20℃ ~ 100℃, 시험 압력(Hoop Stress) 4Mpa ~ 12.4Mpa, 사용 가능 포트 20Port, 최대 외경 1,000mm 제품까지 시험 가능",
        img: "03",
    },
    {
        title: "X-Ray 검사",
        desc: "업체 최대 X-RAY 검사장비 보유. 630mm 밸브 엔드 까지 X-Ray검사 가능. 중요품목 전수검사를 통한 제품의 품질을 보증, 시사출시 QA검사를 통한 제품 품질의 보증",
        img: "05",
    },
    {
        title: "포장 검수",
        desc: "제품 포장은 마지막 공정이자 품질 보증을 위해 제품 전수 검사를 실시하며 \"저항측정, 외관상태, 열선정열 등\" 검사를 실시하며 합격품만이 포장이 된다.",
        img: "07",
    },
];

// 왼쪽 항목을 누르거나 마우스를 올리면 오른쪽 사진이 바뀐다. 목록은 방향키로도 이동할 수 있다
export default function QaTabs() {
    const [current, setCurrent] = useState(0);
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

    const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
        const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        const next = (current + dir + ITEMS.length) % ITEMS.length;
        setCurrent(next);
        tabRefs.current[next]?.focus();
    };

    return (
        <section className="tech-section v2-qa">
            <div className="txt-title-bar">품질보증 설비</div>
            <div className="v2-qa-wrap">
                <ul className="v2-qa-list" role="tablist" aria-label="품질보증 설비" aria-orientation="vertical" onKeyDown={onKeyDown}>
                    {ITEMS.map((it, i) => (
                        <li key={it.title} style={{ "--i": i } as CSSProperties}>
                            <button
                                type="button"
                                role="tab"
                                id={`v2-qa-tab-${i}`}
                                aria-selected={i === current}
                                aria-controls="v2-qa-panel"
                                tabIndex={i === current ? 0 : -1}
                                ref={(el) => { tabRefs.current[i] = el; }}
                                onClick={() => setCurrent(i)}
                                onMouseEnter={() => setCurrent(i)}
                            >
                                <b>{it.title}</b>
                                <span>{it.desc}</span>
                            </button>
                        </li>
                    ))}
                </ul>
                <div className="v2-qa-media" role="tabpanel" id="v2-qa-panel" aria-labelledby={`v2-qa-tab-${current}`}>
                    {ITEMS.map((it, i) => (
                        <img
                            key={it.title}
                            className={i === current ? "on" : ""}
                            loading="lazy"
                            decoding="async"
                            src={asset(`img/tech/quality_assurance_img_${it.img}.jpg`)}
                            alt={it.title}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
