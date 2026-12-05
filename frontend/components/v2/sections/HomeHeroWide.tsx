import Link from "next/link";
import { asset } from "@/lib/asset";
import type { Lang } from "../i18n";

// 벤치마킹 시안(OCI 참고): 사진 한 장을 화면 가득 깔고, 왼쪽 아래에 굵기 대비 슬로건, 오른쪽에 반투명 바로가기 패널을 둔다
// 영상 파일이 생기면 배경 img 자리를 무음·반복 video 로 바꾸면 된다. 켜고 끄기는 패널의 data-m-bench-hero (v2-sections.css)
// i18n.ts 는 클라이언트 메뉴(Nav)를 불러오므로 서버 컴포넌트인 여기서는 타입만 가져온다
const BASE: Record<Lang, string> = { ko: "/v2/ko", en: "/v2/en" };

const TEXT = {
    ko: {
        line1: <><b>안전</b>과 <b>신뢰</b>로</>,
        line2: <>세상을 <b>잇는</b> 대연</>,
        label: "대연 메인 비주얼",
        panel: "바로가기",
        links: [
            { title: "제품 카탈로그", desc: "PE 볼밸브·EF·HF 이음관 PDF", path: "/contact/catalog" },
            { title: "인증서 현황", desc: "KS·ASTM 등 인증 확인", path: "/tech/certificate" },
            { title: "견적 문의", desc: "제품·규격·수량 문의", path: "/contact/information" },
        ],
        since: "SINCE 1984 · 충남 아산",
    },
    en: {
        line1: <>Connecting the world</>,
        line2: <>with <b>safe</b>, <b>reliable</b> PE piping</>,
        label: "DAEYOUN main visual",
        panel: "Quick Links",
        links: [
            { title: "Product Catalog", desc: "PE ball valves, EF / HF fittings PDF", path: "/contact/catalog" },
            { title: "Certificates", desc: "KS, ASTM and more", path: "/tech/certificate" },
            { title: "Request a Quote", desc: "Product, size and quantity", path: "/contact/information" },
        ],
        since: "SINCE 1984 · ASAN, KOREA",
    },
};

export default function HomeHeroWide({ lang = "ko" }: { lang?: Lang }) {
    const t = TEXT[lang];
    const base = BASE[lang];
    return (
        <section className="v2-wide" aria-label={t.label}>
            <img className="v2-wide-bg" src={asset("img/home/banner/visual_banner_03.jpg")} alt="" fetchPriority="high"/>
            <div className="container v2-wide-inner">
                <div className="v2-wide-copy">
                    <p className="v2-wide-since">{t.since}</p>
                    <h1>
                        <span>{t.line1}</span>
                        <span>{t.line2}</span>
                    </h1>
                </div>
                <nav className="v2-wide-panel" aria-label={t.panel}>
                    <p className="v2-wide-panel-title">{t.panel}</p>
                    <ul>
                        {t.links.map((l) => (
                            <li key={l.path}>
                                <Link href={base + l.path}>
                                    <span><b>{l.title}</b><small>{l.desc}</small></span>
                                    <i aria-hidden="true">→</i>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </section>
    );
}
