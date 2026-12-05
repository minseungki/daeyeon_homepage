import V1Page, { metadata as v1Metadata } from "@/app/(views)/v1/product/ef-coupling-strength/page";
import V2Stack, { V2Extra } from "@/components/v2/V2Stack";
import SpecSummary from "@/components/v2/sections/SpecSummary";

// v1 본문(콘텐츠·데이터)을 그대로 재사용하고, 위에 벤치마킹 시안(사양 요약 카드)을 얹는다
export const metadata = v1Metadata;

export default function V2ProductEfCouplingStrengthPage() {
    return (
        <V2Stack>
            <V1Page />
            <V2Extra position="before" className="v2-bench-wrap">
                <SpecSummary product="efCoupling" />
            </V2Extra>
        </V2Stack>
    );
}
