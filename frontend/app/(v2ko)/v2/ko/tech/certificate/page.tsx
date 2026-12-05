import V1Page, { metadata as v1Metadata } from "@/app/(views)/v1/tech/certificate/page";
import CertLightbox from "@/components/v2/sections/CertLightbox";
import Reveal from "@/components/v2/Reveal";

// v1 인증서 갤러리·목록을 그대로 쓰고, 클릭 확대와 순차 등장만 덧붙인다
export const metadata = v1Metadata;

export default function V2TechCertificatePage() {
    return (
        <>
            <V1Page />
            <CertLightbox />
            <Reveal selector=".cert-card" />
        </>
    );
}
