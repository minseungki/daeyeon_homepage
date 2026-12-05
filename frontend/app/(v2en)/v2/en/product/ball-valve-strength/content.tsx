// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/product/ball-valve-strength/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import DefaultPageShell from "@/components/DefaultPageShell";
import { asset, stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/product/ball-valve-strength", {
    title: "Ball Valve Features",
    description: "Structure, materials, gearbox and key features of DAEYOUN PE ball valves for gas and water.",
});

export default function ProductBallValveStrengthPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("product.css")}/>

            <DefaultPageShell subVisual={{
                title: "Ball Valve Features",
                message: "We put our promise to customers first and strive to make only the best products.",
                pageClass: "product"
            }}>
                <section className="info-section">
                    <h2 className="section-title">PE Ball Valves for Gas and Water: Features and Installation Notes</h2>
                    <div className="table-wrap"><table className="horizontal-table">
                        <colgroup>
                            <col style={{ width: "15%" }}/>
                            <col style={{ width: "10%" }}/>
                            <col style={{ width: "auto" }}/>
                        </colgroup>
                        <tr>
                            <th>Features</th>
                            <td><img loading="lazy" decoding="async" src={asset("img/product/pe_img_01.jpg")} alt="PE ball valve features"/></td>
                            <td colSpan={2}>
                                <ul className="check-list">
                                    <li>KS certified (KS M ISO 10933: thermoplastic manual ball valves)</li>
                                    <li>Buried installation saves space and fits very small manholes</li>
                                    <li>No transition fitting needed on PE lines, simple 1/4 turn open / close</li>
                                    <li>No electrolytic corrosion or rust, long service life</li>
                                    <li>Body and ends joined by electrofusion for excellent sealing</li>
                                    <li>Purge valves are also polyethylene, corrosion free</li>
                                    <li>Ends meet KS M 3514 (electrofusion socket or butt fusion)</li>
                                    <li>Options: NO-PURGE, 1-PURGE, 2-PURGE</li>
                                    <li>Large sizes (225~400 mm) have a gearbox for low torque and easy operation</li>
                                </ul>
                            </td>
                        </tr>
                        <tr>
                            <th>Operation</th>
                            <td colSpan={2}>Use the <strong>main adapter (left)</strong> to open and close the valve, and the <strong>emergency adapter</strong> in an emergency.</td>
                        </tr>
                        <tr>
                            <th>Installation</th>
                            <td colSpan={2}>
                                <ol className="num-list">
                                    <li>Keep the protective caps on until fusion</li>
                                    <li>Keep the ball fully open during transport and installation</li>
                                    <li>Bed the valve in clean sand</li>
                                    <li>Avoid impacts during transport and unloading</li>
                                    <li>Drawings may change to suit site conditions</li>
                                </ol>
                            </td>
                        </tr>
                    </table></div>
                </section>

                <section className="info-section">
                    <h2 className="section-title">PE Ball Valve Structure and Materials</h2>
                    <div className="sub-section">
                        <h3>Ball Valve Part Materials</h3>
                        <div className="img-container">
                            <img loading="lazy" decoding="async" src={asset("img/product/pe_img_02.jpg")} alt="Overall structure of parts" className="img-full"/>

                            <div className="img-center-wrapper">
                                <img loading="lazy" decoding="async" src={asset("img/product/pe_img_03.jpg")} alt="Part material details" className="img-center"/>
                            </div>
                        </div>
                    </div>

                    <div className="sub-section">
                        <h3>PE Ball Valve Structure</h3>
                        <table className="vertical-table">
                            <thead>
                            <tr>
                                <th>NO</th>
                                <th>Part</th>
                                <th>Material</th>
                            </tr>
                            </thead>
                            <tbody>
                            <tr>
                                <td>1</td>
                                <td>Body</td>
                                <td>Polyethylene (PE)</td>
                            </tr>
                            <tr>
                                <td>2</td>
                                <td>End</td>
                                <td>Polyethylene (PE)</td>
                            </tr>
                            <tr>
                                <td>3</td>
                                <td>Ball</td>
                                <td>Polypropylene (PP)</td>
                            </tr>
                            <tr>
                                <td>4</td>
                                <td>Ball seat</td>
                                <td>Nitrile butadiene rubber (NBR)</td>
                            </tr>
                            <tr>
                                <td>5</td>
                                <td>Retainer</td>
                                <td>Polypropylene (PP)</td>
                            </tr>
                            <tr>
                                <td>6</td>
                                <td>Stem</td>
                                <td>Acetal</td>
                            </tr>
                            <tr>
                                <td>7</td>
                                <td>Adapter</td>
                                <td>Polypropylene (PP)</td>
                            </tr>
                            <tr>
                                <td>8</td>
                                <td>Stem O-ring</td>
                                <td>Nitrile butadiene rubber (NBR)</td>
                            </tr>
                            <tr>
                                <td>9</td>
                                <td>Adapter O-ring</td>
                                <td>Nitrile butadiene rubber (NBR)</td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="info-section">
                    <h2 className="section-title">PE Ball Valve Specifications</h2>
                    <div className="table-wrap"><table className="vertical-table">
                        <thead>
                        <tr>
                            <th>Item</th>
                            <th colSpan={2}>Specification</th>
                        </tr>
                        </thead>
                        <tbody>
                        <tr>
                            <td>Application</td>
                            <td>Gas</td>
                            <td>Water</td>
                        </tr>
                        <tr>
                            <td rowSpan={2}>Material</td>
                            <td>PE80 (MDPE)</td>
                            <td rowSpan={2}>PE100 (HDPE)</td>
                        </tr>
                        <tr>
                            <td>PE100 (HDPE)</td>
                        </tr>
                        <tr>
                            <td>Working pressure</td>
                            <td>PE80 : 4bar / PE100 : 10bar</td>
                            <td>16bar</td>
                        </tr>
                        <tr>
                            <td>SDR</td>
                            <td colSpan={2}>SDR : 11, SDR : 17 (customer option)</td>
                        </tr>
                        <tr>
                            <td>Working temperature</td>
                            <td colSpan={2}>-29℃ ~ 60℃</td>
                        </tr>
                        <tr>
                            <td>End connection</td>
                            <td colSpan={2}>Butt fusion or electrofusion socket</td>
                        </tr>
                        <tr>
                            <td>Bore type</td>
                            <td colSpan={2}>FULL BORE TYPE</td>
                        </tr>
                        <tr>
                            <td>STEM TYPE</td>
                            <td colSpan={2}>SHORT STEM TYPE or LONG STEM TYPE</td>
                        </tr>
                        <tr>
                            <td>PURGE TYPE</td>
                            <td colSpan={2}>Standard Type, NO Purge Type, 1 Purge Type, 2 Purge Type (customer option)</td>
                        </tr>
                        <tr>
                            <td>Body to end joint</td>
                            <td colSpan={2}>Electrofusion socket / butt fusion</td>
                        </tr>
                        <tr>
                            <td>Operation</td>
                            <td colSpan={2}>OPEN : 1/4 Turn Left, CLOSE : 1/4 Turn Right</td>
                        </tr>
                        </tbody>
                    </table></div>

                </section>

                <section className="info-section">
                    <h2 className="section-title">Special Ball Valve</h2>
                    <img loading="lazy" decoding="async" src={asset("img/product/pe_img_04.jpg")} alt="Special Ball Valve"/>
                    <div className="special-section">
                        <p className="special-desc">“Special builds such as custom height, bypass and flange purge types are available on request.”</p>
                    </div>
                </section>

                <section className="info-section">
                    <h2 className="section-title">Gearbox Layout and Specifications</h2>
                    <img loading="lazy" decoding="async" src={asset("img/product/pe_img_05.jpg")} alt="Gearbox layout" className="box-img"/>
                    <div className="sub-section">
                        <h3>Structure</h3>
                        <table className="vertical-table">
                            <caption>* Insert gears are metal</caption>
                            <thead>
                            <tr>
                                <th>NO</th>
                                <th>Part</th>
                                <th>Material</th>
                            </tr>
                            </thead>
                            <tbody>
                            <tr>
                                <td>1</td>
                                <td>Gearbox top</td>
                                <td>PE</td>
                            </tr>
                            <tr>
                                <td>2</td>
                                <td>Gearbox bottom</td>
                                <td>PE</td>
                            </tr>
                            <tr>
                                <td>3</td>
                                <td>Drive gear</td>
                                <td>PP+GL</td>
                            </tr>
                            <tr>
                                <td>4</td>
                                <td>Center gear</td>
                                <td>PP+GL</td>
                            </tr>
                            <tr>
                                <td>5</td>
                                <td>Sub stem gear</td>
                                <td>PP+GL</td>
                            </tr>
                            <tr>
                                <td>6</td>
                                <td>O-ring</td>
                                <td>NBR</td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                </section>
            </DefaultPageShell>
        </>
    );
}