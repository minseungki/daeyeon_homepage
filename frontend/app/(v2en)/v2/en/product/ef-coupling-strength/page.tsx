import EnPage, { metadata as enMetadata } from "./content";
import V2Stack, { V2Extra } from "@/components/v2/V2Stack";
import SpecSummary from "@/components/v2/sections/SpecSummary";

// 영문 사본(content.tsx) 본문을 재사용하고, 위에 벤치마킹 시안(사양 요약 카드)을 얹는다
export const metadata = enMetadata;

export default function V2EnProductEfCouplingStrengthPage() {
    return (
        <V2Stack>
            <EnPage />
            <V2Extra position="before" className="v2-bench-wrap">
                <SpecSummary product="efCoupling" lang="en" />
            </V2Extra>
        </V2Stack>
    );
}
