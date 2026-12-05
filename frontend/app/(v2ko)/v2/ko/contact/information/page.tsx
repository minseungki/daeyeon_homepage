import V1Page, { metadata as v1Metadata } from "@/app/(views)/v1/contact/information/page";
import V2Stack, { V2Extra } from "@/components/v2/V2Stack";
import CopyContacts from "@/components/v2/sections/CopyContacts";

// v1 연락처 카드는 그대로 두고, 위에 연락처 복사 + 토스트를 얹는다
export const metadata = v1Metadata;

export default function V2ContactInformationPage() {
    return (
        <V2Stack>
            <V1Page />
            <V2Extra position="before" className="v2-copy-wrap">
                <CopyContacts />
            </V2Extra>
        </V2Stack>
    );
}
