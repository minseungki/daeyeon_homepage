import { SITE } from "@/config/site";
import type { Lang } from "../i18n";

// 검색형 챗봇(시안)의 답변 데이터. 사이트에 이미 있는 내용만 옮겼다 (출처 페이지를 link 로 함께 보여 준다)
// keys: 이 답변을 찾게 할 낱말. 질문을 붙여 쓴 형태로 비교하므로 띄어쓰기는 상관없다
// 새 답변은 여기에 한 항목만 추가하면 된다. 나중에 Ollama RAG 로 바꿀 때도 이 목록을 문서 조각으로 그대로 쓸 수 있다
export type Entry = {
    id: string;
    q: string;          // 대표 질문 (추천 질문 버튼·관련 질문에 쓰인다)
    keys: string[];
    a: string;
    link?: { label: string; path: string };
};

const c = SITE.company;

export const ENTRIES: Entry[] = [
    {
        id: "valve-pressure",
        q: "PE 볼밸브 사용 압력은 얼마인가요?",
        keys: ["볼밸브", "밸브", "압력", "bar", "사용압력", "PE80", "PE100", "몇바"],
        a: "PE 볼밸브 사용 압력은 가스용 PE80 4bar, PE100 10bar, 수도용 16bar입니다.",
        link: { label: "PE 볼밸브 강도", path: "/product/ball-valve-strength" },
    },
    {
        id: "valve-temp",
        q: "볼밸브 사용 온도 범위는요?",
        keys: ["볼밸브", "밸브", "온도", "영하", "사용온도", "℃", "몇도"],
        a: "PE 볼밸브 사용 온도는 -29℃부터 60℃까지입니다.",
        link: { label: "PE 볼밸브 강도", path: "/product/ball-valve-strength" },
    },
    {
        id: "valve-size",
        q: "볼밸브 규격(사이즈)은 어떻게 되나요?",
        keys: ["볼밸브", "밸브", "규격", "사이즈", "크기", "치수", "mm", "구경", "호칭"],
        a: "PE 볼밸브는 20mm부터 500mm까지 규격별로 생산합니다. 규격별 치수는 주요치수 표에서 확인하실 수 있습니다.",
        link: { label: "PE 볼밸브 치수", path: "/product/ball-valve-dimension" },
    },
    {
        id: "valve-standard",
        q: "볼밸브 제조 기준과 시공 방법은요?",
        keys: ["볼밸브", "밸브", "기준", "규격", "KS", "10933", "시공", "융착", "개폐", "1/4"],
        a: "PE 볼밸브는 KS M ISO 10933 기준으로 제조합니다. 버트 융착이나 전자식(EF) 소켓 융착으로 시공하며, 1/4 Turn으로 열고 닫습니다.",
        link: { label: "PE 볼밸브 강도", path: "/product/ball-valve-strength" },
    },
    {
        id: "ef-spec",
        q: "EF 이음관 재질과 최대 압력은요?",
        keys: ["EF", "전기융착", "전자식", "이음관", "커플링", "재질", "압력", "MDPE", "HDPE", "bar"],
        a: "EF(전기융착) 이음관은 가스용 MDPE, 수도용 HDPE로 만들며, 최대 사용 압력은 가스 10bar, 수도 16bar입니다. 융착은 원터치 자동 설정 방식입니다.",
        link: { label: "EF 이음관 강도", path: "/product/ef-coupling-strength" },
    },
    {
        id: "ef-size",
        q: "EF 이음관 치수는 어디서 보나요?",
        keys: ["EF", "전기융착", "이음관", "커플링", "치수", "사이즈", "규격", "mm", "소켓", "레듀샤", "엘보"],
        a: "EF 이음관은 종류(소켓, 엘보, 티, 레듀샤 등)마다 규격이 달라 주요치수 표에 종류별로 정리해 두었습니다.",
        link: { label: "EF 이음관 치수", path: "/product/ef-coupling-dimension" },
    },
    {
        id: "hf",
        q: "HF(열융착) 이음관은 어떤 종류가 있나요?",
        keys: ["HF", "열융착", "버트", "일반이음관", "엘보", "TEE", "레듀서", "엔드캡", "플랜지", "어댑터"],
        a: "HF(열융착) 일반 이음관은 90° 엘보, 45° 엘보, 엔드캡, 티(TEE), 레듀서, 플랜지 어댑터가 있습니다. 32mm부터 최대 400mm(플랜지 어댑터)까지 규격별 치수표를 제공합니다.",
        link: { label: "HF 이음관 치수", path: "/product/hf-normal-coupling-dimension" },
    },
    {
        id: "first-ef",
        q: "대연은 어떤 회사인가요?",
        keys: ["회사", "대연", "소개", "어떤", "최초", "국산화", "점유율", "설립", "1984"],
        a: "대연은 1984년 설립한 가스·수도용 PE 배관 부속 제조사입니다. 1994년 전기융착(EF) 이음관을 국내 최초로 개발해 국산화했고, 국내 시장의 약 80%를 점유하고 있습니다.",
        link: { label: "회사 소개", path: "/about/index" },
    },
    {
        id: "history",
        q: "주요 연혁을 알려 주세요",
        keys: ["연혁", "역사", "설립", "언제", "년도", "공장", "수출의탑"],
        a: "1984년 설립, 1994년 국내 최초 EF 이음관 개발, 1998년 PE 볼밸브 한국가스안전공사 시험 통과, 2014년 1,000만불 수출의 탑 수상, 2018년 아산공장 이전, 2019년 아산 제2공장을 설립했습니다.",
        link: { label: "회사 연혁", path: "/about/history" },
    },
    {
        id: "cert",
        q: "어떤 인증을 받았나요?",
        keys: ["인증", "인증서", "KS", "ASTM", "ISO", "TUV", "EM", "가스안전공사", "승인"],
        a: "KS(가스용 KS M 3515, 수도용 KS M 3411, KS M ISO 10933·8085 등), ISO 9002·14001, TUV, EM 마크 등 국내외 인증을 받았습니다. 전체 목록과 인증기관은 인증서 페이지에 있습니다.",
        link: { label: "인증서", path: "/tech/certificate" },
    },
    {
        id: "export",
        q: "해외 수출도 하나요?",
        keys: ["수출", "해외", "외국", "미국", "중국", "일본", "호주", "인도", "국가", "거래처", "납품"],
        a: "네. 미국, 중국, 일본, 호주, 인도 등 28개국에 수출하고 있습니다. 국내에서는 도시가스사와 한국수자원공사, 각 지자체 등에 납품합니다.",
        link: { label: "주요 수출업체", path: "/about/export" },
    },
    {
        id: "catalog",
        q: "카탈로그나 승인원을 받을 수 있나요?",
        keys: ["카탈로그", "카다로그", "승인원", "PDF", "자료", "다운로드", "브로슈어", "도면"],
        a: "국문·영문 제품 카탈로그와 국문 승인원을 PDF로 내려받으실 수 있습니다.",
        link: { label: "카다로그 & 승인원", path: "/contact/catalog" },
    },
    {
        id: "quote",
        q: "견적은 어떻게 요청하나요?",
        keys: ["견적", "가격", "단가", "구매", "주문", "발주", "문의", "얼마", "비용", "샘플"],
        a: "가격과 납기는 규격·수량에 따라 달라 이 챗봇에서는 안내하지 않습니다. 문의하기 양식에 제품, 규격, 수량을 남겨 주시면 담당자가 답변드립니다.",
        link: { label: "문의하기", path: "/contact/information" },
    },
    {
        id: "contact",
        q: "전화번호와 이메일을 알려 주세요",
        keys: ["전화", "연락처", "번호", "이메일", "메일", "팩스", "FAX", "연락"],
        a: `전화 ${c.tel}, 팩스 ${c.fax}, 이메일 ${c.email}입니다.`,
        link: { label: "문의하기", path: "/contact/information" },
    },
    {
        id: "location",
        q: "회사 위치가 어디인가요?",
        keys: ["위치", "주소", "어디", "오시는길", "찾아", "공장", "아산", "방문", "지도"],
        a: `${c.address}에 있습니다. 지도는 오시는 길 페이지에서 보실 수 있습니다.`,
        link: { label: "오시는 길", path: "/about/location" },
    },
    {
        id: "quality",
        q: "품질 관리는 어떻게 하나요?",
        keys: ["품질", "검사", "시험", "설비", "품질보증", "QA", "불량", "인장", "내압", "엑스레이", "X-Ray"],
        a: "최대 인장 하중 250Ton 통인장 시험기(국내 PE 밸브·피팅 업체 중 유일), 20~100℃ 열간내압 시험기, 630mm 밸브까지 검사하는 X-Ray 장비로 품질을 확인합니다. 중요 품목은 전수 검사합니다.",
        link: { label: "품질보증 시스템", path: "/tech/quality-assurance-system" },
    },
    {
        id: "manual",
        q: "시공(융착) 방법을 알고 싶어요",
        keys: ["시공", "설치", "융착방법", "매뉴얼", "설명서", "방법", "작업"],
        a: "EF 이음관 시공은 관 절단, 관 청결, 융착면 스크래핑, 이음관과 관 청결, 고정, 융착, 냉각, 검사 순서로 진행합니다. 단계별 주의사항은 사용설명서 페이지에 있습니다.",
        link: { label: "사용설명서", path: "/tech/manual" },
    },
];

