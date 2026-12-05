// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 연락처·담당자 카드는 뺐다(문의 폼만 둔다). 원본: app/(views)/v1/contact/information/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import PageShell from "@/components/DefaultPageShell";

export const metadata: Metadata = buildSeoByPath("/contact/information", {
    title: "Contact Information",
    description: "Product and quote inquiries. Tel +82-41-546-9966, Fax +82-41-546-9965, E-mail kevin@daeyoun.kr.",
});

export default function ContactInformationPage() {
    return (
        <>
            <PageShell subVisual={{
                title: "Contact Information",
                message: "DAEYOUN always listens to our customers.",
                pageClass: "contact"
            }}>
                {null}
            </PageShell>
        </>
    );
}