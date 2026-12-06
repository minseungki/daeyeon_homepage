import type { Lang } from "../i18n";
import { entriesFor, type Entry } from "./knowledge";

// 서버 없이 브라우저에서 도는 검색: 질문에 들어 있는 핵심 낱말(keys)과 대표 질문의 두 글자 조각이 얼마나 겹치는지로 점수를 매긴다
// 띄어쓰기·문장부호·대소문자는 무시한다 ("볼 밸브 압력?" = "볼밸브압력")
// 영문은 낱말 앞부분이 맞을 때만 낱말이 들어 있다고 본다 ("ef" 가 "before" 속에서 잡히지 않게)
const norm = (s: string) => s.toLowerCase().replace(/[\s\p{P}\p{S}]/gu, "");
const words = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9℃/]+/g, " ")}`;

const bigrams = (s: string) => {
    const out = new Set<string>();
    for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2));
    return out;
};

const buildIndex = (lang: Lang) => entriesFor(lang).map((e) => ({
    entry: e,
    keys: lang === "en" ? e.keys.map((k) => words(k).trimEnd()).filter((k) => k.trim()) : e.keys.map(norm).filter(Boolean),
    grams: bigrams(norm(e.q)),
}));
const INDEX = { ko: buildIndex("ko"), en: buildIndex("en") };

export type Hit = { entry: Entry; score: number };

export function search(query: string, lang: Lang = "ko", limit = 3): Hit[] {
    const q = norm(query);
    if (q.length < 2) return [];
    const qw = words(query);
    const qg = bigrams(q);
    return INDEX[lang]
        .map(({ entry, keys, grams }) => {
            // 낱말이 통째로 들어 있으면 긴 낱말일수록 높게 친다
            let score = keys.reduce((sum, k) => {
                const has = lang === "en" ? qw.includes(k) : q.includes(k);
                return has ? sum + 1 + k.trim().replace(/\s/g, "").length * 0.25 : sum;
            }, 0);
            let overlap = 0;
            qg.forEach((g) => {
                if (grams.has(g)) overlap++;
            });
            score += qg.size ? (overlap / qg.size) * 1.5 : 0;
            return { entry, score };
        })
        .filter((h) => h.score >= 1.5)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
}
