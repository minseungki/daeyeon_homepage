import "../globals.css";
import type { Metadata, Viewport } from "next";
import { rootMetadata } from "@/lib/seo";
import { notoSansKr } from "@/lib/fonts";
import { stylesheet } from "@/lib/asset";

// 검색엔진 색인 차단(robots)은 국내 사이트와 같이 rootMetadata 를 따른다
export const metadata: Metadata = rootMetadata;

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    minimumScale: 1,
};

// v2 영문(/v2/en/...) 루트 레이아웃. 시안 전환 패널·스플래시는 국내(/v2/ko)에만 둔다
export default function V2EnLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={notoSansKr.variable}>
            <body>
                <link rel="stylesheet" href={stylesheet("v2.css")}/>
                {children}
            </body>
        </html>
    );
}