// 영문 페이지(/v2/en) 챗봇 답변. 국문과 같은 id·같은 내용을 옮긴 초벌 번역이다 (영문 사이트 문구와 같은 수준)
// 영문 keys 는 낱말 앞부분이 맞으면 잡는다 ("certif" → certificate, certification). 짧은 약어는 다른 낱말 속에서 잡히지 않는다
const EN_ADDRESS = "23, Dosong-ro, Dogo-myeon, Asan-si, Chungcheongnam-do, Korea";
const intl = (n: string) => `+82-${n.replace(/^0/, "")}`;

export const ENTRIES_EN: Entry[] = [
    {
        id: "valve-pressure",
        q: "What is the working pressure of PE ball valves?",
        keys: ["ball valve", "valve", "pressure", "bar", "PE80", "PE100"],
        a: "PE ball valves are rated at 4 bar (PE80) and 10 bar (PE100) for gas, and 16 bar for water.",
        link: { label: "Ball Valve Features", path: "/product/ball-valve-strength" },
    },
    {
        id: "valve-temp",
        q: "What temperature range can the ball valves handle?",
        keys: ["ball valve", "valve", "temperature", "temp", "℃", "cold", "freez"],
        a: "PE ball valves operate from -29℃ to 60℃.",
        link: { label: "Ball Valve Features", path: "/product/ball-valve-strength" },
    },
    {
        id: "valve-size",
        q: "What sizes do the ball valves come in?",
        keys: ["ball valve", "valve", "size", "dimension", "diameter", "mm"],
        a: "PE ball valves are made in sizes from 20mm to 500mm. Dimensions for each size are listed in the dimension tables.",
        link: { label: "Ball Valve Dimensions", path: "/product/ball-valve-dimension" },
    },
    {
        id: "valve-standard",
        q: "What standard are the ball valves made to, and how are they installed?",
        keys: ["ball valve", "valve", "standard", "KS M", "10933", "install", "fusion", "1/4", "turn"],
        a: "PE ball valves are manufactured to KS M ISO 10933. They are installed by butt fusion or electrofusion (EF) socket fusion, and open and close with a 1/4 turn.",
        link: { label: "Ball Valve Features", path: "/product/ball-valve-strength" },
    },
    {
        id: "ef-spec",
        q: "What material and maximum pressure are EF fittings?",
        keys: ["EF", "electrofusion", "material", "pressure", "MDPE", "HDPE", "bar"],
        a: "EF (electrofusion) fittings are made of MDPE for gas and HDPE for water, with a maximum working pressure of 10 bar for gas and 16 bar for water. Fusion uses a one-touch automatic setting.",
        link: { label: "EF Fitting Features", path: "/product/ef-coupling-strength" },
    },
    {
        id: "ef-size",
        q: "Where can I find EF fitting dimensions?",
        keys: ["EF", "electrofusion", "dimension", "size", "mm", "socket", "coupler", "reducer", "elbow"],
        a: "EF fittings come in several types (socket, elbow, tee, reducer and more), and each type has its own dimension table.",
        link: { label: "EF Fitting Dimensions", path: "/product/ef-coupling-dimension" },
    },
    {
        id: "hf",
        q: "What types of HF (butt fusion) fittings do you make?",
        keys: ["HF", "butt", "heat fusion", "elbow", "tee", "reducer", "end cap", "flange", "adapter"],
        a: "HF (butt fusion) fittings include 90° elbows, 45° elbows, end caps, tees, reducers and flange adapters, from 32mm up to 400mm (flange adapters).",
        link: { label: "HF Fitting Dimensions", path: "/product/hf-normal-coupling-dimension" },
    },
    {
        id: "first-ef",
        q: "What kind of company is DAEYOUN?",
        keys: ["company", "daeyoun", "about", "who are", "founded", "1984", "first"],
        a: "DAEYOUN, founded in 1984, manufactures PE pipe fittings for gas and water. In 1994 it developed Korea's first electrofusion (EF) fittings, and it now holds about 80% of the Korean market.",
        link: { label: "About Us", path: "/about/index" },
    },
    {
        id: "history",
        q: "What are the company's key milestones?",
        keys: ["history", "milestone", "founded", "when", "year", "established"],
        a: "Founded in 1984; developed Korea's first EF fittings in 1994; PE ball valves passed Korea Gas Safety Corporation testing in 1998; received the US$10 Million Export Tower award in 2014; moved to the Asan plant in 2018; opened Asan Plant 2 in 2019.",
        link: { label: "History", path: "/about/history" },
    },
    {
        id: "cert",
        q: "What certifications do you have?",
        keys: ["certif", "KS M", "ASTM", "ISO", "TUV", "approved", "accredit"],
        a: "We hold Korean and international certifications including KS (KS M 3515 for gas, KS M 3411 for water, KS M ISO 10933 and 8085), ISO 9002 and 14001, TUV and the EM mark. The full list is on the Certificates page.",
        link: { label: "Certificates", path: "/tech/certificate" },
    },
    {
        id: "export",
        q: "Do you export overseas?",
        keys: ["export", "overseas", "abroad", "international", "USA", "America", "China", "Japan", "Australia", "India", "countr", "distribut"],
        a: "Yes. We export to 28 countries, including the United States, China, Japan, Australia and India. In Korea, we supply city gas companies, K-water and local governments.",
        link: { label: "Export Partners", path: "/about/export" },
    },
    {
        id: "catalog",
        q: "Can I get a catalog or approval documents?",
        keys: ["catalog", "catalogue", "brochure", "PDF", "download", "approval", "drawing", "document"],
        a: "Product catalogs (Korean and English) and approval documents (Korean) are available as PDF downloads.",
        link: { label: "Catalogs & Approvals", path: "/contact/catalog" },
    },
    {
        id: "quote",
        q: "How do I request a quote?",
        keys: ["quot", "price", "pricing", "cost", "order", "purchase", "buy", "sample", "how much"],
        a: "Prices and lead times depend on size and quantity, so this chatbot does not quote them. Send us the product, size and quantity through the contact form and our team will reply.",
        link: { label: "Contact Information", path: "/contact/information" },
    },
    {
        id: "contact",
        q: "What are your phone number and email?",
        keys: ["phone", "telephone", "call", "email", "e-mail", "fax", "contact"],
        a: `Phone ${intl(c.tel)}, fax ${intl(c.fax)}, email ${c.email}.`,
        link: { label: "Contact Information", path: "/contact/information" },
    },
    {
        id: "location",
        q: "Where is the company located?",
        keys: ["location", "locat", "address", "where", "visit", "map", "Asan", "direction", "factory"],
        a: `We are at ${EN_ADDRESS}. A map is on the Location page.`,
        link: { label: "Location", path: "/about/location" },
    },
    {
        id: "quality",
        q: "How do you manage quality?",
        keys: ["quality", "inspect", "test", "QA", "defect", "tensile", "x-ray", "xray"],
        a: "We test with a 250-ton full-tensile testing machine (the only one among Korean PE valve and fitting makers), a 20–100℃ hot hydrostatic pressure tester, and X-ray equipment that inspects valves up to 630mm. Critical items are 100% inspected.",
        link: { label: "Quality Assurance", path: "/tech/quality-assurance-system" },
    },
    {
        id: "manual",
        q: "How do I install (fuse) the fittings?",
        keys: ["install", "manual", "guide", "how to", "procedure", "weld", "fusion method"],
        a: "EF fitting installation goes in this order: cut the pipe, clean the pipe, scrape the fusion zone, clean the fitting and pipe, clamp, fuse, cool and inspect. Precautions for each step are on the User Manual page.",
        link: { label: "User Manual", path: "/tech/manual" },
    },
];

export const entriesFor = (lang: Lang) => (lang === "en" ? ENTRIES_EN : ENTRIES);
