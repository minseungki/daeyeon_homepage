// 대연 v2 챗봇 API: 브라우저 검색이 못 찾은 질문을 Ollama(로컬 모델)로 해석해 제품·규격·주제로 돌려준다
// 답의 숫자는 여기서 만들지 않는다. 챗봇이 받은 제품 id·규격으로 사이트 치수표(spec-tables.json)·답변(knowledge.ts)에서 꺼낸다
// 의존성 없음 (Node 18+). 설치 방법은 README.md
import http from "node:http";

const PORT = Number(process.env.PORT || 18100);
const OLLAMA = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const MODEL = process.env.CHAT_MODEL || "qwen2.5:3b";
const ALLOWED_ORIGINS = new Set([
    "https://minseungki.github.io",
    "http://localhost:3000",
    "http://localhost:8766",
]);
const MAX_QUESTION = 200;
const MAX_INFLIGHT = 3;       // 모델은 한 번에 하나씩 답하므로 줄이 길어지면 바로 거절한다
const OLLAMA_TIMEOUT_MS = 15000;

// 챗봇의 제품 id (frontend/components/v2/chat/specs.ts PRODUCTS) 와 답변 id (knowledge.ts ENTRIES).
// 바뀌면 여기도 같이 고친다
const PRODUCTS = {
    "bv-nopurge": "PE 볼밸브 노퍼지", "bv-1purge": "PE 볼밸브 1퍼지", "bv-2purge": "PE 볼밸브 2퍼지",
    "bv-short": "PE 볼밸브 꼬마(숏)", "bv-std": "PE 볼밸브(종류 모름)",
    "ef-tapping": "EF 서비스티(탭핑티)", "ef-stopper": "EF 스톱퍼 새들", "ef-combination": "EF 조합형",
    "ef-socket": "EF 소켓(커플러)", "ef-elbow90": "EF 90도 엘보", "ef-elbow45": "EF 45도 엘보",
    "ef-reducer": "EF 레듀셔(관경이 다른 두 관 연결)", "ef-endcap": "EF 엔드캡(관 끝 막음)", "ef-tee": "EF 티",
    "hf-elbow90": "HF 90도 엘보", "hf-elbow45": "HF 45도 엘보", "hf-reducer": "HF 레듀셔(관경이 다른 두 관 연결)",
    "hf-endcap": "HF 엔드캡(관 끝 막음)", "hf-flange": "HF 플랜지 어댑터", "hf-tee": "HF 티",
};
const TOPICS = {
    "valve-pressure": "볼밸브 사용 압력", "valve-temp": "볼밸브 사용 온도", "valve-standard": "볼밸브 제조 기준·시공",
    "ef-spec": "EF 이음관 재질·압력", "hf": "HF(열융착) 이음관 종류", "first-ef": "회사 소개",
    "history": "연혁", "cert": "인증", "export": "해외 수출", "catalog": "카탈로그·승인원",
    "quote": "견적·가격 문의", "contact": "전화·이메일", "location": "회사 위치·찾아오는 길",
    "quality": "품질 관리", "manual": "시공(융착) 방법",
};

const SYSTEM = `너는 PE 배관 부품 제조사 대연의 홈페이지 챗봇이 받은 질문을 분류한다. 답을 쓰지 말고 JSON만 낸다.
- product: 질문이 아래 제품의 치수·규격을 묻는 경우 그 id. 아니면 "none".
${Object.entries(PRODUCTS).map(([k, v]) => `  ${k}: ${v}`).join("\n")}
- size: 질문에 나온 관경. "40mm", "2인치", "30A"처럼 숫자와 단위로. 관경이 두 개면 "110x63". 한글 숫자(사십)는 아라비아 숫자로. 없으면 "".
- topic: 치수가 아닌 일반 질문이면 아래 주제 id. 해당 없으면 "none".
${Object.entries(TOPICS).map(([k, v]) => `  ${k}: ${v}`).join("\n")}
판단 힌트:
- "전기", "전기융착", "전기로 녹여" → EF 제품. "열", "열융착", "맞대기", "버트" → HF 제품.
- 같은 관경 두 관을 잇는 것 = 소켓(커플러). 관경이 다른 두 관 = 레듀셔. 관 끝을 막는 것 = 엔드캡. 세 갈래 = 티.
- 미리, 밀리, 파이 = mm. 예: "사십 미리" → "40mm", "육십삼파이" → "63mm".
예시:
- "전기로 붙이는 커플링 오십파이" → {"product":"ef-socket","size":"50mm","topic":"none"}
- "맞대기로 막는 캡 110" → {"product":"hf-endcap","size":"110","topic":"none"}
- "공장 견학 가능한가요 위치가" → {"product":"none","size":"","topic":"location"}`;

// Ollama 구조화 출력: 이 모양과 목록 밖의 값은 나오지 않는다
const SCHEMA = {
    type: "object",
    properties: {
        product: { type: "string", enum: [...Object.keys(PRODUCTS), "none"] },
        size: { type: "string" },
        topic: { type: "string", enum: [...Object.keys(TOPICS), "none"] },
    },
    required: ["product", "size", "topic"],
};

