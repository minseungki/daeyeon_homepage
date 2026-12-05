import EnPage, { metadata as enMetadata } from "./content";
import { config } from "@/app/(views)/v1/product/ef-coupling-dimension/table";
import V2Stack, { V2Extra } from "@/components/v2/V2Stack";
import SpecTabs from "@/components/v2/sections/SpecTabs";
import SizeFinder from "@/components/v2/sections/SizeFinder";

// 영문 사본(content.tsx) 본문(치수표 전체)은 그대로 두고, 같은 table.ts 데이터로 규격 탭과 사이즈 빠른 찾기를 위에 얹는다
export const metadata = enMetadata;

export default function V2EnProductEfCouplingDimensionPage() {
    return (
        <V2Stack>
            <EnPage />
            <V2Extra position="before" className="v2-spec-wrap">
                <SpecTabs
                    lang="en"
                    title="EF Socket"
                    header={config.header.ab}
                    specs={[
                        { key: "kr", label: "KR (mm)", rows: config.efSocket.kr },
                        { key: "us", label: "US (inch)", rows: config.efSocket.us },
                        { key: "jp", label: "JP (A)", rows: config.efSocket.jp },
                    ]}
                />
                <SizeFinder
                    lang="en"
                    title="EF Socket KR"
                    header={config.header.ab}
                    rows={config.efSocket.kr}
                    chips={["63mm", "110mm", "160mm", "250mm", "400mm"]}
                />
            </V2Extra>
        </V2Stack>
    );
}
