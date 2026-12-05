import EnPage, { metadata as enMetadata } from "./content";
import Reveal from "@/components/v2/Reveal";

// 영문 사본(content.tsx) 본문을 그대로 쓰고, v2 모션(CSS)에 필요한 동작만 덧붙인다
export const metadata = enMetadata;

export default function V2EnAboutCeoPage() {
    return (
        <>
            <EnPage />
            <Reveal selector=".ceo-text-content" />
        </>
    );
}
