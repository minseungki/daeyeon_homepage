import EnPage, { metadata as enMetadata } from "./content";
import V2Stack, { V2Extra } from "@/components/v2/V2Stack";
import ProcessFlow from "@/components/v2/ProcessFlow";
import OneStopSteps from "@/components/v2/sections/OneStopSteps";

// 영문 사본(content.tsx) 본문의 공정도 이미지 자리에는 움직이는 공정도(ProcessFlow)를, 원스탑 솔루션 사진 나열 자리에는 단계 흐름을 둔다.
// 이미지 숨김은 v2-sections.css 가 맡고, 시안을 끄면 v1 이미지가 그대로 보인다
export const metadata = enMetadata;

export default function V2EnTechProductionSystemPage() {
    return (
        <V2Stack>
            <EnPage />
            <V2Extra position="before" className="v2-process">
                <section className="tech-section">
                    <div className="txt-title-bar">DAEYOUN Product Process</div>
                    <ProcessFlow lang="en" />
                </section>
            </V2Extra>
            <V2Extra position="after" className="v2-steps-extra">
                <section className="tech-section">
                    <div className="txt-title-bar">DAEYOUN One Stop Solution Steps</div>
                    <OneStopSteps lang="en" />
                </section>
            </V2Extra>
        </V2Stack>
    );
}
