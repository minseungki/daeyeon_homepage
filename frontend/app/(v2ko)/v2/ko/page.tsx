import Link from "next/link";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import KakaoMap from "@/components/KakaoMap";
import HomeHero from "@/components/v2/sections/HomeHero";
import HomeStats from "@/components/v2/sections/HomeStats";
import MapSkeleton from "@/components/v2/sections/MapSkeleton";
import Reveal from "@/components/v2/Reveal";
import { SITE } from "@/config/site";
import { asset, stylesheet } from "@/lib/asset";

export default function V2KoHome() {
    const slides = [1, 2, 3, 4, 5].map((n) => ({ src: asset(`img/home/banner/visual_banner_0${n}.jpg`) }));

    return (
        <>
            <link rel="stylesheet" href={stylesheet("main.css")}/>
            <HomeHero
                slides={slides}
                title="Connecting the World"
                description="대연은 안전과 혁신, 신뢰를 통해 세상을 이어줍니다."
            />
            <section className="products v2-products">
                <div className="container">
                    <p className="section-title">OUR SOLUTIONS</p>
                    <h2 className="section-heading">대연의 핵심 제품</h2>
                    <p className="section-desc">축적된 기술과 풍부한 경험을 바탕으로 안전하고 완벽한 제품을 생산 공급하기 위하여 노력하겠습니다.</p>
                    <div className="product-grid">
                        <Link href="/v2/ko/product/ball-valve-strength" className="product-item">
                            <div className="product-img-box"><img loading="lazy" decoding="async" src={asset("img/home/solution/content_02_list_01.jpg")} alt="PE 볼밸브"/></div>
                            <div className="product-info"><h3>PE 볼밸브</h3><p>최고의 기밀성과 내구성을 자랑하는 밸브 솔루션</p></div>
                        </Link>
                        <Link href="/v2/ko/product/ef-coupling-strength" className="product-item">
                            <div className="product-img-box"><img loading="lazy" decoding="async" src={asset("img/home/solution/content_02_list_02.jpg")} alt="EF 이음관"/></div>
                            <div className="product-info"><h3>EF 이음관</h3><p>정밀한 시공과 안전한 연결을 보장하는 이음 부속</p></div>
                        </Link>
                        <Link href="/v2/ko/product/hf-normal-coupling-dimension" className="product-item">
                            <div className="product-img-box"><img loading="lazy" decoding="async" src={asset("img/home/solution/content_02_list_03.jpg")} alt="HF 이음관"/></div>
                            <div className="product-info"><h3>HF 이음관</h3><p>열융착 방식으로 견고하게 접합되는 다양한 규격의 이음 부속</p></div>
                        </Link>
                    </div>
                    <div className="btn-wrap"><Link href="/v2/ko/product/ball-valve-strength" className="btn-detail">더 알아보기</Link></div>
                </div>
            </section>
            <HomeStats />
            <section className="about-video">
                <div className="container">
                    <p className="section-title">ABOUT DAEYOUN</p>
                    <h2 className="section-heading">대연 홍보 영상</h2>
                    <p className="section-desc">
                        고객과의 약속을 최우선으로 생각하며, 최고의 제품만을 고집하는 기업이 되도록 노력하겠습니다.
                    </p>
                    <div className="video-wrapper">
                        <YouTubeEmbed videoId="bd9yLroxno8" title="DAEYOUN 홍보 영상"/>
                    </div>
                </div>
            </section>
            <section className="contact-us">
                <div className="container">
                    <p className="section-title">CONTACT US</p>
                    <h2 className="section-heading">찾아오시는 길</h2>
                    <div className="contact-content">
                        <div className="contact-info-box">
                            <div className="info-item">
                                <span className="label">본사</span>
                                <p className="value">{SITE.company.address}</p>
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
