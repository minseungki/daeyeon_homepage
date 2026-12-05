import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import DefaultPageShell from "@/components/DefaultPageShell";
import PrivacyPolicy from "@/components/v2/PrivacyPolicy";

export const metadata: Metadata = buildSeoByPath("/privacy", {
    title: "개인정보처리방침",
    description: "(주)대연 홈페이지 개인정보처리방침",
});

export default function V2KoPrivacyPage() {
    return (
        <DefaultPageShell subVisual={{ title: "개인정보처리방침", message: "이용자의 개인정보를 소중히 다룹니다.", pageClass: "contact" }}>
            <PrivacyPolicy />
        </DefaultPageShell>
    );
}
