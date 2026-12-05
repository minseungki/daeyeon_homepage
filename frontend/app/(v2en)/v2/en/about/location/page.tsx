import EnPage, { metadata as enMetadata } from "./content";
import MapSkeleton from "@/components/v2/sections/MapSkeleton";

// 영문 사본(content.tsx) 본문을 그대로 쓰고, v2 모션(CSS)에 필요한 동작만 덧붙인다
export const metadata = enMetadata;

export default function V2EnAboutLocationPage() {
    return (
        <>
            <EnPage />
            <MapSkeleton />
        </>
    );
}
