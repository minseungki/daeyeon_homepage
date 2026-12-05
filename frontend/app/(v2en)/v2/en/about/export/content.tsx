// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/about/export/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import PageShell from "@/components/DefaultPageShell";
import { asset, stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/about/export", {
    title: "Export Partners",
    description: "DAEYOUN exports PE ball valves and fittings to China, the USA, Australia, Japan, India and more.",
});

export default function AboutExportPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("about.css")}/>

            <PageShell subVisual={{
                title: "Export Partners",
                message: "Showcasing DAEYOUN technology in more than 30 countries.",
                pageClass: "about"
            }}>
                <section className="export-overview">
                    <div className="export-summary">
                        <span className="sub-title">GLOBAL PRESENCE</span>
                        <h3>Korea (gas, water), China, USA, Australia, Japan, India <br/>and exports to <span>22 countries</span></h3>
                    </div>
                    <div className="world-map">
                        <img loading="lazy" decoding="async" src={asset("img/about/export_img.gif")} alt="World map"/>
                    </div>
                </section>

                <section className="export-list-section">
                    <div className="export-country-grid">

                        <div className="country-item">
                            <div className="country-flag">
                                <img loading="lazy" decoding="async" src={asset("img/about/export_list_img_01.gif")} alt="Flag of Korea"/>
                            </div>
                            <h4>Korea</h4>
                            <ul className="company-list">
                                <li><strong>Gas</strong>
                                    <p>Samchully City Gas, Seoul City Gas, Incheon City Gas, SK E&S (Korea Energy, Gangwon City Gas, Chungbuk Energy Service, Yeongnam Energy, Jeonbuk Energy Service, Jeonnam City Gas, Busan City Gas), Mirae N Seohae Energy, Chambit City Gas, YESCO, Daewha City Gas, Daesung Energy, Haeyang Energy and more</p>
                                </li>
                                <li><strong>Water</strong>
                                    <p>K-water, Korea Environment Corporation, Korea Rural Community Corporation, local governments nationwide and more</p>
                                </li>
                            </ul>
                        </div>

                        <div className="country-item">
                            <div className="country-flag">
                                <img loading="lazy" decoding="async" src={asset("img/about/export_list_img_02.gif")} alt="Flag of China"/>
                            </div>
                            <h4>China</h4>
                            <ul className="company-list">
                                <li>Xinao Gas</li>
                                <li>Huarun Gas</li>
                                <li>Kunlun Gas</li>
                                <li>China Gas</li>
                                <li>Hongkong Gas</li>
                                <li>Zhejiang Gas</li>
                                <li>Beijing Gas</li>
                                <li>Shenzhen Gas</li>
                                <li>Fujian Gas</li>
                            </ul>
                        </div>

                        <div className="country-item">
                            <div className="country-flag">
                                <img loading="lazy" decoding="async" src={asset("img/about/export_list_img_03.gif")} alt="Flag of the USA"/>
                            </div>
                            <h4>USA</h4>
                            <ul className="company-list">
                                <li>SOUTHERN CALIFORNIA GAS COMPANY</li>
                                <li>PACIFIC GAS</li>
                                <li>ATMOS ENERGY CORPORATION</li>
                                <li>SOUTHWEST GAS CORPORATION</li>
                                <li>CENTERPOINT ENERGY ENTEX</li>
                                <li>NICOR GAS</li>
                                <li>CONSUMERS ENERGY COMPANY</li>
                                <li>PUBLIC SERVICE ELECTRIC & GAS CO</li>
                                <li>PUB SERVICE CO OF COLORADO</li>
                                <li>SPIRE MISSOURI INC</li>
                            </ul>
                        </div>

                        <div className="country-item">
                            <div className="country-flag">
                                <img loading="lazy" decoding="async" src={asset("img/about/export_list_img_04.gif")} alt="Flag of Australia"/>
                            </div>
                            <h4>Australia</h4>
                            <ul className="company-list">
                                <li>QGC</li>
                                <li>Santos Limited</li>
                                <li>Arrow Energy</li>
                                <li>AGL Energy</li>
                            </ul>
                        </div>

                        <div className="country-item">
                            <div className="country-flag">
                                <img loading="lazy" decoding="async" src={asset("img/about/export_list_img_05.gif")} alt="Flag of Japan"/>
                            </div>
                            <h4>Japan</h4>
                            <ul className="company-list">
                                <li>Tokyo Gas</li>
                                <li>Osaka Gas</li>
                                <li>Shizuoka Gas (TYO: 9543)</li>
                                <li>Hokkaido Gas (TYO: 9534)</li>
                                <li>Shizuoka Gas (TYO: 9543)</li>
                            </ul>
                        </div>

                        <div className="country-item">
                            <div className="country-flag">
                                <img loading="lazy" decoding="async" src={asset("img/about/export_list_img_06.gif")} alt="Flag of India"/>
                            </div>
                            <h4>India</h4>
                            <ul className="company-list">
                                <li>Mahanagar Gas Ltd, Mumbai</li>
                                <li>Indraprastha Gas Ltd, Delhi</li>
                                <li>Gujarat Gas Ltd, Gujarat</li>
                                <li>Maharshtra Natural Gas Ltd, Pune</li>
                                <li>Adani Gas Ltd, Ahmedabad</li>
                            </ul>
                        </div>

                    </div>
                </section>
            </PageShell>
        </>
    );
}