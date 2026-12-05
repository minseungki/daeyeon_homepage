// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/about/index/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import PageShell from "@/components/DefaultPageShell";
import { stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/about/index", {
    title: "About Us",
    description: "DAEYOUN is a specialist manufacturer of PE ball valves and EF / HF fittings for gas and water pipelines.",
});

export default function AboutIndexPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("about.css")}/>

            <PageShell subVisual={{
                title: "About Us",
                message: "Our promise to customers comes first, and we make only the best products.",
                pageClass: "about"
            }}>
                <section className="about-intro">
                    <div className="title-box">
                        <span className="top-label">MESSAGE</span>
                        <h3>Hello,<br/>welcome to <span>DAEYOUN Co., Ltd.</span></h3>
                    </div>
                    <div className="text-box">
                        <p>
                            Founded in 1984, DAEYOUN has built on 30 years of technology and experience, investing in continuous R&amp;D and strict quality control to supply safe, reliable products.
                        </p>
                        <p>
                            We will keep working to supply the best and most stable products and to serve the gas and water piping industry with high-quality service.
                        </p>
                    </div>
                </section>

                <section className="achievement">
                    <div className="achieve-card">
                        <div className="achieve-num">1994</div>
                        <h4>Korea&apos;s First EF Fitting</h4>
                        <p>We were the first in Korea to develop electrofusion PE fittings, which had been fully imported.</p>
                    </div>
                    <div className="achieve-card">
                        <div className="achieve-num">80%</div>
                        <h4>Market Share</h4>
                        <p>Recognized for value and quality, we hold about 80% of the Korean market.</p>
                    </div>
                    <div className="achieve-card">
                        <div className="achieve-num">28<span> countries</span></div>
                        <h4>Global Exports</h4>
                        <p>We export to 28 countries including the USA, Japan, Australia and Russia.</p>
                    </div>
                    <div className="achieve-card">
                        <div className="achieve-num">1998</div>
                        <h4>PE Ball Valve Development</h4>
                        <p>After passing Korea Gas Safety Corporation inspection, our valves became a standard on gas pipeline sites.</p>
                    </div>
                </section>

                <section className="core-values container">
                    <div className="section-title-center">
                        <h3>Core Strengths</h3>
                        <p>DAEYOUN products make the most of polyethylene to deliver top quality.</p>
                    </div>

                    <div className="value-grid">
                        <div className="value-card">
                            <span className="value-icon">₩</span>
                            <span className="value-eng">ECONOMY</span>
                            <p className="value-kor">Economy</p>
                            <p className="value-desc">Fair prices and high durability lower long-term costs.</p>
                        </div>
                        <div className="value-card">
                            <span className="value-icon">⚗</span>
                            <span className="value-eng">RESISTANCE</span>
                            <p className="value-kor">Chemical Resistance</p>
                            <p className="value-desc">Polyethylene resists corrosion and chemicals.</p>
                        </div>
                        <div className="value-card">
                            <span className="value-icon">◎</span>
                            <span className="value-eng">SIMPLICITY</span>
                            <p className="value-kor">Easy Installation</p>
                            <p className="value-desc">Electrofusion makes installation quick and simple.</p>
                        </div>
                        <div className="value-card">
                            <span className="value-icon">◈</span>
                            <span className="value-eng">LIGHTWEIGHT</span>
                            <p className="value-kor">Lightweight</p>
                            <p className="value-desc">Lighter than metal pipe, so easier to carry and install.</p>
                        </div>
                    </div>
                </section>
            </PageShell>
        </>
    );
}