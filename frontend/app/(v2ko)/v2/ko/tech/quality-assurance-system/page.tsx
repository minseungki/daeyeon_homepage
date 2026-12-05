import V1Page, { metadata as v1Metadata } from "@/app/(views)/v1/tech/quality-assurance-system/page";
import V2Stack, { V2Extra } from "@/components/v2/V2Stack";
import QaTabs from "@/components/v2/sections/QaTabs";
import Reveal from "@/components/v2/Reveal";

// v1 검사설비 표는 그대로 두고, 품질보증 설비 4종은 탭 한 화면으로 바꾼다 (끄면 v1 목록이 그대로 보인다)
export const metadata = v1Metadata;

export default function V2TechQualityAssurancePage() {
    return (
        <V2Stack>
            <V1Page />
            <V2Extra position="after" className="v2-qa-extra">
                <QaTabs />
            </V2Extra>
            <Reveal selector=".v2-qa .v2-qa-wrap" item=".v2-qa-list li" />
        </V2Stack>
    );
}
