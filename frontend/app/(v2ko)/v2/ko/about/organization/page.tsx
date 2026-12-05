import V1Page, { metadata as v1Metadata } from "@/app/(views)/v1/about/organization/page";

// v1 본문(콘텐츠·데이터)을 그대로 재사용한다
export const metadata = v1Metadata;

export default function V2AboutOrganizationPage() {
    return <V1Page />;
}
