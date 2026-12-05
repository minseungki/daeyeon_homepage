import EnPage, { metadata as enMetadata } from "./content";
import CertLightbox from "@/components/v2/sections/CertLightbox";
import Reveal from "@/components/v2/Reveal";

// 영문 사본의 인증서 갤러리·목록을 그대로 쓰고, 클릭 확대와 순차 등장만 덧붙인다
export const metadata = enMetadata;

export default function V2EnTechCertificatePage() {
    return (
        <>
            <EnPage />
            <CertLightbox lang="en" />
            <Reveal selector=".cert-card" />
        </>
    );
}
