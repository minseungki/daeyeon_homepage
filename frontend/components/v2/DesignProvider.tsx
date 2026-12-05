"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { DEFAULT_STATE, MOTION_ITEMS, STORAGE_KEY, motionAttr, parseState, type DesignState, type MotionKey } from "./design";

const CHANGE_EVENT = "dy-v2-design-change";

// localStorage 를 쓸 수 없는 환경(사생활 보호 모드 등)에서는 메모리 값으로 대신한다
let memoryRaw: string | null = null;
let cache: { raw: string | null; state: DesignState } = { raw: null, state: DEFAULT_STATE };

function readRaw(): string | null {
    try {
        return window.localStorage.getItem(STORAGE_KEY) ?? memoryRaw;
    } catch {
        return memoryRaw;
    }
}

function getSnapshot(): DesignState {
    const raw = readRaw();
    if (raw !== cache.raw) cache = { raw, state: parseState(raw) };
    return cache.state;
}

function subscribe(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(CHANGE_EVENT, callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(CHANGE_EVENT, callback);
    };
}

function writeState(next: DesignState) {
    const raw = JSON.stringify(next);
    memoryRaw = raw;
    try {
        window.localStorage.setItem(STORAGE_KEY, raw);
    } catch {
        // 저장 실패는 무시한다 (현재 방문 동안만 메모리로 유지)
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

type DesignContextValue = {
    state: DesignState;
    update: (partial: Partial<Omit<DesignState, "motion">>) => void;
    setMotion: (key: MotionKey, value: boolean) => void;
    reset: () => void;
    // 값이 바뀌면 스플래시를 다시 재생한다
    splashNonce: number;
    replaySplash: () => void;
};

const DesignContext = createContext<DesignContextValue | null>(null);

export function useDesign(): DesignContextValue {
    const ctx = useContext(DesignContext);
    if (!ctx) throw new Error("DesignProvider 안에서만 사용할 수 있습니다.");
    return ctx;
}

export default function DesignProvider({ children }: { children: React.ReactNode }) {
    // 서버 스냅샷은 기본값으로 고정해 하이드레이션 불일치를 막는다
    const state = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_STATE);
    const [splashNonce, setSplashNonce] = useState(0);

    // CSS 가 시안별로 켜고 끌 수 있게 <html> 에 data 속성으로 반영한다
    useEffect(() => {
        const root = document.documentElement;
        root.setAttribute("data-splash", state.splash);
        root.setAttribute("data-gnb", state.gnb);
        root.setAttribute("data-logo", state.logo);
        root.setAttribute("data-process", state.process);
        MOTION_ITEMS.forEach((m) => root.setAttribute(motionAttr(m.key), state.motion[m.key] ? "on" : "off"));
    }, [state]);

    const update = useCallback((partial: Partial<Omit<DesignState, "motion">>) => {
        writeState({ ...getSnapshot(), ...partial });
    }, []);

    const setMotion = useCallback((key: MotionKey, value: boolean) => {
        const current = getSnapshot();
        writeState({ ...current, motion: { ...current.motion, [key]: value } });
    }, []);

    const reset = useCallback(() => writeState(DEFAULT_STATE), []);
    const replaySplash = useCallback(() => setSplashNonce((n) => n + 1), []);

    const value = useMemo(
        () => ({ state, update, setMotion, reset, splashNonce, replaySplash }),
        [state, update, setMotion, reset, splashNonce, replaySplash]
    );

    return <DesignContext.Provider value={value}>{children}</DesignContext.Provider>;
}