// 작은 모델이 EF·HF 를 자주 바꿔 고른다. 질문에 계열을 가리키는 말이 분명하면 같은 이름의 다른 계열 제품으로 바로잡는다
const FAMILY_WORDS = { ef: /전기|\bef\b|electr/i, hf: /열융착|열로|열판|맞대기|버트|\bhf\b|butt|heat/i };
// 볼밸브 종류는 퍼지 수·꼬마 낱말로 정한다 (모델이 1퍼지·꼬마를 2퍼지로 자주 고른다)
const VALVE_WORDS = [
    ["bv-short", /꼬마|숏|short/i],
    ["bv-nopurge", /노퍼지|퍼지\s*없|no\s*purge/i],
    ["bv-1purge", /1\s*퍼지|원퍼지|퍼지\s*(하나|한\s*개|1)|(one|single|1)\s*purge/i],
    ["bv-2purge", /2\s*퍼지|투퍼지|퍼지\s*(둘|두\s*개|2)|(two|double|2)\s*purge/i],
];
function fixProduct(q, product) {
    if (/커플러|커플링|소켓|coupler|coupling|socket/i.test(q)) return "ef-socket";
    if (product?.startsWith("bv-") || /밸브|valve/i.test(q)) {
        const hit = VALVE_WORDS.find(([, re]) => re.test(q));
        if (hit) return hit[0];
    }
    if (!product || product.startsWith("bv-")) return product;
    const want = Object.keys(FAMILY_WORDS).filter((f) => FAMILY_WORDS[f].test(q));
    if (want.length !== 1 || product.startsWith(want[0] + "-")) return product;
    // 플랜지 어댑터는 HF 만 있다. 플랜지라고 하지 않았는데 전기(EF)로 잇는 것이면 소켓이다
    if (product === "hf-flange" && want[0] === "ef" && !/플랜지|flange/i.test(q)) return "ef-socket";
    const swapped = want[0] + product.slice(2);
    return swapped in PRODUCTS ? swapped : product;
}

// 관경이 두 개면 큰 쪽을 앞에 둔다 (치수표가 "160×110" 꼴이다). "160에서 110" 을 모델이 "110x160" 으로 뒤집어 내는 일이 있다
function fixSize(size) {
    const m = size.match(/^(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)(.*)$/i);
    return m && Number(m[1]) < Number(m[2]) ? `${m[2]}x${m[1]}${m[3]}` : size;
}

async function classify(q, timeoutMs = OLLAMA_TIMEOUT_MS) {
    const res = await fetch(`${OLLAMA}/api/chat`, {
        method: "POST",
        signal: AbortSignal.timeout(timeoutMs),
        body: JSON.stringify({
            model: MODEL,
            stream: false,
            format: SCHEMA,
            options: { temperature: 0, num_ctx: 2048 },
            messages: [{ role: "system", content: SYSTEM }, { role: "user", content: q }],
        }),
    });
    if (!res.ok) throw new Error(`ollama ${res.status}`);
    const out = JSON.parse((await res.json()).message.content);
    const size = String(out.size || "").trim().slice(0, 20);
    return {
        product: fixProduct(q, out.product in PRODUCTS ? out.product : null),
        size: /\d/.test(size) ? fixSize(size) : "",
        topic: out.topic in TOPICS ? out.topic : null,
    };
}

function send(res, status, body, origin) {
    const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", Vary: "Origin" };
    if (origin) {
        headers["Access-Control-Allow-Origin"] = origin;
        headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
        headers["Access-Control-Allow-Headers"] = "Content-Type";
        headers["Access-Control-Max-Age"] = "86400";
    }
    res.writeHead(status, headers);
    res.end(body === null ? undefined : JSON.stringify(body));
}

let inflight = 0;

const server = http.createServer((req, res) => {
    const origin = ALLOWED_ORIGINS.has(req.headers.origin) ? req.headers.origin : null;
    if (req.url !== "/ask") return send(res, 404, { error: "not_found" }, origin);
    if (!origin) return send(res, 403, { error: "origin" }, null);
    if (req.method === "OPTIONS") return send(res, 204, null, origin);
    if (req.method !== "POST") return send(res, 405, { error: "method" }, origin);

    let raw = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
        raw += chunk;
        if (raw.length > 2048) req.destroy();
    });
    req.on("end", async () => {
        let q;
        try {
            q = String(JSON.parse(raw).q || "").trim();
        } catch {
            return send(res, 400, { error: "body" }, origin);
        }
        if (!q || q.length > MAX_QUESTION) return send(res, 400, { error: "length" }, origin);
        if (inflight >= MAX_INFLIGHT) return send(res, 503, { error: "busy" }, origin);
        inflight++;
        const started = Date.now();
        try {
            const out = await classify(q);
            // 질문 내용은 남기지 않는다 (시간·결과만)
            console.log(`ok ${Date.now() - started}ms len=${q.length} ${out.product ?? "-"} ${out.size || "-"} ${out.topic ?? "-"}`);
            send(res, 200, out, origin);
        } catch (e) {
            console.log(`fail ${Date.now() - started}ms ${e.message}`);
            send(res, 502, { error: "model" }, origin);
        } finally {
            inflight--;
        }
    });
});

server.listen(PORT, "127.0.0.1", () => {
    console.log(`daeyeon-chat-api on 127.0.0.1:${PORT} (${MODEL})`);
    // 첫 질문이 모델 올리는 시간(20초 넘게)을 기다리지 않게 미리 한 번 부른다
    classify("볼밸브 63mm", 120000).then(() => console.log("model warm"), (e) => console.log(`warm fail ${e.message}`));
});
