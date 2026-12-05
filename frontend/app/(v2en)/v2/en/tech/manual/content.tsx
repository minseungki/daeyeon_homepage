// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/tech/manual/page.tsx
import { Fragment } from "react";
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import PageShell from "@/components/DefaultPageShell";
import { stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/tech/manual", {
    title: "User Manual",
    description: "How to install DAEYOUN PE ball valves and EF / HF fittings, and what to watch for.",
});

const flowSteps = [
    "Cutting",
    "Cleaning",
    "Scraping",
    "Cleaning Pipe\n& Fitting",
    "Clamping",
    "Fusion",
    "Cooling",
    "Inspection",
];

const manualRows = [
    {
        item: "Cutting",
        procedure: ["1) Cut the pipe with a proper pipe cutter."],
        caution: ["＊Cut the pipe square."],
    },
    {
        item: "Cleaning",
        procedure: [
            "2) Check the pipe for damage and dirt.",
            "3) Wipe off soil and dust with a cloth.",
        ],
        caution: ["＊Cut off any badly damaged section."],
    },
    {
        item: "Scraping the\nFusion Zone",
        procedure: [
            "4) Push the pipe to the middle of the socket and mark the insertion depth.",
            "5) Scrape fully past the mark.",
        ],
        caution: [
            "＊Scrape 0.2 mm or deeper.",
            "＊Use a dedicated scraper.",
        ],
    },
    {
        item: "Cleaning Pipe\n& Fitting",
        procedure: [
            "6) Wipe the socket bore and scraped pipe surface clean.",
            "7) Push the pipe fully to the stopper in the middle of the fitting.",
            "8) Check again that the pipe reaches the marking.",
        ],
        caution: [
            "＊Unpack fittings just before fusion to avoid contamination.",
            "＊Make sure no oil is on the fusion surface.",
        ],
    },
    {
        item: "Clamping",
        procedure: ["9) Fix the pipe and fitting with a clamp for that size."],
        caution: ["＊Clamp so the pipe and fitting are level."],
    },
    {
        item: "Preparation",
        procedure: ["10) Confirm the fusion machine suits the fitting and check its power."],
        caution: [
            "＊See the machine maker's data for the right voltage.",
            "＊Check the output terminals for looseness, rust and dirt.",
        ],
    },
    {
        item: "Fusion",
        procedure: [
            "11) Plug the output cable into the fitting pins.",
            "12) Press Start on the fusion machine.",
            "13) Print the fusion result when done.",
        ],
        caution: [
            "＊Check the fusion time matches the machine display.",
        ],
    },
    {
        item: "Cooling",
        procedure: [
            "14) Leave to cool for the set time.",
            "15) Remove the plug after cooling.",
        ],
        caution: ["＊See the table for fusion and cooling times"],
    },
    {
        item: "Inspection",
        procedure: ["16) Check the indicator after fusion."],
        caution: [
            "＊Indicator height varies with the gap between pipe and fitting.",
        ],
    },
];

function FlowChart() {
    return (
        <div className="flow-chart-wrap">
            <div className="flow-chart-title">Fusion Work Flow Chart</div>
            <div className="flow-chart-steps">
                {flowSteps.map((step, i) => (
                    <Fragment key={i}>
                        <div className="flow-step">
                            <span className="flow-step-num">{i + 1}</span>
                            {step}
                        </div>
                        {i < flowSteps.length - 1 && (
                            <span className="flow-arrow">›</span>
                        )}
                    </Fragment>
                ))}
            </div>
        </div>
    );
}

function ManualTable() {
    return (
        <div className="manual-table-wrap">
            <table className="manual-table">
                <thead>
                    <tr>
                        <th>Step</th>
                        <th>Procedure</th>
                        <th>Caution</th>
                    </tr>
                </thead>
                <tbody>
                    {manualRows.map((row, i) => (
                        <tr key={i}>
                            <td style={{ whiteSpace: "pre-line" }}>{row.item}</td>
                            <td>
                                {row.procedure.map((p, j) => (
                                    <p key={j} style={{ marginBottom: j < row.procedure.length - 1 ? "6px" : 0 }}>{p}</p>
                                ))}
                            </td>
                            <td className="caution">
                                {row.caution.map((c, j) => (
                                    <p key={j} style={{ marginBottom: j < row.caution.length - 1 ? "6px" : 0 }}>{c}</p>
                                ))}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default function TechManualPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("tech.css")}/>

            <PageShell subVisual={{
                title: "User Manual",
                message: "We put our promise to customers first and strive to make only the best products.",
                pageClass: "tech"
            }}>
                {/* Socket */}
                <section className="tech-section">
                    <div className="txt-title-bar">Socket</div>
                    <FlowChart />
                    <ManualTable />
                </section>

                {/* Service tee */}
                <section className="tech-section">
                    <div className="txt-title-bar">Service tee</div>
                    <FlowChart />
                    <ManualTable />
                </section>
            </PageShell>
        </>
    );
}
