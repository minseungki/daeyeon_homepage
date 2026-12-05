import Link from "next/link";
import { asset } from "@/lib/asset";
import type { Lang } from "../i18n";

// 벤치마킹 시안 3: 홈 제품 영역 (KUPP 메인 PRODUCTS 의 왼쪽 버튼 + 오른쪽 원형 사진 격자 구성을 참고)
// 사진은 모두 대연 자료. 제품 사진과 도면이 한 장에 있는 이미지는 pos(필요하면 zoom)로 사진 쪽만 보이게 자른다
const LINKS = {
    ko: [
        ["볼밸브 특징", "/product/ball-valve-strength"],
        ["볼밸브 치수", "/product/ball-valve-dimension"],
        ["EF 이음관", "/product/ef-coupling-strength"],
        ["HF 이음관", "/product/hf-normal-coupling-dimension"],
    ],
    en: [
        ["Ball Valve Features", "/product/ball-valve-strength"],
        ["Ball Valve Dimensions", "/product/ball-valve-dimension"],
        ["EF Fittings", "/product/ef-coupling-strength"],
        ["HF Fittings", "/product/hf-normal-coupling-dimension"],
    ],
};

const PHOTOS: { src: string; pos: string; zoom?: number; href: string; ko: string; en: string }[] = [
    { src: "img/home/solution/content_02_list_01.jpg", pos: "50% 50%", href: "/product/ball-valve-strength", ko: "기어박스를 단 PE 볼밸브", en: "PE ball valve with gearbox" },
    { src: "img/product/pe_img_04.jpg", pos: "50% 80%", href: "/product/ball-valve-strength", ko: "Special 볼밸브", en: "Special ball valve" },
    { src: "img/home/solution/content_02_list_02.jpg", pos: "50% 50%", href: "/product/ef-coupling-strength", ko: "EF 티", en: "EF tee" },
    { src: "img/product/ef_02_img_01.jpg", pos: "11% 50%", href: "/product/ef-coupling-dimension", ko: "EF 소켓 (가스용)", en: "EF coupler (gas)" },
    { src: "img/product/ef_02_img_04.jpg", pos: "0% 50%", zoom: 1.3, href: "/product/ef-coupling-dimension", ko: "EF 엘보", en: "EF elbow" },
    { src: "img/home/solution/content_02_list_03.jpg", pos: "50% 50%", href: "/product/hf-normal-coupling-dimension", ko: "HF 이음관", en: "HF fittings" },
];

// i18n.ts 는 클라이언트 메뉴(Nav)를 불러오므로 서버 컴포넌트인 여기서는 타입만 가져오고 경로 접두어를 따로 둔다
const BASE: Record<Lang, string> = { ko: "/v2/ko", en: "/v2/en" };

const TEXT = {
    ko: { title: "대연의 핵심 제품", desc: "가스·수도 배관용 PE 볼밸브와 EF·HF 이음관을 설계부터 생산까지 직접 만듭니다." },
    en: { title: "Our Products", desc: "We design and manufacture PE ball valves and EF / HF fittings for gas and water pipelines." },
};

export default function HomeProductGrid({ lang = "ko" }: { lang?: Lang }) {
    const t = TEXT[lang];
    const base = BASE[lang];
    return (
        <section className="v2-pgrid" aria-labelledby="v2-pgrid-title">
            <div className="container v2-pgrid-inner">
                <div className="v2-pgrid-copy">
                    <h2 id="v2-pgrid-title">{t.title}</h2>
                    <p>{t.desc}</p>
                    <ul className="v2-pgrid-links">
                        {LINKS[lang].map(([label, path]) => (
                            <li key={path}><Link href={base + path}>{label}<span aria-hidden="true">→</span></Link></li>
                        ))}
                    </ul>
                </div>
                <ul className="v2-pgrid-photos">
                    {PHOTOS.map((p) => (
                        <li key={p.src}>
                            <Link href={base + p.href} aria-label={p[lang]}>
                                <img loading="lazy" decoding="async" src={asset(p.src)} alt="" style={{ objectPosition: p.pos, transform: p.zoom ? `scale(${p.zoom})` : undefined, transformOrigin: "0% 50%" }}/>
                            </Link>
                            <span className="v2-pgrid-cap" aria-hidden="true">{p[lang]}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
