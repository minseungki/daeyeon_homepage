// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/about/organization/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import PageShell from "@/components/DefaultPageShell";
import { stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/about/organization", {
    title: "Organization",
    description: "The organization of DAEYOUN and the role of each department.",
});

export default function AboutOrganizationPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("about.css")}/>

            <PageShell subVisual={{
                title: "Organization",
                message: "A systematic organization built on expertise to create the best value.",
                pageClass: "about"
            }}>
                <div className="org-chart-container">

                    <div className="org-level level-ceo">
                        <div className="node ceo">CEO</div>
                    </div>

                    <div className="org-mid-wrap">
                        <div className="planning-branch">
                            <div className="node planning">Management Planning</div>
                        </div>
                    </div>

                    <div className="org-structure-layout">
                        <div className="org-main-grid">
                            <div className="hq-column">
                                <div className="node hq">Management Support Division</div>
                                <ul className="team-list">
                                    <li>Management Support</li>
                                    <li>Purchasing / Materials</li>
                                </ul>
                            </div>

                            <div className="hq-column">
                                <div className="node hq">Sales Division</div>
                                <ul className="team-list">
                                    <li>Overseas Sales</li>
                                    <li>Domestic Sales</li>
                                    <li>Water Sales</li>
                                </ul>
                            </div>

                            <div className="hq-column">
                                <div className="node hq">Production Division</div>
                                <ul className="team-list grid-teams">
                                    <li>Production Control</li>
                                    <li>Injection</li>
                                    <li>Mold</li>
                                    <li>Valve</li>
                                    <li>CNC</li>
                                    <li>Design</li>
                                    <li>Process Innovation</li>
                                    <li>Production Engineering</li>
                                </ul>
                            </div>

                            <div className="hq-column">
                                <div className="node hq">Quality Division</div>
                                <ul className="team-list">
                                    <li>Quality Control</li>
                                    <li>R&amp;D</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                </div>
            </PageShell>
        </>
    );
}