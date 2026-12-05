import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import DefaultPageShell from "@/components/DefaultPageShell";
import PrivacyPolicy from "@/components/v2/PrivacyPolicy";

export const metadata: Metadata = buildSeoByPath("/privacy", {
    title: "Privacy Policy",
    description: "DAEYOUN website privacy policy",
});

export default function V2EnPrivacyPage() {
    return (
        <DefaultPageShell subVisual={{ title: "Privacy Policy", message: "We value and protect your personal information.", pageClass: "contact" }}>
            <PrivacyPolicy lang="en" />
        </DefaultPageShell>
    );
}
