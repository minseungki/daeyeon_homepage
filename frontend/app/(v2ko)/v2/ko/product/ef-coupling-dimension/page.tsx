import V1Page, { metadata as v1Metadata } from "@/app/(views)/v1/product/ef-coupling-dimension/page";
import { config } from "@/app/(views)/v1/product/ef-coupling-dimension/table";
import V2Stack, { V2Extra } from "@/components/v2/V2Stack";
import SpecTabs from "@/components/v2/sections/SpecTabs";
import SizeFinder from "@/components/v2/sections/SizeFinder";

// v1 본문(치수표 전체)은 그대로 두고, 같은 table.ts 데이터로 규격 탭과 사이즈 빠른 찾기를 위에 얹는다
export const metadata = v1Metadata;

export default function V2ProductEfCouplingDimensionPage() {
    return (
        <V2Stack>
            <V1Page />
            <V2Extra position="before" className="v2-spec-wrap">
                <SpecTabs
                    title="EF 소켓"
                    header={config.header.ab}
                    specs={[
                        { key: "kr", label: "KR (mm)", rows: config.efSocket.kr },
                        { key: "us", label: "US (inch)", rows: config.efSocket.us },
                        { key: "jp", label: "JP (A)", rows: config.efSocket.jp },
                    ]}
                />
                <SizeFinder
                    title="EF 소켓 KR"
                    header={config.header.ab}
                    rows={config.efSocket.kr}
                    chips={["63mm", "110mm", "160mm", "250mm", "400mm"]}
                />
            </V2Extra>
        </V2Stack>
    );
}
