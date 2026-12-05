import type { Metadata } from "next";
import Link from "next/link";
import { asset } from "@/lib/asset";
import V2Redirect from "@/components/v2/V2Redirect";

export const metadata: Metadata = {
    title: "대연 v2",
    description: "v2 국내 페이지로 이동합니다.",
};

// 정적 export 에는 서버 리다이렉트가 없어서 meta refresh + 클라이언트 replace + 수동 링크 세 가지로 /v2/ko/ 로 보낸다
export default function V2IndexPage() {
    return (
        <>
            <meta httpEquiv="refresh" content={`0;url=${asset("v2/ko/")}`}/>
            <V2Redirect />
            <p style={{ padding: "40px 24px", textAlign: "center" }}>
                <Link href="/v2/ko">국내 페이지로 이동</Link>
            </p>
        </>
    );
}
