import V1Page, { metadata as v1Metadata } from "@/app/(views)/v1/about/location/page";
import MapSkeleton from "@/components/v2/sections/MapSkeleton";

// v1 본문을 그대로 쓰고, v2 모션(CSS)에 필요한 동작만 덧붙인다
export const metadata = v1Metadata;

export default function V2AboutLocationPage() {
    return (
        <>
            <V1Page />
            <MapSkeleton />
        </>
    );
}
