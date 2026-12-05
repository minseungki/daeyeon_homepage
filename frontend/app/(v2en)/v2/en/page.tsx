import type { Metadata } from "next";
import Link from "next/link";
import LangSwitch from "@/components/v2/LangSwitch";
import V2Logo from "@/components/v2/V2Logo";
import { SITE } from "@/config/site";
import { DEFAULT_STATE } from "@/components/v2/design";

export const metadata: Metadata = {
    title: "DAEYOUN | Coming soon",
    description: "The English site of DAEYOUN Co., Ltd., a manufacturer of PE ball valves and EF/HF fittings, is being prepared.",
};

export default function V2EnPage() {
    return (
        <div className="v2-en">
            <header className="v2-en-head">
                <Link href="/v2/en" aria-label="DAEYOUN home"><V2Logo id={DEFAULT_STATE.logo} tone="light" /></Link>
                <LangSwitch current="en" />
            </header>
            <main className="v2-en-main">
                <p className="v2-en-kicker">Coming soon</p>
                <h1>Our English site is being prepared.</h1>
                <p className="v2-en-desc">
                    We are building the English pages for PE ball valves and EF / HF fittings. Until then, please contact us directly.
                </p>
                <Link className="v2-en-back" href="/v2/ko">Go to the Korean site (국내 페이지로 이동)</Link>
                <dl className="v2-en-contact">
                    <div><dt>Company</dt><dd>DAEYOUN Co., Ltd.</dd></div>
                    <div><dt>Tel</dt><dd>{SITE.company.tel}</dd></div>
                    <div><dt>E-mail</dt><dd><a href={`mailto:${SITE.company.email}`}>{SITE.company.email}</a></dd></div>
                </dl>
            </main>
        </div>
    );
}
