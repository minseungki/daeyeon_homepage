// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/about/location/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import PageShell from "@/components/DefaultPageShell";
import KakaoMap from "@/components/KakaoMap";
import { SITE } from "@/config/site";
import { stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/about/location", {
    title: "Location",
    description: "How to find DAEYOUN. 23, Dosong-ro, Dogo-myeon, Asan-si, Korea. TEL +82-41-546-9966.",
});

export default function AboutLocationPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("about.css")}/>

            <PageShell subVisual={{
                title: "Location",
                message: "Contact us anytime with any questions.",
                pageClass: "about"
            }}>
                <section>
                    <KakaoMap />
                    <div className="info-grid">
                        <div className="info-card">
                            <div className="card-icon">📍</div>
                            <h4>Address</h4>
                            <p>23, Dosong-ro, Dogo-myeon, Asan-si, Chungcheongnam-do, Korea</p>
                        </div>
                        <div className="info-card">
                            <div className="card-icon">📞</div>
                            <h4>Contact</h4>
                            <p><span>TEL</span> {SITE.company.tel}</p>
                            <p><span>FAX</span> {SITE.company.fax}</p>
                        </div>
                        <div className="info-card">
                            <div className="card-icon">📧</div>
                            <h4>E-mail / Web</h4>
                            <p>daeyoun@daeyoun.kr</p>
                            <p className="web-url">{SITE.company.email}</p>
                        </div>
                    </div>
                </section>

                <section className="transport">
                    <div className="trans-item">
                        <div className="label">By car</div>
                        <p>Located in the Asan Techno Valley industrial complex. Search for &apos;DAEYOUN&apos;.</p>
                    </div>
                </section>
            </PageShell>
        </>
    );
}