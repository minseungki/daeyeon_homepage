import EnPage, { metadata as enMetadata } from "./content";
import V2Stack, { V2Extra } from "@/components/v2/V2Stack";
import QaTabs from "@/components/v2/sections/QaTabs";
import Reveal from "@/components/v2/Reveal";

// 영문 사본의 검사설비 표는 그대로 두고, 품질보증 설비 4종은 탭 한 화면으로 바꾼다 (끄면 v1 목록이 그대로 보인다)
export const metadata = enMetadata;

export default function V2EnTechQualityAssurancePage() {
    return (
        <V2Stack>
            <EnPage />
            <V2Extra position="after" className="v2-qa-extra">
                <QaTabs lang="en" />
            </V2Extra>
            <Reveal selector=".v2-qa .v2-qa-wrap" item=".v2-qa-list li" />
        </V2Stack>
    );
}
