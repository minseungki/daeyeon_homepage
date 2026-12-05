import { SITE } from "@/config/site";
import { asset } from "@/lib/asset";

export default function V2Footer() {
    return (
        <footer className="v2-footer">
            <div className="container v2-footer-inner">
                <img loading="lazy" decoding="async" className="v2-footer-logo" src={asset("img/home/footer_logo.gif")} alt="DAEYOUN Co.,Ltd."/>
                <div className="v2-footer-info">
                    <p>상호 : {SITE.company.name} · 대표이사 : {SITE.company.ceo}</p>
                    <p>주소 : {SITE.company.address}</p>
                    <p>TEL : {SITE.company.tel} · FAX : {SITE.company.fax} · E-Mail : <a href={"mailto:" + SITE.company.email}>{SITE.company.email}</a></p>
                </div>
                <p className="v2-footer-copy">Copyright © DAEYOUN Co.,Ltd. All rights reserved.</p>
            </div>
        </footer>
    );
}
