// v2 시안 전환 패널의 항목·선택지·기본값·한국어 라벨 정의 (시안 원본: design-samples/*.html)

export const STORAGE_KEY = "dy_v2_design";
export const SPLASH_SESSION_KEY = "dy_v2_splash";

type Option<T extends string> = { id: T; label: string; badge: string };

export const SPLASH_OPTIONS = [
    { id: "a", label: "A안 이음 연결", badge: "추천" },
    { id: "b", label: "B안 실버 스윕", badge: "무난" },
    { id: "c", label: "C안 커튼 오픈", badge: "선택" },
] as const satisfies readonly Option<string>[];

export const GNB_OPTIONS = [
    { id: "a", label: "A안 메가 패널 개선", badge: "추천" },
    { id: "a2", label: "A+안 메가 패널 + KR·EN·견적 문의", badge: "절충" },
    { id: "b", label: "B안 떠 있는 바 + 메뉴별 드롭다운", badge: "권장" },
    { id: "c", label: "C안 전체 화면 메뉴", badge: "선택" },
] as const satisfies readonly Option<string>[];

// 로고는 C안(관 단면 워드마크)으로 확정되어 시안 패널에서 뺐다. V2Logo 가 A~E 모양을 그대로 갖고 있어 목록은 남겨 둔다
export const LOGO_OPTIONS = [
    { id: "a", label: "A안 조인트 D", badge: "추천" },
    { id: "b", label: "B안 링 & 파이프", badge: "권장" },
    { id: "c", label: "C안 관 단면 워드마크", badge: "선택" },
    { id: "d", label: "D안 열린 볼밸브", badge: "권장" },
    { id: "e", label: "E안 EF 소켓", badge: "선택" },
] as const satisfies readonly Option<string>[];

export const PROCESS_OPTIONS = [
    { id: "a", label: "A안 파이프라인", badge: "추천" },
    { id: "b", label: "B안 사진 섞인 파이프라인", badge: "권장" },
    { id: "floors", label: "C안 3층 공장 3D", badge: "신규" },
    { id: "factory", label: "D안 아산공장 투시 3D", badge: "신규" },
] as const satisfies readonly Option<string>[];

// 챗봇 시안 (원본: design-samples/chatbot.html). 요청서형은 받는 서버가 없어 예시 화면까지만 보여 준다
export const CHAT_BTN_OPTIONS = [
    { id: "now", label: "처음 디자인", badge: "선택" },
    { id: "circle", label: "1안 동그란 캐릭터", badge: "선택" },
    { id: "pill", label: "2안 알약형 + 문구", badge: "추천" },
    { id: "bubble", label: "3안 말풍선 모양", badge: "선택" },
    { id: "tab", label: "4안 가장자리 탭", badge: "선택" },
    { id: "phone", label: "5안 휴대폰 버튼 + 인사말", badge: "기본" },
] as const satisfies readonly Option<string>[];

export const CHAT_CHAR_OPTIONS = [
    { id: "valve", label: "A안 밸비 (볼밸브)", badge: "기본" },
    { id: "coupling", label: "B안 이음이 (EF 이음관)", badge: "선택" },
    { id: "engineer", label: "C안 연이 (현장 담당자)", badge: "선택" },
    { id: "drop", label: "D안 방울이 (물방울)", badge: "선택" },
    { id: "bot", label: "E안 디봇 (로봇)", badge: "선택" },
] as const satisfies readonly Option<string>[];

export const CHAT_WIN_OPTIONS = [
    { id: "now", label: "처음 디자인", badge: "선택" },
    { id: "messenger", label: "1안 메신저형", badge: "추천" },
    { id: "sms", label: "2안 문자형", badge: "선택" },
    { id: "order", label: "3안 요청서형", badge: "선택" },
    { id: "sheet", label: "4안 바텀시트형", badge: "선택" },
    // 바텀시트형의 큰 버튼으로 시작하고, 대화가 시작되면 메신저형으로 바뀐다
    { id: "combo", label: "5안 바텀시트형 + 메신저형", badge: "기본" },
] as const satisfies readonly Option<string>[];

