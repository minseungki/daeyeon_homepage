// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/tech/production-system/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import DefaultPageShell from "@/components/DefaultPageShell";
import { asset, stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/tech/production-system", {
    title: "Production System",
    description: "DAEYOUN production from mold making to injection, machining and valve assembly.",
});

export default function TechProductionSystemPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("tech.css")}/>

            <DefaultPageShell subVisual={{
                title: "Production System",
                message: "We put our promise to customers first and strive to make only the best products.",
                pageClass: "tech"
            }}>
                {/* 제조 공정도 */}
                <section className="tech-section">
                    <div className="txt-title-bar">DAEYOUN Product Process</div>
                    <img loading="lazy" decoding="async"
                        src={asset(`img/tech/production_flow.svg`)}
                        alt="DAEYOUN production process: incoming inspection, injection molding, machining, pre-assembly, fusion, process inspection, final assembly, packing"
                        className="process-diagram"
                    />
                </section>

                {/* 원스탑 솔루션 */}
                <section className="tech-section">
                    <div className="txt-title-bar">DAEYOUN One Stop Solution</div>
                    <div className="solution-desc">
                        <strong>DAEYOUN ONE STOP SOLUTION</strong>
                        We design, build and own the molds for our products, and run small, medium and large
                        injection machines for efficient production.
                        CNC and machining centers raise finishing quality, and machined parts are assembled and inspected in house. To deliver the best quality,
                        we run every step from design to packing as a &ldquo;One Stop Solution&rdquo;.
                    </div>

                    <div className="step-title">1. Mold Making</div>
                    <div className="img-grid-2">
                        <img loading="lazy" decoding="async" src={asset(`img/tech/production_img_02.jpg`)} alt="Mold making 1"/>
                        <img loading="lazy" decoding="async" src={asset(`img/tech/production_img_03.jpg`)} alt="Mold making 2"/>
                    </div>

                    <div className="step-title">2. Injection Machines</div>
                    <div className="img-grid-2">
                        <img loading="lazy" decoding="async" src={asset(`img/tech/production_img_04.jpg`)} alt="Injection machines 1"/>
                        <img loading="lazy" decoding="async" src={asset(`img/tech/production_img_05.jpg`)} alt="Injection machines 2"/>
                    </div>

                    <div className="step-title">3. Machining: In-house Precision Valve Parts</div>
                    <div className="img-grid-2">
                        <img loading="lazy" decoding="async" src={asset(`img/tech/production_img_06.jpg`)} alt="Machining team 1"/>
                        <img loading="lazy" decoding="async" src={asset(`img/tech/production_img_07.jpg`)} alt="Machining team 2"/>
                    </div>

                    <div className="step-title">4. Valve Team: Assembly and Testing</div>
                    <div className="img-grid-2">
                        <img loading="lazy" decoding="async" src={asset(`img/tech/production_img_08.jpg`)} alt="Valve team 1"/>
                        <img loading="lazy" decoding="async" src={asset(`img/tech/production_img_09.jpg`)} alt="Valve team 2"/>
                    </div>
                </section>
            </DefaultPageShell>
        </>
    );
}
