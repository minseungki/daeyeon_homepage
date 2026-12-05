import Link from "next/link";

// KR → /v2/ko/, EN → /v2/en/ (영문 서브 페이지가 생기기 전까지는 항상 각 언어의 홈으로 이동)
export default function LangSwitch({ current, className = "" }: { current: "ko" | "en"; className?: string }) {
    return (
        <span className={`v2-lang ${className}`.trim()} role="group" aria-label="언어 선택 / Language">
            <Link href="/v2/ko" lang="ko" aria-current={current === "ko" ? "true" : undefined}>KR</Link>
            <Link href="/v2/en" lang="en" aria-current={current === "en" ? "true" : undefined}>EN</Link>
        </span>
    );
}
