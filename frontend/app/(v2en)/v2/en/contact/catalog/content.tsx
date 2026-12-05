// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/contact/catalog/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import PageShell from "@/components/DefaultPageShell";
import { asset, stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/contact/catalog", {
    title: "Catalogs & Approvals",
    description: "Download DAEYOUN product catalogs (Korean, English) and approval sheets in PDF.",
});

export default function ContactCatalogPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("catalog.css")}/>

            <PageShell subVisual={{
                title: "Catalogs & Approvals",
                message: "DAEYOUN catalogs and approval sheets in PDF.",
                pageClass: "contact"
            }}>
                <div className="catalog-grid">
                    <div className="catalog-card">
                        <div className="catalog-thumb">
                            <img loading="lazy" decoding="async" src={asset("img/contact/cardalog_img_01.jpg")} alt="DAEYOUN Korean catalog" />
                        </div>
                        <div className="catalog-info">
                            <div className="info-top">
                                <h4>DAEYOUN Product Catalog</h4>
                                <span className="lang">Korean (KOR)</span>
                            </div>
                            <a href="http://www.daeyoun.kr/en/download/daeyoun_catalogue.pdf" target="_blank" download className="pdf-link">
                                <span>PDF</span>
                                <i className="icon-arrow-up-right">↗</i>
                            </a>
                        </div>
                    </div>

                    <div className="catalog-card">
                        <div className="catalog-thumb">
                            <img loading="lazy" decoding="async" src={asset("img/contact/cardalog_img_02.jpg")} alt="DAEYOUN English catalog" />
                        </div>
                        <div className="catalog-info">
                            <div className="info-top">
                                <h4>DAEYOUN Product Catalog</h4>
                                <span className="lang">English (ENG)</span>
                            </div>
                            <a href="http://www.daeyoun.kr/en/download/daeyoun_catalogue.pdf" target="_blank"  download className="pdf-link">
                                <span>PDF</span>
                                <i className="icon-arrow-up-right">↗</i>
                            </a>
                        </div>
                    </div>

                    <div className="catalog-card">
                        <div className="catalog-thumb">
                            <img loading="lazy" decoding="async" src={asset("img/contact/cardalog_img_03.jpg")} alt="DAEYOUN approval sheet" />
                        </div>
                        <div className="catalog-info">
                            <div className="info-top">
                                <h4>DAEYOUN Approval Sheet</h4>
                                <span className="lang">Korean (KOR)</span>
                            </div>
                            <a href="http://www.daeyoun.kr/download/daeyoun_approvalsheet_2021.pdf" target="_blank" download className="pdf-link">
                                <span>PDF</span>
                                <i className="icon-arrow-up-right">↗</i>
                            </a>
                        </div>
                    </div>
                </div>
            </PageShell>
        </>
    );
}