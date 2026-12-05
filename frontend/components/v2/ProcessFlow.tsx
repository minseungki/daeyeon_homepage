"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { asset } from "@/lib/asset";
import { useDesign } from "./DesignProvider";

// 제조 공정도 8단계 (문구는 production_flow.svg·시안과 같다). 사진은 시안이 고른 생산·품질 사진
const STEPS = [
    { name: "수입 검사", line1: "자체 QA, LOT별 전수검사", line2: "용융지수 · 수분함량 확인", img: "quality_assurance_img_06.jpg", tag: "LOT 전수" },
    { name: "사출 성형", line1: "원재료 투입 → 초품 제작", line2: "외관 · 치수 · 중량 검사", img: "production_img_04.jpg", tag: "초품 검사" },
    { name: "기계 가공", line1: "사이즈별 정밀 가공", line2: "12시간 냉각 후 재검사", img: "production_img_06.jpg", tag: "12시간 냉각" },
    { name: "사전 조립", line1: "바디 · 엔드 · 볼 수동 조립", line2: "작업자 100% 전수 육안검사", img: "production_img_09.jpg", tag: "100% 육안" },
    { name: "용착", line1: "최신 용착기 자동 용착", line2: "24시간 안정화 · 일련번호", img: "production_img_05.jpg", tag: "24시간 안정화" },
    { name: "공정 검사", line1: "EN · KS · ASME 국제규격", line2: "치수 · 기밀 · 정수압 검사", img: "quality_assurance_img_01.jpg", tag: "정수압" },
    { name: "최종 조립", line1: "100% 전수검사 후 완제품", line2: "QR 바코드 추적성 부착", img: "production_img_08.jpg", tag: "QR 추적" },
    { name: "포장", line1: "발주 수량별 완제품 포장", line2: "운송차량 적재 · 고객 출하", img: "production_img_03.jpg", tag: "출하" },
];

// 입고에서 시작한 제품(노란 점)이 단계마다 도착하며 카드가 켜지고, 앞 단계와 이어진 배관이 그려진다.
// 화면에 처음 들어올 때 한 번 재생하고, 동작 줄이기를 켠 사용자에게는 모든 단계가 켜진 상태로 보여 준다
export default function ProcessFlow() {
    const { state } = useDesign();
    const photo = state.process === "b";
    const [lit, setLit] = useState(0);
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = rootRef.current;
        if (!el) return;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const step = (n: number) => {
            setLit(n);
            if (n < STEPS.length) timer = setTimeout(() => step(n + 1), photo ? 1000 : 800);
        };
        const io = new IntersectionObserver((entries) => {
            if (!entries[0].isIntersecting) return;
            io.disconnect();
            timer = setTimeout(() => step(reduce ? STEPS.length : 1), 0);
        }, { rootMargin: "0px 0px -20% 0px" });
        io.observe(el);
        return () => {
            io.disconnect();
            if (timer) clearTimeout(timer);
        };
        // 시안(A·B)을 바꾸면 처음부터 다시 재생한다
    }, [photo]);

    return (
        <div className={`v2-flow${photo ? " is-photo" : ""}`} ref={rootRef}>
            <ol className="v2-flow-list">
                {STEPS.map((s, i) => {
                    const on = i < lit;
                    const here = lit > 0 && i === Math.min(lit, STEPS.length) - 1;
                    const link = i === 0 ? "" : i === 4 ? " link-top" : i < 4 ? " link-left" : " link-right";
                    return (
                        <li key={s.name} className={`v2-flow-node${on ? " is-lit" : ""}${here ? " is-here" : ""}${link}`} style={{ "--i": i } as CSSProperties}>
                            {i > 0 && <span className="v2-flow-link" aria-hidden="true" />}
                            {photo && (
                                <div className="v2-flow-photo">
                                    <img loading="lazy" decoding="async" src={asset(`img/tech/${s.img}`)} alt={`${s.name} 공정 사진`} />
                                    <span className="tag">{s.tag}</span>
                                </div>
                            )}
                            <div className="v2-flow-text">
                                <span className="no">{i + 1}</span>
                                <h3>{s.name}</h3>
                                <p>{s.line1}<br />{s.line2}</p>
                                {here && <span className="v2-flow-dot" aria-hidden="true" />}
                            </div>
                        </li>
                    );
                })}
            </ol>
            <p className="v2-flow-legend"><span className="navy" />완료된 공정 <span className="gold" />현재 위치의 제품 · 입고 → 출하</p>
        </div>
    );
}
