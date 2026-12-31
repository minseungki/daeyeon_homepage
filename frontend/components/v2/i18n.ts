import { navGroups, type NavGroup } from "@/components/Nav";

// v2 국문(/v2/ko)·영문(/v2/en) 공통 문구. 영문은 화면 모양 확인용 초벌 번역이다
export type Lang = "ko" | "en";

export const PREFIX: Record<Lang, string> = { ko: "/v2/ko", en: "/v2/en" };

// 영문 메뉴: 경로는 국문 navGroups 와 같고 이름만 바꾼다
const EN_LABELS = [
    ["About Us", "CEO Message", "History", "Organization", "Export Partners", "Location"],
    ["Ball Valve Features", "Ball Valve Dimensions", "EF Fitting Features", "EF Fitting Dimensions", "HF Fitting Dimensions"],
    ["Production System", "Quality Assurance", "Certificates", "User Manual"],
    ["Contact Information", "Catalogs & Approvals"],
];

export const NAV_GROUPS: Record<Lang, NavGroup[]> = {
    ko: navGroups,
    en: navGroups.map((g, i) => ({ ...g, items: g.items.map((it, j) => ({ ...it, label: EN_LABELS[i][j] })) })),
};

export const UI = {
    ko: {
        menuDesc: ["회사와 사람, 걸어온 길", "PE 볼밸브와 이음관 규격", "생산부터 인증까지", "문의와 자료 받기"],
        quote: "견적 문의",
        catalogCta: "제품 카다로그",
        catalogCtaSub: "PDF 받기 →",
        menuOpen: "메뉴 열기",
        menuClose: "메뉴 닫기",
        home: "대연 홈으로",
        mainNav: "주 메뉴",
        splash: "대연 시작 화면",
        tagline: "세상을 이어주는 기업",
        skip: "건너뛰기",
        langGroup: "언어 선택 / Language",
    },
    en: {
        menuDesc: ["Our company, people and history", "PE ball valves and fitting specs", "From production to certification", "Inquiries and downloads"],
        quote: "Request a Quote",
        catalogCta: "Product Catalog",
        catalogCtaSub: "Download PDF →",
        menuOpen: "Open menu",
        menuClose: "Close menu",
        home: "DAEYOUN home",
        mainNav: "Main menu",
        splash: "DAEYOUN intro",
        tagline: "Connecting the World",
        skip: "Skip",
        langGroup: "Language / 언어 선택",
    },
} as const;
