"use client";

import { useState } from "react";
import { asset } from "@/lib/asset";
import type { Lang } from "../i18n";

// 벤치마킹 시안 1: 볼밸브 단면도 번호 ↔ 재질표 연동 (폴리텍 제품 페이지의 단면도 + 재질표 구성을 참고)
// 그림(pe_img_03.jpg)에 이미 ①~⑨ 번호가 있어서 그 자리에 버튼을 겹친다. 좌표는 그림 크기(478x271) 기준 퍼센트
const SPOTS: [number, number][] = [
    [79.6, 95.2], [19.9, 95.2], [56.9, 95.2], [48.5, 95.2], [44.6, 95.2],
    [91.1, 16.2], [91.1, 23.6], [91.1, 29.6], [38.6, 26.4],
];

const PARTS = {
    ko: [
        ["바디", "폴리에틸렌 (PE)", "볼이 안착되는 몸체로 기밀을 유지"],
        ["엔드", "폴리에틸렌 (PE)", "KS·ISO·JIS·ASTM 규격 배관과 융착 연결"],
        ["볼", "폴리프로필렌 (PP)", "적은 힘으로 작동, 기존 PP보다 강도 약 30% 향상"],
        ["볼 시트", "니트릴부타디엔 고무 (NBR)", "넓은 접촉면으로 기밀성이 높고 이물질을 밀어냄"],
        ["리테이너", "폴리프로필렌 (PP)", "볼 시트를 단단히 고정해 이탈을 막음"],
        ["스템", "아세탈", "내구성·인장성이 높고 하단부가 빠지지 않게 설계"],
        ["아답타", "폴리프로필렌 (PP)", "충격에 강하고 90° 개폐를 정확히 유도"],
        ["스템 O-RING", "니트릴부타디엔 고무 (NBR)", "O-RING 여러 겹으로 이중 누설 방지"],
        ["아답타 O-RING", "니트릴부타디엔 고무 (NBR)", "아답타 부분의 기밀 유지"],
    ],
    en: [
        ["Body", "Polyethylene (PE)", "Houses the ball and keeps the valve sealed"],
        ["End", "Polyethylene (PE)", "Fuses to KS, ISO, JIS and ASTM pipes"],
        ["Ball", "Polypropylene (PP)", "Turns with little force, about 30% stronger than standard PP"],
        ["Ball seat", "Nitrile rubber (NBR)", "Wide contact surface for a tight seal"],
        ["Retainer", "Polypropylene (PP)", "Holds the ball seat firmly in place"],
        ["Stem", "Acetal", "Durable stem designed not to slip out"],
        ["Adapter", "Polypropylene (PP)", "Impact resistant, guides an exact 90° turn"],
        ["Stem O-ring", "Nitrile rubber (NBR)", "Multiple O-rings give double leak protection"],
        ["Adapter O-ring", "Nitrile rubber (NBR)", "Keeps the adapter sealed"],
    ],
};

const TEXT = {
    ko: { title: "PE 볼 밸브 구조 및 재질", hint: "그림의 번호를 누르거나 표의 행에 마우스를 올리면 서로 위치가 표시됩니다.", alt: "PE 볼 밸브 단면도", no: "NO", name: "품명", material: "재질", note: "특징", spot: (n: number, name: string) => `${n}번 ${name}` },
    en: { title: "PE Ball Valve Structure and Materials", hint: "Select a number on the drawing, or hover a table row, to see where each part is.", alt: "PE ball valve cutaway", no: "No.", name: "Part", material: "Material", note: "Feature", spot: (n: number, name: string) => `${n}. ${name}` },
};

export default function PartsExplorer({ lang = "ko" }: { lang?: Lang }) {
    const t = TEXT[lang];
    const parts = PARTS[lang];
    const [hover, setHover] = useState<number | null>(null);
    const [pinned, setPinned] = useState<number | null>(null);
    const active = hover ?? pinned;

    // 마우스·포커스는 잠깐 강조, 클릭(탭)은 고정. 같은 번호를 다시 누르면 고정을 푼다
    const bind = (i: number) => ({
        onMouseEnter: () => setHover(i),
        onMouseLeave: () => setHover(null),
        onFocus: () => setHover(i),
        onBlur: () => setHover(null),
        onClick: () => setPinned((p) => (p === i ? null : i)),
    });

    return (
        <section className="v2-parts" aria-labelledby="v2-parts-title">
            <h2 id="v2-parts-title" className="section-title">{t.title}</h2>
            <p className="v2-parts-hint">{t.hint}</p>
            <div className="v2-parts-body">
                <figure className="v2-parts-figure">
                    <img src={asset("img/product/pe_img_03.jpg")} alt={t.alt} width={478} height={271} decoding="async"/>
                    {SPOTS.map(([x, y], i) => (
                        <button
                            key={i}
                            type="button"
                            className={`v2-parts-spot${active === i ? " is-active" : ""}`}
                            style={{ left: `${x}%`, top: `${y}%` }}
                            aria-label={t.spot(i + 1, parts[i][0])}
                            aria-pressed={pinned === i}
                            {...bind(i)}
                        />
                    ))}
                </figure>
                <div className="table-wrap">
                    <table className="v2-parts-table">
                        <thead>
                            <tr><th scope="col">{t.no}</th><th scope="col">{t.name}</th><th scope="col">{t.material}</th><th scope="col">{t.note}</th></tr>
                        </thead>
                        <tbody>
                            {parts.map(([name, material, note], i) => (
                                <tr key={name} className={active === i ? "is-active" : undefined} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                                    <td>
                                        <button type="button" className="v2-parts-no" aria-pressed={pinned === i} aria-label={t.spot(i + 1, name)} {...bind(i)}>{i + 1}</button>
                                    </td>
                                    <th scope="row">{name}</th>
                                    <td>{material}</td>
                                    <td>{note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
