import { SITE } from "@/config/site";
import Link from "next/link";
import { asset } from "@/lib/asset";
import type { Lang } from "./i18n";

// 영문 회사 정보 (초벌 번역)
const EN = {
    name: "DAEYOUN Co., Ltd.",
    ceo: "Kim Young-sik",
    address: "23, Dosong-ro, Dogo-myeon, Asan-si, Chungcheongnam-do, Korea",
};

export default function V2Footer({ lang = "ko" }: { lang?: Lang }) {
    const en = lang === "en";
    return (
        <footer className="v2-footer">
            <div className="container v2-footer-inner">
                <img loading="lazy" decoding="async" className="v2-footer-logo" src={asset("img/home/footer_logo.gif")} alt="DAEYOUN Co.,Ltd."/>
                <div className="v2-footer-info">
                    {en ? (
                        <>
                            <p>Company : {EN.name} · CEO : {EN.ceo}</p>
                            <p>Address : {EN.address}</p>
                        </>
                    ) : (
                        <>
                            <p>상호 : {SITE.company.name} · 대표이사 : {SITE.company.ceo}</p>
                            <p>주소 : {SITE.company.address}</p>
                        </>
                    )}
                    <p>TEL : {SITE.company.tel} · FAX : {SITE.company.fax} · E-Mail : <a href={"mailto:" + SITE.company.email}>{SITE.company.email}</a></p>
                </div>
                <Link className="v2-footer-privacy" href={`/v2/${lang}/privacy`}>{en ? "Privacy Policy" : "개인정보처리방침"}</Link>
                <p className="v2-footer-copy">Copyright © DAEYOUN Co.,Ltd. All rights reserved.</p>
            </div>
        </footer>
    );
}
