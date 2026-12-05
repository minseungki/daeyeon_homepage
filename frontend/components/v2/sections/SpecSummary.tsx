import type { Lang } from "../i18n";

// 벤치마킹 시안 2: 제품 페이지 맨 위 사양 요약 카드 (폴리텍 제품 페이지의 '밸브의 사양' 요약을 참고)
// 전체 사양 표는 아래 본문에 그대로 두고, 구매 담당자가 먼저 확인하는 값만 모은다
type Item = { k: string; v: string };

const SPECS: Record<"ballValve" | "efCoupling", Record<Lang, { title: string; items: Item[] }>> = {
    ballValve: {
        ko: {
            title: "PE 볼밸브 주요 사양",
            items: [
                { k: "용도", v: "가스용 · 수도용" },
                { k: "사용 압력", v: "가스 PE80 4bar, PE100 10bar / 수도 16bar" },
                { k: "사용 온도", v: "-29℃ ~ 60℃" },
                { k: "제조 기준", v: "KS M ISO 10933" },
                { k: "시공 방법", v: "버트 융착, 전자식(EF) 소켓 융착" },
                { k: "개폐 방식", v: "1/4 Turn" },
            ],
        },
        en: {
            title: "PE Ball Valve Key Specs",
            items: [
                { k: "Application", v: "Gas and water" },
                { k: "Pressure", v: "Gas PE80 4bar, PE100 10bar / Water 16bar" },
                { k: "Temperature", v: "-29℃ to 60℃" },
                { k: "Standard", v: "KS M ISO 10933" },
                { k: "Jointing", v: "Butt fusion, electrofusion socket" },
                { k: "Operation", v: "1/4 turn" },
            ],
        },
    },
    efCoupling: {
        ko: {
            title: "EF 이음관 주요 사양",
            items: [
                { k: "용도", v: "가스용 · 수도용" },
                { k: "재질", v: "가스 MDPE / 수도 HDPE" },
                { k: "최대 사용 압력", v: "가스 10bar / 수도 16bar" },
                { k: "융착 방식", v: "전기 융착, 원터치 자동 설정" },
                { k: "개발", v: "1994년 국내 최초 개발·국산화" },
            ],
        },
        en: {
            title: "EF Fitting Key Specs",
            items: [
                { k: "Application", v: "Gas and water" },
                { k: "Material", v: "Gas MDPE / Water HDPE" },
                { k: "Max. pressure", v: "Gas 10bar / Water 16bar" },
                { k: "Jointing", v: "Electrofusion, one-touch auto setting" },
                { k: "Developed", v: "First in Korea, 1994" },
            ],
        },
    },
};

export default function SpecSummary({ product, lang = "ko" }: { product: keyof typeof SPECS; lang?: Lang }) {
    const spec = SPECS[product][lang];
    return (
        <section className="v2-spec" aria-label={spec.title}>
            <h2 className="v2-spec-title">{spec.title}</h2>
            <dl className="v2-spec-grid">
                {spec.items.map((it) => (
                    <div key={it.k} className="v2-spec-item">
                        <dt>{it.k}</dt>
                        <dd>{it.v}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
