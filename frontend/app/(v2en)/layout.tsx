import "../globals.css";
import type { Metadata, Viewport } from "next";
import DesignProvider from "@/components/v2/DesignProvider";
import DesignPanel from "@/components/v2/DesignPanel";
import V2Splash from "@/components/v2/V2Splash";
import V2Header from "@/components/v2/V2Header";
import V2Footer from "@/components/v2/V2Footer";
import TableScrollHint from "@/components/TableScrollHint";
import ChatBot from "@/components/v2/chat/ChatBot";
import { rootMetadata } from "@/lib/seo";
import { notoSansKr } from "@/lib/fonts";
import { stylesheet } from "@/lib/asset";

// 검색엔진 설정은 국내 사이트와 같이 rootMetadata 를 따르고, 제목 뒤에는 영문 회사명을 붙인다
export const metadata: Metadata = {
    ...rootMetadata,
    title: { default: "DAEYOUN | PE Ball Valves & EF / HF Fittings", template: "%s | DAEYOUN" },
    description: "DAEYOUN Co., Ltd. manufactures PE ball valves and EF / HF fittings for gas and water pipelines.",
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    minimumScale: 1,
};

// v2 영문(/v2/en/...) 공통 레이아웃. 국문(/v2/ko)과 같은 헤더·푸터·시안 전환 패널을 쓰고 문구만 영문으로 바꾼다.
// 시안 선택은 같은 localStorage 값을 쓰므로 국문에서 고른 시안이 영문에도 그대로 적용된다
export default function V2EnLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={notoSansKr.variable}>
            <head>
                {/* eslint-disable-next-line @next/next/no-sync-scripts */}
                <script src={`//dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_APPKEY}&libraries=services&autoload=false`} />
            </head>
            <body>
                <link rel="stylesheet" href={stylesheet("v2.css")}/>
                <link rel="stylesheet" href={stylesheet("v2-sections.css")}/>
                <DesignProvider>
                    <V2Splash lang="en" />
                    <V2Header lang="en" />
                    <main className="v2-main">{children}</main>
                    <V2Footer lang="en" />
                    <ChatBot lang="en" />
                    <DesignPanel />
                    <TableScrollHint />
                </DesignProvider>
            </body>
        </html>
    );
}
