// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/product/ef-coupling-strength/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import DefaultPageShell from "@/components/DefaultPageShell";
import { asset, stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/product/ef-coupling-strength", {
    title: "EF Fitting Features",
    description: "Features and installation benefits of DAEYOUN electrofusion (E/F) polyethylene fittings.",
});

export default function ProductEfCouplingStrengthPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("product.css")}/>
            <link rel="stylesheet" href={stylesheet("ef-coupling-strength.css")}/>

            <DefaultPageShell subVisual={{
                title: "EF Fitting Features",
                message: "We put our promise to customers first and strive to make only the best products.",
                pageClass: "product"
            }}>
                <section className="info-section">
                    <h2 className="section-title">E/F Sockets for Gas and Water: Features and Specifications</h2>
                    <section className="hero-section">
                        <div className="hero-content">
                            <h1 className="hero-title">
                                DAEYOUN <strong>Electrofusion PE Fittings (E/F)</strong>
                            </h1>
                            <p className="hero-description">
                                First developed in Korea in 1994.<br/>
                                Discover DAEYOUN technology and quality.
                            </p>
                        </div>
                        <div className="hero-image-wrapper">
                            <img loading="lazy" decoding="async" src={asset("img/product/ef_img_01.jpg")} alt="DAEYOUN PE pipes and fittings" className="hero-pipe-image"/>
                        </div>
                    </section>
                    <div className="sub-section">
                        <h3>Electrofusion Fitting System</h3>
                        <div className="tech-info-body">
                            <p className="main-desc">
                                <strong>Electric current through the built-in heating wire</strong> creates resistance heat that fuses the joint.
                            </p>

                            <div className="process-flow">
                                <div className="flow-step">
                                    <span className="step-label">Heating</span>
                                    <p>Resistance heat melts the fitting bore and pipe surface</p>
                                </div>
                                <div className="flow-arrow">▶</div>
                                <div className="flow-step">
                                    <span className="step-label">Auto Control</span>
                                    <p>Press START and the fusion time is set automatically</p>
                                </div>
                                <div className="flow-arrow">▶</div>
                                <div className="flow-step">
                                    <span className="step-label">Full Bond</span>
                                    <p>Melt expansion fills the gap for a leak-tight joint</p>
                                </div>
                            </div>

                            <p className="detail-text">
                                As the wire heats, <strong>expanding molten PE</strong> fills the gap between the pipe and fitting for a complete fusion.
                            </p>
                        </div>
                    </div>
                    <div className="sub-section">
                        <h3>Electrofusion Fitting (E/F) Features</h3>
                        <div className="caution-box feature-box">
                            <div className="caution-item">
                                <span className="step-badge feature-badge">01</span>
                                <div className="item-content">
                                    <p><strong>Polyethylene</strong></p>
                                    <p className="sub-desc">Polyethylene offers excellent <strong>corrosion, chemical and cold resistance</strong> and lasts for decades.</p>
                                </div>
                            </div>

                            <div className="caution-item">
                                <span className="step-badge feature-badge">02</span>
                                <div className="item-content">
                                    <p><strong>One-Touch Installation</strong></p>
                                    <p className="sub-desc">Connect the fusion machine and <strong>fusion and cooling times are set automatically</strong>. Just press start.</p>
                                </div>
                            </div>

                            <div className="caution-item">
                                <span className="step-badge feature-badge">03</span>
                                <div className="item-content">
                                    <p><strong>Cost Effective</strong></p>
                                    <p className="sub-desc"><strong>Lower material and installation costs</strong> than other piping.</p>
                                </div>
                            </div>

                            <div className="caution-item">
                                <span className="step-badge feature-badge">04</span>
                                <div className="item-content">
                                    <p><strong>Excellent Sealing</strong></p>
                                    <p className="sub-desc">DAEYOUN E/F fittings have a <strong>wide heating zone for superior sealing</strong>.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="sub-section">
                        <h3>Physical Properties of the Compound</h3>
                        <table className="vertical-table">
                            <colgroup>
                                <col style={{ width: "40%" }}/>
                                <col style={{ width: "10%" }}/>
                                <col style={{ width: "20%" }}/>
                                <col style={{ width: "15%" }}/>
                                <col style={{ width: "15%" }}/>
                            </colgroup>
                            <thead>
                            <tr>
                                <th rowSpan={2}>Property</th>
                                <th rowSpan={2}>Unit</th>
                                <th rowSpan={2}>Test method</th>
                                <th>Gas</th>
                                <th>Water</th>
                            </tr>
                            <tr>
                                <th>Medium density (MDPE)</th>
                                <th>High density (HDPE)</th>
                            </tr>
                            </thead>
                            <tbody>
                            <tr>
                                <td>Density</td>
                                <td>g/㎤</td>
                                <td>ASTM D 1505</td>
                                <td>0.926 - 0.941</td>
                                <td>0.955</td>
                            </tr>
                            <tr>
                                <td>Melt flow index</td>
                                <td>g/10min</td>
                                <td>ASTM D 1238</td>
                                <td>0.18 - 2.0</td>
                                <td>0.08 - 0.12</td>
                            </tr>
                            <tr>
                                <td>Tensile strength at yield</td>
                                <td>㎏/㎠</td>
                                <td>ASTM D 638</td>
                                <td>200</td>
                                <td>230+</td>
                            </tr>
                            <tr>
                                <td>Elongation at break</td>
                                <td>%</td>
                                <td>ASTM D 638</td>
                                <td>650+</td>
                                <td>650+</td>
                            </tr>
                            <tr>
                                <td>Brittleness temperature</td>
                                <td>℃</td>
                                <td>ASTM D 746</td>
                                <td>-80 or below</td>
                                <td>-80 or below</td>
                            </tr>
                            <tr>
                                <td>Melt temperature</td>
                                <td>℃</td>
                                <td>ASTM D 3418</td>
                                <td>126</td>
                                <td>128</td>
                            </tr>
                            <tr>
                                <td>E.S.C.R</td>
                                <td>Hours</td>
                                <td>ASTM D 1693</td>
                                <td>&gt;1,000</td>
                                <td>&gt;1,000</td>
                            </tr>
                            <tr>
                                <td>Carbon black content</td>
                                <td>WT %</td>
                                <td>ASTM D 421</td>
                                <td>-</td>
                                <td>2.00 - 2.50</td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                    <div className="sub-section">
                        <h3>E/F for Gas vs Water</h3>
                        <table className="vertical-table">
                            <colgroup>
                                <col style={{ width: "40%" }}/>
                                <col style={{ width: "20%" }}/>
                                <col style={{ width: "20%" }}/>
                            </colgroup>
                            <thead>
                            <tr>
                                <th>Item</th>
                                <th>Gas</th>
                                <th>Water</th>
                            </tr>
                            </thead>
                            <tbody>
                            <tr>
                                <td>Minimum required strength (MRS)</td>
                                <td>8bar</td>
                                <td>10bar</td>
                            </tr>
                            <tr>
                                <td>Maximum operating pressure (MOP)</td>
                                <td>10bar</td>
                                <td>16bar</td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                    <div className="sub-section">
                        <h3>Before Installation</h3>
                        <div className="caution-box caution-blue">
                            <div className="caution-item">
                                <span className="step-badge">01</span>
                                <div className="item-content">
                                    <p>Always check that the <strong>power supply suits the fusion machine</strong> to avoid defects.</p>
                                    <ul className="sub-list">
                                        <li>Generators must be <strong>5 kW or more</strong> and idle for 10 minutes before use.</li>
                                        <li>Cables must be <strong>20 m or shorter</strong> and <strong>5Ø or thicker</strong>.</li>
                                        <li>Rated power for the machine is <strong>(110V±5V, 220V±10V, 60Hz)</strong>.</li>
                                        <li>Do not share the supply with other high-current equipment during fusion.</li>
                                    </ul>
                                </div>
                            </div>

                            <div className="caution-item">
                                <span className="step-badge">02</span>
                                <p>Avoid fusion <strong>below 0℃ or in rain</strong>. If unavoidable, remove moisture and keep the joint warm.</p>
                            </div>

                            <div className="caution-item">
                                <span className="step-badge">03</span>
                                <p><strong>Do not throw or drop the fittings.</strong> Sockets and pins can break.</p>
                            </div>

                            <div className="caution-item">
                                <span className="step-badge">04</span>
                                <p><strong>Store indoors, away from direct sunlight</strong>, to protect the material.</p>
                            </div>

                            <div className="caution-item">
                                <span className="step-badge">05</span>
                                <p>Check the fusion machine works and has a <strong>gas safety inspection certificate from the last 12 months</strong>.</p>
                            </div>
                        </div>
                        <div className="sub-section">
                            <h3>During Installation</h3>
                            <div className="caution-box">
                                <div className="caution-item">
                                    <span className="step-badge">01</span>
                                    <p>Always <strong>scrape the fusion surface 0.2 mm or deeper</strong>.</p>
                                </div>
                                <div className="caution-item">
                                    <span className="step-badge">02</span>
                                    <p>Keep the fusion surfaces free of <strong>soil and debris</strong>.</p>
                                </div>
                                <div className="caution-item">
                                    <span className="step-badge">03</span>
                                    <p>Insert the pipe <strong>in a straight line</strong> and push it <strong>fully to the stopper</strong>.</p>
                                </div>
                                <div className="caution-item">
                                    <span className="step-badge">04</span>
                                    <p>Connect the terminals firmly and always check the <strong>fusion and cooling times</strong>.</p>
                                </div>
                                <div className="caution-item">
                                    <span className="step-badge">05</span>
                                    <p>After fusion, check that the <strong>indicator pin pops up (1 mm or more)</strong>.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </DefaultPageShell>
        </>
);
}