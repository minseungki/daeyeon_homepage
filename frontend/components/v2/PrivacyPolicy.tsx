import { SITE } from "@/config/site";
import type { Lang } from "./i18n";

// 개인정보처리방침 (간단본). 문의 폼으로 받는 정보만 다룬다
// 회사에서 정해 줘야 하는 값은 TBD 로 두었다. 확정되면 아래 POLICY 값만 바꾸면 국문·영문에 함께 반영된다
const TBD = { ko: "(확정 예정)", en: "(to be confirmed)" };

const POLICY = {
    officerName: "",      // 개인정보 보호책임자 성명
    officerTitle: "",     // 직책
    officerDept: "",      // 담당 부서
    officerTel: SITE.company.tel,
    officerEmail: "",     // 책임자 이메일 (없으면 대표 메일)
    retention: "",        // 보유 기간 예: "문의 처리 완료 후 1년"
    processor: "",        // 문의 폼 전송을 맡기는 업체 (없으면 비움)
    effectiveDate: "",    // 시행일 예: "2027년 1월 1일"
};

const val = (v: string, lang: Lang) => v || TBD[lang];

export default function PrivacyPolicy({ lang = "ko" }: { lang?: Lang }) {
    const en = lang === "en";
    const name = en ? "DAEYOUN Co., Ltd." : SITE.company.name;
    const p = POLICY;

    return (
        <article className="v2-privacy">
            <p className="v2-privacy-lead">
                {en
                    ? `${name} ("the Company") values your privacy and handles personal information in accordance with the Personal Information Protection Act of Korea.`
                    : `${name}(이하 "회사")는 「개인정보 보호법」에 따라 이용자의 개인정보를 보호하고, 관련 고충을 원활하게 처리하기 위하여 다음과 같이 개인정보처리방침을 둡니다.`}
            </p>

            <section>
                <h2>{en ? "1. Information We Collect" : "1. 수집하는 개인정보 항목"}</h2>
                <ul>
                    <li>{en ? "Required: name, company, email address" : "필수: 이름, 회사명, 이메일"}</li>
                    <li>{en ? "Optional: phone number, inquiry details" : "선택: 연락처, 문의 내용"}</li>
                    <li>{en ? "Collected only when you submit the inquiry form on this website." : "홈페이지의 문의하기 양식을 작성해 보낼 때에만 수집합니다."}</li>
                </ul>
            </section>

            <section>
                <h2>{en ? "2. Purpose of Use" : "2. 수집·이용 목적"}</h2>
                <p>{en ? "To reply to product inquiries and quote requests." : "제품 문의 및 견적 요청에 대한 답변과 상담을 위해서만 이용합니다."}</p>
            </section>

            <section>
                <h2>{en ? "3. Retention Period" : "3. 보유 및 이용 기간"}</h2>
                <p>
                    {en ? "Retention: " : "보유 기간: "}{val(p.retention, lang)}.
                    {en ? " After this period the information is destroyed without delay, unless retention is required by law." : " 기간이 지나면 지체 없이 파기하며, 다른 법령에서 보관을 정한 경우에는 그 기간 동안 보관합니다."}
                </p>
            </section>

            <section>
                <h2>{en ? "4. Disclosure and Outsourcing" : "4. 제3자 제공 및 처리 위탁"}</h2>
                <p>{en ? "We do not provide your personal information to third parties without your consent." : "회사는 이용자의 동의 없이 개인정보를 제3자에게 제공하지 않습니다."}</p>
                <p>{en ? "Outsourced processing (inquiry form delivery): " : "처리 위탁(문의 양식 전송): "}{val(p.processor, lang)}</p>
            </section>

            <section>
                <h2>{en ? "5. Destruction" : "5. 파기 절차 및 방법"}</h2>
                <p>{en ? "Electronic files are deleted so they cannot be recovered, and printed records are shredded." : "전자 파일은 복구할 수 없는 방법으로 삭제하고, 출력물은 분쇄하여 파기합니다."}</p>
            </section>

            <section>
                <h2>{en ? "6. Your Rights" : "6. 이용자의 권리"}</h2>
                <p>{en ? "You may request access to, correction of, deletion of, or suspension of processing of your personal information at any time by contacting the officer below." : "이용자는 언제든지 아래 담당자에게 개인정보 열람, 정정, 삭제, 처리정지를 요구할 수 있으며, 회사는 지체 없이 조치합니다."}</p>
            </section>

            <section>
                <h2>{en ? "7. Cookies and External Services" : "7. 쿠키 및 외부 서비스"}</h2>
                <p>{en ? "This website does not use its own cookies. Embedded services (YouTube video, Kakao Map) may set their own cookies under their respective policies." : "이 홈페이지는 자체 쿠키를 사용하지 않습니다. 다만 페이지에 포함된 유튜브 영상과 카카오 지도는 각 서비스의 정책에 따라 쿠키를 사용할 수 있습니다."}</p>
            </section>

            <section>
                <h2>{en ? "8. Privacy Officer" : "8. 개인정보 보호책임자"}</h2>
                <dl className="v2-privacy-officer">
                    <div><dt>{en ? "Name" : "성명"}</dt><dd>{val(p.officerName, lang)}</dd></div>
                    <div><dt>{en ? "Title" : "직책"}</dt><dd>{val(p.officerTitle, lang)}</dd></div>
                    <div><dt>{en ? "Department" : "담당 부서"}</dt><dd>{val(p.officerDept, lang)}</dd></div>
                    <div><dt>{en ? "Phone" : "전화"}</dt><dd>{p.officerTel}</dd></div>
                    <div><dt>{en ? "Email" : "이메일"}</dt><dd>{val(p.officerEmail, lang)}</dd></div>
                </dl>
            </section>

            <section>
                <h2>{en ? "9. Remedies" : "9. 권익침해 구제방법"}</h2>
                <ul>
                    <li>{en ? "Personal Information Infringement Report Center: 118 (privacy.kisa.or.kr)" : "개인정보침해신고센터: (국번없이) 118 (privacy.kisa.or.kr)"}</li>
                    <li>{en ? "Personal Information Dispute Mediation Committee: 1833-6972 (www.kopico.go.kr)" : "개인정보분쟁조정위원회: 1833-6972 (www.kopico.go.kr)"}</li>
                    <li>{en ? "Supreme Prosecutors' Office Cyber Investigation: 1301 (www.spo.go.kr)" : "대검찰청 사이버수사과: (국번없이) 1301 (www.spo.go.kr)"}</li>
                    <li>{en ? "Korean National Police Agency Cyber Bureau: 182 (ecrm.police.go.kr)" : "경찰청 사이버수사국: (국번없이) 182 (ecrm.police.go.kr)"}</li>
                </ul>
            </section>

            <section>
                <h2>{en ? "10. Effective Date" : "10. 시행일"}</h2>
                <p>{en ? "This policy is effective from " : "이 개인정보처리방침은 "}{val(p.effectiveDate, lang)}{en ? "." : "부터 적용됩니다."}</p>
            </section>
        </article>
    );
}
