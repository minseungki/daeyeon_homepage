"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PREFIX, UI, type Lang } from "./i18n";

// KR ↔ EN: 지금 보고 있는 페이지의 다른 언어 페이지로 이동한다 (/v2/ko/about/ceo ↔ /v2/en/about/ceo)
export default function LangSwitch({ current, className = "" }: { current: Lang; className?: string }) {
    const pathname = usePathname().replace(/\/+$/, "");
    const rest = pathname.startsWith(PREFIX[current]) ? pathname.slice(PREFIX[current].length) : "";
    return (
        <span className={`v2-lang ${className}`.trim()} role="group" aria-label={UI[current].langGroup}>
            <Link href={PREFIX.ko + rest} lang="ko" aria-current={current === "ko" ? "true" : undefined}>KR</Link>
            <Link href={PREFIX.en + rest} lang="en" aria-current={current === "en" ? "true" : undefined}>EN</Link>
        </span>
    );
}
