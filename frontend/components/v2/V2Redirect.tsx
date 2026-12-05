"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function V2Redirect() {
    const router = useRouter();
    useEffect(() => {
        router.replace("/v2/ko/");
    }, [router]);
    return null;
}
