// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/about/ceo/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import PageShell from "@/components/DefaultPageShell";
import { asset, stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/about/ceo", {
    title: "CEO Message",
    description: "A message from the CEO of DAEYOUN, a pipe fitting specialist growing together with its customers.",
});

export default function AboutCeoPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("about.css")}/>

            <PageShell subVisual={{
                title: "CEO Message",
                message: "DAEYOUN, growing together with our customers.",
                pageClass: "about"
            }}>
                <section className="ceo-intro-flex">
                    <div className="ceo-image">
                        <img loading="lazy" decoding="async"
                            src={asset("img/about/greeting_img_01.jpg")}
                            alt={`CEO Kim Young-sik`}
                        />
                    </div>

                    <div className="ceo-text-content">
                        <div className="message-top">
                            <span className="sub-title">GREETINGS</span>
                            <h3>
                                Built on technology and quality,
                                <br/>
                                we deliver <span>world-class products</span>.
                            </h3>
                        </div>

                        <div className="message-body">
                            <p className="highlight">
                                Since our founding in 1984, we have grown with the belief that technology and quality
                                can create world-class products.
                            </p>
                            <p>
                                We run our own R&amp;D center and design and build our products and molds,
                                supplying polyethylene (PE) EF (electrofusion) / HF (heat fusion) fittings and
                                ball valves for gas and water pipelines.
                            </p>
                            <p>
                                Made under strict quality control, our products are supplied across Korea and to
                                more than 30 countries.
                            </p>
                            <p>
                                We sincerely thank our customers for their continued interest and support,
                                and ask for your ongoing encouragement. DAEYOUN promises to always stand
                                by our customers.
                            </p>
                            <p className="closing">Thank you.</p>
                        </div>

                        <div className="ceo-signature">
                            <div className="company-name">DAEYOUN Co., Ltd.</div>
                            <div className="ceo-name">
                                CEO <span>Kim Young-sik</span>
                            </div>
                        </div>
                    </div>
                </section>
            </PageShell>
        </>
    );
}