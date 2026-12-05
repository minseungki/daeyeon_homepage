// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/about/history/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import PageShell from "@/components/DefaultPageShell";
import { stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/about/history", {
    title: "History",
    description: "Key milestones of DAEYOUN from its founding to today.",
});

export default function AboutHistoryPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("about.css")}/>

            <PageShell subVisual={{
                title: "History",
                message: "Writing the history of the piping industry through constant challenge and innovation.",
                pageClass: "about"
            }}>
                <div className="history-container">

                    <div className="history-group">
                        <div className="history-year-range">2011 ~ Present</div>
                        <ul className="history-list">
                            <li>
                                <span className="date">2019</span>
                                <p>Established Asan Plant 2</p>
                            </li>
                            <li>
                                <span className="date">2018</span>
                                <p>Relocated to the Asan plant</p>
                            </li>
                            <li>
                                <span className="date">2014</span>
                                <p>Received the $10 Million Export Tower Award</p>
                            </li>
                            <li>
                                <span className="date">2011</span>
                                <p>Certified for gas EF fittings in Argentina</p>
                            </li>
                        </ul>
                    </div>

                    <div className="history-group">
                        <div className="history-year-range">2006 ~ 2010</div>
                        <ul className="history-list">
                            <li>
                                <span className="date">2010</span>
                                <p>TUV certification for EF fittings / ISO 14001:2004 &amp; KS I 14001:2009</p>
                            </li>
                            <li>
                                <span className="date">2009</span>
                                <p>Received the $5 Million Export Tower Award</p>
                            </li>
                            <li>
                                <span className="date">2007</span>
                                <p>Certified KS M ISO 8085-3 PE electrofusion fittings</p>
                                <p>Certified KS M ISO 8085-2 PE spigot fittings</p>
                                <p>Certified KS M ISO 3515 PE reducing fittings</p>
                                <p>Certified PE gas valves (KS M ISO 10933) and manual valves (KS M 3529)</p>
                            </li>
                        </ul>
                    </div>

                    <div className="history-group">
                        <div className="history-year-range">1990 ~ 1999</div>
                        <ul className="history-list">
                            <li>
                                <span className="date">1999</span>
                                <p>EM mark for EF fittings / ISO 9002 certification</p>
                                <p>Registered EF fittings and ball valves as new products in China</p>
                            </li>
                            <li>
                                <span className="date">1998</span>
                                <p>PE ball valve passed the Korea Gas Safety Corporation test</p>
                            </li>
                            <li>
                                <span className="date">1997</span>
                                <p>Certified KPS M2015 water EF fittings</p>
                            </li>
                            <li>
                                <span className="date">1996</span>
                                <p>KS certification (gas KS M 3515 / water KS M 3411)</p>
                            </li>
                            <li>
                                <span className="date">1994</span>
                                <p>Developed and began producing Korea&apos;s first electrofusion fitting</p>
                            </li>
                            <li>
                                <span className="date">1992</span>
                                <p>Started injection molding and built Plant 2</p>
                            </li>
                        </ul>
                    </div>

                    <div className="history-group">
                        <div className="history-year-range">1984</div>
                        <ul className="history-list">
                            <li>
                                <span className="date">1984</span>
                                <p>Founded as a mold company</p>
                            </li>
                        </ul>
                    </div>

                </div>
            </PageShell>
        </>
    );
}