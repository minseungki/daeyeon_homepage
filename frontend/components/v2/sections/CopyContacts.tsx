"use client";

import { useRef, useState } from "react";
import { SITE } from "@/config/site";

const ROWS = [
    { k: "Tel", v: SITE.company.tel, copy: SITE.company.tel },
    { k: "Fax", v: SITE.company.fax, copy: SITE.company.fax.split("/")[0] },
    { k: "주소", v: SITE.company.address2, copy: SITE.company.address },
    { k: "E-Mail", v: SITE.company.email, copy: SITE.company.email },
];

// 연락처를 누르면 복사되고 아래에 짧은 알림(토스트)이 뜬다
export default function CopyContacts() {
    const [toast, setToast] = useState("");
    const [show, setShow] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const notify = (message: string) => {
        setToast(message);
        setShow(true);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setShow(false), 2000);
    };

    const copy = async (row: (typeof ROWS)[number]) => {
        try {
            await navigator.clipboard.writeText(row.copy);
            notify(`${row.k} 정보를 복사했습니다`);
        } catch {
            notify("복사하지 못했습니다. 직접 선택해 주세요");
        }
    };

    return (
        <section className="v2-copy" aria-label="연락처 빠른 복사">
            <h2>연락처 빠른 복사 <small>누르면 복사됩니다</small></h2>
            <div className="v2-copy-rows">
                {ROWS.map((r) => (
                    <button type="button" className="v2-copy-row" key={r.k} onClick={() => copy(r)}>
                        <span className="k">{r.k}</span>
                        <span className="v">{r.v}</span>
                        <span className="act">복사</span>
                    </button>
                ))}
            </div>
            <div className={`v2-toast${show ? " is-show" : ""}`} role="status" aria-live="polite">{toast}</div>
        </section>
    );
}
