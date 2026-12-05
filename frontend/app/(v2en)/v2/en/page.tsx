import type { Metadata } from "next";
import Link from "next/link";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import KakaoMap from "@/components/KakaoMap";
import HomeHero from "@/components/v2/sections/HomeHero";
import HomeHeroWide from "@/components/v2/sections/HomeHeroWide";
import HomeStats from "@/components/v2/sections/HomeStats";
import HomeProductGrid from "@/components/v2/sections/HomeProductGrid";
import MapSkeleton from "@/components/v2/sections/MapSkeleton";
import Reveal from "@/components/v2/Reveal";
import { SITE } from "@/config/site";
import { asset, stylesheet } from "@/lib/asset";

export const metadata: Metadata = {
    title: { absolute: "DAEYOUN | PE Ball Valves & EF / HF Fittings" },
    description: "DAEYOUN Co., Ltd. manufactures PE ball valves and EF / HF fittings for gas and water pipelines.",
};

// 영문 홈: 국문 홈(/v2/ko)과 같은 구성에 문구만 영문으로 바꿨다 (초벌 번역)
export default function V2EnHome() {
    const slides = [1, 2, 3, 4, 5].map((n) => ({ src: asset(`img/home/banner/visual_banner_0${n}.jpg`) }));

    return (
        <>
            <link rel="stylesheet" href={stylesheet("main.css")}/>
            {/* 벤치마킹 시안(OCI): 켜면 아래 슬라이드 대신 통 이미지 + 바로가기 패널 (v2-sections.css) */}
            <HomeHeroWide lang="en" />
            <HomeHero
                slides={slides}
                title="Connecting the World"
                description="DAEYOUN connects the world through safety, innovation and trust."
                lang="en"
            />
            {/* 벤치마킹 시안 3: 켜면 아래 기존 제품 카드 대신 원형 사진 격자를 보여 준다 (v2-sections.css) */}
            <HomeProductGrid lang="en" />
            <section className="products v2-products v2-heads">
                <div className="container">
                    <p className="section-title">OUR SOLUTIONS</p>
                    <h2 className="section-heading">Our Core Products</h2>
                    <p className="section-desc">Built on years of technology and experience, we supply safe and reliable products.</p>
                    <Link className="v2-more" href="/v2/en/product/ball-valve-strength">View more<i aria-hidden="true">→</i></Link>
                    <div className="product-grid">
                        <Link href="/v2/en/product/ball-valve-strength" className="product-item">
                            <div className="product-img-box"><img loading="lazy" decoding="async" src={asset("img/home/solution/content_02_list_01.jpg")} alt="PE ball valve"/></div>
                            <div className="product-info"><h3>PE Ball Valves</h3><p>Valves with outstanding sealing and durability</p></div>
                        </Link>
                        <Link href="/v2/en/product/ef-coupling-strength" className="product-item">
                            <div className="product-img-box"><img loading="lazy" decoding="async" src={asset("img/home/solution/content_02_list_02.jpg")} alt="EF fitting"/></div>
                            <div className="product-info"><h3>EF Fittings</h3><p>Fittings for precise installation and safe joints</p></div>
                        </Link>
                        <Link href="/v2/en/product/hf-normal-coupling-dimension" className="product-item">
                            <div className="product-img-box"><img loading="lazy" decoding="async" src={asset("img/home/solution/content_02_list_03.jpg")} alt="HF fitting"/></div>
                            <div className="product-info"><h3>HF Fittings</h3><p>Heat fusion fittings for strong joints in many sizes</p></div>
                        </Link>
                    </div>
                    <div className="btn-wrap"><Link href="/v2/en/product/ball-valve-strength" className="btn-detail">Learn More</Link></div>
                </div>
            </section>
            <HomeStats lang="en" />
            <section className="about-video v2-heads">
                <div className="container">
                    <p className="section-title">ABOUT DAEYOUN</p>
                    <h2 className="section-heading">Company Video</h2>
                    <p className="section-desc">
                        We put our promise to customers first and strive to make only the best products.
                    </p>
                    <Link className="v2-more" href="/v2/en/about/index">View more<i aria-hidden="true">→</i></Link>
                    <div className="video-wrapper">
                        <YouTubeEmbed videoId="bd9yLroxno8" title="DAEYOUN company video"/>
                    </div>
                </div>
            </section>
            <section className="contact-us v2-heads">
                <div className="container">
                    <p className="section-title">CONTACT US</p>
                    <h2 className="section-heading">Location</h2>
                    <Link className="v2-more" href="/v2/en/about/location">View more<i aria-hidden="true">→</i></Link>
                    <div className="contact-content">
                        <div className="contact-info-box">
                            <div className="info-item">
                                <span className="label">Head Office</span>
                                <p className="value">23, Dosong-ro, Dogo-myeon, Asan-si, Chungcheongnam-do, Korea</p>
                            </div>
                            <div className="info-group">
                                <div className="info-item">
                                    <span className="label">Tel</span>
                                    <p className="value">{SITE.company.tel}</p>
                                </div>
                                <div className="info-item">
                                    <span className="label">Fax</span>
                                    <p className="value">{SITE.company.fax}</p>
                                </div>
                            </div>
                        </div>
                        <KakaoMap />
                    </div>
                </div>
            </section>
            <MapSkeleton />
            <Reveal selector=".v2-products .product-item" />
        </>
    );
}
