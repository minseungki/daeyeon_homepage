import V1Page, { metadata as v1Metadata } from "@/app/(views)/v1/contact/catalog/page";
import Reveal from "@/components/v2/Reveal";

// v1 카다로그 카드를 그대로 쓰고, 순차 등장·다운로드 화살표 모션만 덧붙인다
export const metadata = v1Metadata;

export default function V2ContactCatalogPage() {
    return (
        <>
            <V1Page />
            <Reveal selector=".catalog-card" />
        </>
    );
}
