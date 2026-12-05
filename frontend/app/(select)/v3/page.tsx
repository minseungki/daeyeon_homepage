import type { Metadata } from "next";
import { stylesheet } from "@/lib/asset";
import LegacyCompare from "@/components/v3/LegacyCompare";

export const metadata: Metadata = {
    title: "대연 v3 · 레거시 비교",
    description: "기존 사이트(daeyoun.kr)와 v2 를 나란히 비교합니다.",
    robots: { index: false, follow: false },
};

export default function V3ComparePage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("v3.css")}/>
            <LegacyCompare />
        </>
    );
}
