import "../globals.css";
import type { Metadata, Viewport } from "next";
import { rootMetadata } from "@/lib/seo";
import { notoSansKr } from "@/lib/fonts";

// 전역 기본값(페이지에서 덮어씀)
export const metadata: Metadata = rootMetadata;

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    minimumScale: 1,
};

export default function SelectLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="ko" className={notoSansKr.variable}>
            <body>{children}</body>
        </html>
    );
}
