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

// 전역 기본값(페이지에서 덮어씀)
export const metadata: Metadata = rootMetadata;

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    minimumScale: 1,
};

// v2 국내(/v2/ko/...) 공통 레이아웃. 시안 전환 패널·스플래시·헤더는 모두 이 안에서 한 번만 그린다
export default function V2KoLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="ko" className={notoSansKr.variable}>
            <head>
                {/* eslint-disable-next-line @next/next/no-sync-scripts */}
                <script src={`//dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_APPKEY}&libraries=services&autoload=false`} />
            </head>
            <body>
                <link rel="stylesheet" href={stylesheet("v2.css")}/>
                <link rel="stylesheet" href={stylesheet("v2-sections.css")}/>
                <DesignProvider>
                    <V2Splash />
                    <V2Header />
                    <main className="v2-main">{children}</main>
                    <V2Footer />
                    <ChatBot />
                    <DesignPanel />
                    <TableScrollHint />
                </DesignProvider>
            </body>
        </html>
    );
}
