// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/tech/quality-assurance-system/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import PageShell from "@/components/DefaultPageShell";
import { asset, stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/tech/quality-assurance-system", {
    title: "Quality Assurance",
    description: "DAEYOUN quality assurance equipment and inspection system, including tensile testers, hot hydrostatic testers and X-ray.",
});

const equipmentRows = [
    { name: "Hot hydrostatic tester", spec: "20kgf / ㎠",       qty: 2, use: "Hot hydrostatic test" },
    { name: "Hydraulic tester",          spec: "100kgf / ㎠",      qty: 1, use: "Pressure and burst test" },
    { name: "Falling weight impact tester",     spec: "-",                qty: 1, use: "Impact test for valves and saddles" },
    { name: "Hydraulic press",          spec: "20A ~ 400A",       qty: 1, use: "Crush test of fusion joints" },
    { name: "Density tester",          spec: "0 ~ 210g 0.1mg",  qty: 2, use: "Density and specific gravity" },
    { name: "Constant temperature room",               spec: "-40 ~ 50℃",       qty: 1, use: "Density and specific gravity" },
    { name: "Leak tester",          spec: "10kgf / ㎠",       qty: 2, use: "Leak test" },
    { name: "Torque meter",        spec: "70kgf · M",        qty: 5, use: "Valve torque" },
    { name: "Rubber hardness tester",       spec: "Hardness 100 (Type)",   qty: 1, use: "Rubber hardness" },
    { name: "Compression load tester",      spec: "5,000kgf · M",     qty: 1, use: "Durability" },
    { name: "Height gauge",         spec: "600mm",            qty: 1, use: "Height measurement" },
    { name: "Resistance tester",          spec: "20A ~ 400A",       qty: 2, use: "Resistance" },
    { name: "Melt flow rate tester", spec: "300℃",            qty: 1, use: "MFR test" },
    { name: "Infrared moisture analyzer",        spec: "5 ~ 70g",          qty: 2, use: "Volatile and moisture test" },
    { name: "X-ray tester",         spec: "-",                qty: 1, use: "Heating wire and void check" },
];

const qaItems = [
    {
        title: "Quality Assurance / Equipment: Full-Size Tensile Tester",
        desc: [
            "The only full-size tensile tester among Korean PE valve and fitting makers",
            "Max tensile load 250 tons",
            "Full-size tensile tests on products up to 1,000 mm OD guarantee quality.",
        ],
        mainImg: asset(`img/tech/quality_assurance_img_01.jpg`),
        subImg:  null,
    },
    {
        title: "Quality Assurance / Equipment: Hot Hydrostatic Tester",
        desc: [
            "Test temperature: 20℃ ~ 100℃",
            "Hoop stress: 4 MPa ~ 12.4 MPa",
            "Ports: 20",
            "Tests products up to 1,000 mm OD",
        ],
        mainImg: asset(`img/tech/quality_assurance_img_03.jpg`),
        subImg:  null,
    },
    {
        title: "Quality Assurance / Equipment: X-Ray",
        desc: [
            "The largest X-ray inspection system in the industry",
            "X-ray inspection of valve ends up to 630 mm",
            "100% inspection of key items",
            "QA inspection of trial shots",
        ],
        mainImg: asset(`img/tech/quality_assurance_img_05.jpg`),
        subImg:  null,
    },
    {
        title: "Packing Inspection",
        desc: [
            "Packing is the last step. Every product is checked for resistance, appearance and heating wire alignment, and only passed products are packed.",
        ],
        mainImg: asset(`img/tech/quality_assurance_img_07.jpg`),
        subImg:  null,
    },
];

export default function TechQualityAssuranceSystemPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("tech.css")}/>

            <PageShell subVisual={{
                title: "Quality Assurance",
                message: "We put our promise to customers first and strive to make only the best products.",
                pageClass: "tech"
            }}>
                {/* Inspection Equipment */}
                <section className="tech-section">
                    <div className="txt-title-bar">Inspection Equipment</div>
                    <div className="qa-table-wrap">
                        <table className="qa-table">
                            <thead>
                                <tr>
                                    <th>Category</th>
                                    <th>Equipment</th>
                                    <th>Capacity</th>
                                    <th>Qty</th>
                                    <th>Use</th>
                                </tr>
                            </thead>
                            <tbody>
                                {equipmentRows.map((row, i) => (
                                    <tr key={i}>
                                        {i === 0 && <td rowSpan={equipmentRows.length}>Inspection</td>}
                                        <td>{row.name}</td>
                                        <td>{row.spec}</td>
                                        <td>{row.qty}</td>
                                        <td>{row.use}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* 품질보증 설비 */}
                <section className="tech-section">
                    <div className="txt-title-bar">Quality Assurance Equipment</div>
                    <div className="qa-list">
                        {qaItems.map((item, i) => (
                            <div className="qa-item" key={i}>
                                <img loading="lazy" decoding="async"
                                    src={item.mainImg}
                                    alt={item.title}
                                    className="qa-item-main-img"
                                />
                                <div className="qa-item-body">
                                    <div className="qa-item-title">{item.title}</div>
                                    <ul className="qa-item-desc">
                                        {item.desc.map((d, j) => (
                                            <li key={j}>{d}</li>
                                        ))}
                                    </ul>
                                    {item.subImg && (
                                        <img loading="lazy" decoding="async"
                                            src={item.subImg}
                                            alt={`${item.title} detail`}
                                            className="qa-item-sub-img"
                                        />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </PageShell>
        </>
    );
}