// 5안 인사말을 닫았는지 기억하는 localStorage 키. 패널에서 5안을 다시 고르면 지워서 또 볼 수 있게 한다
export const CHAT_GREET_KEY = "dy_chat_greet";

export type SplashId = (typeof SPLASH_OPTIONS)[number]["id"];
export type GnbId = (typeof GNB_OPTIONS)[number]["id"];
export type LogoId = (typeof LOGO_OPTIONS)[number]["id"];
export type ProcessId = (typeof PROCESS_OPTIONS)[number]["id"];
export type ChatBtnId = (typeof CHAT_BTN_OPTIONS)[number]["id"];
export type ChatCharId = (typeof CHAT_CHAR_OPTIONS)[number]["id"];
export type ChatWinId = (typeof CHAT_WIN_OPTIONS)[number]["id"];

// 모션 항목: 키는 html 의 data-m-<키 점→하이픈> 속성으로 반영된다. on 기본값은 사용자가 확정한 시안 선택 결과를 따른다
export const MOTION_ITEMS = [
    { key: "home.hero", group: "홈", label: "메인 비주얼 제목 + 진행형 인디케이터", on: true },
    { key: "home.header", group: "홈", label: "헤더 배경 전환", on: true },
    { key: "home.products", group: "홈", label: "핵심 제품 카드", on: true },
    { key: "home.stats", group: "홈", label: "숫자로 보는 대연", on: true },
    { key: "about.subvisual", group: "회사소개", label: "서브비주얼 진입 (서브 페이지 공통)", on: true },
    { key: "about.ceo", group: "회사소개", label: "CEO 인사말 핵심 문구", on: true },
    { key: "about.timeline", group: "회사소개", label: "연혁 타임라인", on: true },
    { key: "product.tabs", group: "제품", label: "규격 탭 + 표 전환", on: true },
    { key: "product.finder", group: "제품", label: "사이즈 빠른 찾기", on: true },
    { key: "tech.steps", group: "기술", label: "원스탑 솔루션 단계 흐름", on: true },
    { key: "tech.certs", group: "기술", label: "인증서 갤러리 확대", on: true },
    { key: "tech.qa", group: "기술", label: "품질보증 설비 탭", on: true },
    { key: "contact.map", group: "고객지원", label: "지도 로딩 스켈레톤", on: true },
    { key: "contact.contacts", group: "고객지원", label: "연락처 복사 + 토스트", on: true },
    // 벤치마킹 시안(KUPP·폴리텍·OCI 참고): 패널에서는 모션과 따로 묶어 보여 준다
    { key: "bench.parts", group: "벤치마킹", label: "볼밸브 단면도 번호 + 재질표 연동", on: true },
    { key: "bench.spec", group: "벤치마킹", label: "제품 사양 요약 카드", on: true },
    { key: "bench.grid", group: "벤치마킹", label: "홈 제품 원형 사진 격자", on: true },
    { key: "bench.hero", group: "벤치마킹", label: "홈 통 이미지 + 바로가기 패널 (OCI)", on: true },
    { key: "bench.heads", group: "벤치마킹", label: "홈 섹션 머리 통일 (OCI)", on: true },
    { key: "bench.chat", group: "벤치마킹", label: "검색형 챗봇 (국문)", on: true },
] as const;

export const BENCH_GROUP = "벤치마킹";

export type MotionKey = (typeof MOTION_ITEMS)[number]["key"];

export type DesignState = {
    splash: SplashId;
    gnb: GnbId;
    // 제조 공정도. 기본값이 B안이던 때 저장된 process 값을 이어받지 않도록 키 이름을 flow 로 둔다
    flow: ProcessId;
    // 챗봇 여는 버튼·대화창. 처음 디자인이 기본이던 때 저장된 chatBtn·chatWin 값을 이어받지 않도록 키 이름을 바꿨다
    chatOpen: ChatBtnId;
    chatChar: ChatCharId;
    chatView: ChatWinId;
    motion: Record<MotionKey, boolean>;
};

