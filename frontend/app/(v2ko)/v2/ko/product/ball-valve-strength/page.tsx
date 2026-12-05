import V1Page, { metadata as v1Metadata } from "@/app/(views)/v1/product/ball-valve-strength/page";
import V2Stack, { V2Extra } from "@/components/v2/V2Stack";
import SpecSummary from "@/components/v2/sections/SpecSummary";
import PartsExplorer from "@/components/v2/sections/PartsExplorer";

// v1 본문(콘텐츠·데이터)을 그대로 재사용하고, 위에 벤치마킹 시안(사양 요약 카드, 단면도·재질표 연동)을 얹는다.
// 단면도·재질표를 켜면 v1 의 '구조 및 재질' 구간은 v2-sections.css 에서 숨긴다
export const metadata = v1Metadata;

export default function V2ProductBallValveStrengthPage() {
    return (
        <V2Stack className="v2-bench-bv">
            <V1Page />
            <V2Extra position="before" className="v2-bench-wrap">
                <SpecSummary product="ballValve" />
                <PartsExplorer />
            </V2Extra>
        </V2Stack>
    );
}
