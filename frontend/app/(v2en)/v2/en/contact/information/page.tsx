import EnPage, { metadata as enMetadata } from "./content";
import V2Stack, { V2Extra } from "@/components/v2/V2Stack";
import QuoteForm from "@/components/v2/sections/QuoteForm";

// 영문 사본 본문은 서브비주얼만 두고, 아래에 문의 폼을 얹는다
export const metadata = enMetadata;

export default function V2EnContactInformationPage() {
    return (
        <V2Stack>
            <EnPage />
            <V2Extra position="after" className="v2-qf-wrap">
                <QuoteForm lang="en" />
            </V2Extra>
        </V2Stack>
    );
}