export const DEFAULT_STATE: DesignState = {
    splash: "a",
    gnb: "a2",
    flow: "floors",
    chatOpen: "phone",
    chatChar: "valve",
    chatView: "combo",
    motion: Object.fromEntries(MOTION_ITEMS.map((m) => [m.key, m.on])) as Record<MotionKey, boolean>,
};

// 모션 키 -> html data 속성 이름 (예: "home.hero" -> "data-m-home-hero")
export function motionAttr(key: MotionKey): string {
    return `data-m-${key.replace(".", "-")}`;
}

function pick<T extends string>(value: unknown, options: readonly Option<T>[], fallback: T): T {
    return options.some((o) => o.id === value) ? (value as T) : fallback;
}

// localStorage 에서 읽은 값은 외부 입력이므로 허용 목록에 있는 값만 받고, 아니면 기본값으로 대체한다
export function parseState(raw: string | null): DesignState {
    if (!raw) return DEFAULT_STATE;
    let data: unknown;
    try {
        data = JSON.parse(raw);
    } catch {
        return DEFAULT_STATE;
    }
    if (typeof data !== "object" || data === null) return DEFAULT_STATE;
    const d = data as Record<string, unknown>;
    const m = typeof d.motion === "object" && d.motion !== null ? (d.motion as Record<string, unknown>) : {};
    return {
        splash: pick(d.splash, SPLASH_OPTIONS, DEFAULT_STATE.splash),
        gnb: pick(d.gnb, GNB_OPTIONS, DEFAULT_STATE.gnb),
        flow: pick(d.flow, PROCESS_OPTIONS, DEFAULT_STATE.flow),
        chatOpen: pick(d.chatOpen, CHAT_BTN_OPTIONS, DEFAULT_STATE.chatOpen),
        chatChar: pick(d.chatChar, CHAT_CHAR_OPTIONS, DEFAULT_STATE.chatChar),
        chatView: pick(d.chatView, CHAT_WIN_OPTIONS, DEFAULT_STATE.chatView),
        motion: Object.fromEntries(
            MOTION_ITEMS.map((item) => [item.key, typeof m[item.key] === "boolean" ? m[item.key] : item.on])
        ) as Record<MotionKey, boolean>,
    };
}

function labelOf<T extends string>(options: readonly Option<T>[], id: T): string {
    return options.find((o) => o.id === id)?.label ?? id;
}

// "선택 결과 복사" 버튼이 클립보드에 넣는 한국어 텍스트
export function formatSelection(state: DesignState): string {
    const motions = MOTION_ITEMS.filter((m) => m.group !== BENCH_GROUP);
    const on = motions.filter((m) => state.motion[m.key]).map((m) => `${m.group} - ${m.label}`);
    const off = motions.filter((m) => !state.motion[m.key]).map((m) => `${m.group} - ${m.label}`);
    const bench = MOTION_ITEMS.filter((m) => m.group === BENCH_GROUP).map((m) => `${m.label}(${state.motion[m.key] ? "켬" : "끔"})`);
    return [
        "[대연 v2 시안 선택 결과]",
        `스플래시: ${labelOf(SPLASH_OPTIONS, state.splash)}`,
        `GNB: ${labelOf(GNB_OPTIONS, state.gnb)}`,
        `제조 공정도: ${labelOf(PROCESS_OPTIONS, state.flow)}`,
        `챗봇 버튼: ${labelOf(CHAT_BTN_OPTIONS, state.chatOpen)}`,
        `챗봇 대화창: ${labelOf(CHAT_WIN_OPTIONS, state.chatView)}`,
        `챗봇 캐릭터: ${labelOf(CHAT_CHAR_OPTIONS, state.chatChar)}`,
        `모션 사용(${on.length}): ${on.length ? on.join(", ") : "없음"}`,
        `모션 미사용(${off.length}): ${off.length ? off.join(", ") : "없음"}`,
        `벤치마킹 시안: ${bench.join(", ")}`,
    ].join("\n");
}
