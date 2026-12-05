import V1Page, { metadata as v1Metadata } from "@/app/(views)/v1/contact/information/page";
import V2Stack, { V2Extra } from "@/components/v2/V2Stack";
import CopyContacts from "@/components/v2/sections/CopyContacts";
import QuoteForm from "@/components/v2/sections/QuoteForm";

// v1 연락처 카드는 두고 담당자 카드만 v2 에서 숨긴다(v2-sections.css). 위에 연락처 복사 + 토스트를, 아래에 문의 폼을 얹는다
export const metadata = v1Metadata;

export default function V2ContactInformationPage() {
    return (
        <V2Stack>
            <V1Page />
            <V2Extra position="before" className="v2-copy-wrap">
                <CopyContacts />
            </V2Extra>
            <V2Extra position="after" className="v2-qf-wrap">
                <QuoteForm />
            </V2Extra>
        </V2Stack>
    );
}
