import V1Page, { metadata as v1Metadata } from "@/app/(views)/v1/about/history/page";
import Reveal from "@/components/v2/Reveal";

// v1 본문을 그대로 쓰고, v2 모션(CSS)에 필요한 동작만 덧붙인다
export const metadata = v1Metadata;

export default function V2AboutHistoryPage() {
    return (
        <>
            <V1Page />
            <Reveal selector=".history-container" />
            <Reveal selector=".history-group" item=".history-list li" />
        </>
    );
}
