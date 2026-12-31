"use client";

import { useState, useSyncExternalStore } from "react";
import { CHAT_GREET_KEY } from "../design";

// 챗봇 시안에서 쓰는 작은 그림과 인사 말풍선 (원본: design-samples/chatbot.html). 캐릭터 그림은 CSS 의 --chat-char 로 바꾼다
const ICONS = {
    send: <path d="M4 11.5 20 4l-5.5 16-3-6.5Z" fill="currentColor" stroke="none"/>,
    close: <path d="M6 6l12 12M18 6 6 18"/>,
    find: <><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></>,
    doc: <><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h4"/></>,
    pipe: <><rect x="2" y="8" width="8" height="8" rx="1.5"/><rect x="14" y="8" width="8" height="8" rx="1.5"/><path d="M10 12h4"/></>,
    phone: <><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10 18h4"/></>,
};

export function Icon({ name }: { name: keyof typeof ICONS }) {
    return (
        <svg className="v2-chat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {ICONS[name]}
        </svg>
    );
}

export function Avatar() {
    return <span className="v2-chat-av" aria-hidden="true"/>;
}

function greeted(): boolean {
    try {
        return !!window.localStorage.getItem(CHAT_GREET_KEY);
    } catch {
        return false;
    }
}

export function markGreeted() {
    try {
        window.localStorage.setItem(CHAT_GREET_KEY, "1");
    } catch {
        // 저장 실패는 무시한다
    }
}

const noSubscribe = () => () => {};

// 5안: 버튼 옆 인사말. 닫거나 챗봇을 열면 다시 나오지 않는다
export function Greet({ text, sub, closeLabel }: { text: string; sub: string; closeLabel: string }) {
    // 정적 HTML 에는 넣지 않고(이미 닫은 방문자와 어긋나지 않게) 브라우저에서 기록을 확인한 뒤에 보여 준다
    const seen = useSyncExternalStore(noSubscribe, greeted, () => true);
    const [closed, setClosed] = useState(false);
    if (seen || closed) return null;
    return (
        <div className="v2-chat-greet">
            <Avatar/>
            <p>{text}<small>{sub}</small></p>
            <button type="button" aria-label={closeLabel} onClick={() => { markGreeted(); setClosed(true); }}><Icon name="close"/></button>
        </div>
    );
}
