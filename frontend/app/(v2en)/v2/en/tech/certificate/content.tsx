// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/tech/certificate/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import PageShell from "@/components/DefaultPageShell";
import { asset, stylesheet } from "@/lib/asset";

export const metadata: Metadata = buildSeoByPath("/tech/certificate", {
    title: "Certificates",
    description: "Domestic and international certificates, including KS and ASTM, held by DAEYOUN PE ball valves and fittings.",
});

const certImages = [
    { img: "01", label: "KS Certification" },
    { img: "02", label: "KS Certification" },
    { img: "03", label: "ASTM (USA)" },
    { img: "04", label: "Quality Management\n(ISO 9001)" },
    { img: "05", label: "Environmental Management\n(ISO 14001)" },
    { img: "06", label: "CE Marking\n(Europe)" },
    { img: "07", label: "TUV EN\nEurope (EN 1555-4)" },
    { img: "08", label: "TUV EN\nEurope (EN 12201-4)" },
    { img: "09", label: "Corporate R&D Center" },
    { img: "10", label: "World Class Product" },
    { img: "11", label: "Innovative SME\n(INNO-BIZ)" },
    { img: "12", label: "Venture Company" },
    { img: "13", label: "Materials, Parts &\nEquipment Specialist" },
    { img: "14", label: "Smart Factory Level" },
];

const certTableRows: { no: number; category: string; categoryRowspan?: number; std: string; name: string; org: string; note: string }[] = [
    { no:  1, category: "Korea", categoryRowspan: 6,  std: "KS M ISO 10933",       name: "KS PE valves for gas piping",                                  org: "Korean Standards Association",                   note: "" },
    { no:  2, category: "",                          std: "KS M ISO 8085-2",      name: "KS PE fittings for gas - Part 2: Spigot fittings",              org: "Korean Standards Association",                   note: "" },
    { no:  3, category: "",                          std: "KS M ISO 8085-3",      name: "KS PE fittings for gas - Part 3: Electrofusion fittings",            org: "Korean Standards Association",                   note: "" },
    { no:  4, category: "",                          std: "KS M 3513",            name: "KS fittings for PE gas pipes",                                       org: "Korean Standards Association",                   note: "" },
    { no:  5, category: "",                          std: "KS M 3408-3",          name: "KS plastic piping for water - PE - Part 3: Fittings",          org: "Korean Standards Association",                   note: "" },
    { no:  6, category: "",                          std: "KC",                   name: "KC hygiene safety certificate - PE fittings for water",                     org: "Korea Water Technology Certification",               note: "" },
    { no:  7, category: "Global", categoryRowspan: 7,  std: "EN 1555-4",            name: "Type test  Gas  ball valve",                                            org: "TUV",                            note: "" },
    { no:  8, category: "",                          std: "EN12201-4",            name: "Type test  Water  ball valve",                                          org: "TUV",                            note: "" },
    { no:  9, category: "",                          std: "EN 1555-4",            name: "CE safety certificate  Gas  ball valve",                                org: "TUV",                            note: "" },
    { no: 10, category: "",                          std: "EN12201-3",            name: "WRAS  Water EF Fitting",                                                org: "WRAS/ UK",                       note: "" },
    { no: 11, category: "",                          std: "ASME B16.40",          name: "Gas  ball valve",                                                       org: "TUV",                            note: "" },
    { no: 12, category: "",                          std: "GB/T 15558.3-2008",    name: "Type test report",                                                   org: "China National Chemical Building Materials Testing Center",   note: "" },
    { no: 13, category: "",                          std: "GB/T 15558.3-2008",    name: "Special equipment type test certificate",                                                org: "China National Chemical Building Materials Testing Center",   note: "" },
    { no: 14, category: "Common", categoryRowspan: 11, std: "ISO 9001:2015",        name: "Quality management system (KS Q ISO 9001:2015 / ISO 9001:2015)",                   org: "Korea Gas Safety Corporation",               note: "" },
    { no: 15, category: "",                          std: "ISO 14001:2015",       name: "Environmental management system (KS I ISO 14001:2015 / ISO 14001:2015)",                 org: "Korea Gas Safety Corporation",               note: "" },
    { no: 16, category: "",                          std: "EN 1555-3",            name: "Type test  Gas  EF Fitting",                                            org: "TUV",                            note: "" },
    { no: 17, category: "",                          std: "-",                    name: "World Class Product certificate",                                                    org: "Ministry of Trade, Industry and Energy",                 note: "" },
    { no: 18, category: "",                          std: "-",                    name: "Corporate R&D center certificate",                                                 org: "KOITA",           note: "" },
    { no: 19, category: "",                          std: "-",                    name: "Innovative SME (Inno-Biz) certificate",                                  org: "Small and Medium Business Administration",                     note: "" },
    { no: 20, category: "",                          std: "-",                    name: "Venture company certificate",                                                       org: "KIBO",                   note: "" },
    { no: 21, category: "",                          std: "-",                    name: "Gas appliance manufacturing license",                                               org: "Asan City, Chungcheongnam-do",                note: "" },
    { no: 22, category: "",                          std: "-",                    name: "Materials, parts & equipment specialist certificate",                                       org: "KEIT",         note: "" },
    { no: 23, category: "",                          std: "-",                    name: "Smart factory level certificate",                                                 org: "SRCB",                           note: "Level 1" },
    { no: 24, category: "",                          std: "-",                    name: "Root industry company certificate",                                                       org: "Korea Root Industry Center",           note: "" },
];

export default function TechCertificatePage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("tech.css")}/>

            <PageShell subVisual={{
                title: "Certificates",
                message: "We put our promise to customers first and strive to make only the best products.",
                pageClass: "tech"
            }}>
                {/* 인증서 갤러리 */}
                <section className="tech-section">
                    <div className="txt-title-bar">Certificates</div>
                    <div className="cert-grid">
                        {certImages.map((c) => (
                            <div className="cert-card" key={c.img}>
                                <img loading="lazy" decoding="async"
                                    src={asset(`img/tech/certificate_img_${c.img}.jpg`)}
                                    alt={c.label.replace("\n", " ")}
                                />
                                <span>{c.label.split("\n").map((line, i) => (
                                    i === 0 ? line : <><br key={i}/>{line}</>
                                ))}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 인증서 리스트 테이블 */}
                <section className="tech-section">
                    <div className="txt-title-bar">Domestic and International Certificates</div>
                    <div className="qa-table-wrap">
                        <table className="qa-table">
                            <thead>
                                <tr>
                                    <th>NO</th>
                                    <th>Category</th>
                                    <th>Standard</th>
                                    <th>Certificate</th>
                                    <th>Issued by</th>
                                    <th>Note</th>
                                </tr>
                            </thead>
                            <tbody>
                                {certTableRows.map((row) => (
                                    <tr key={row.no}>
                                        <td>{row.no}</td>
                                        {row.categoryRowspan ? (
                                            <td rowSpan={row.categoryRowspan}>{row.category}</td>
                                        ) : null}
                                        <td>{row.std}</td>
                                        <td style={{ textAlign: "left" }}>{row.name}</td>
                                        <td>{row.org}</td>
                                        <td>{row.note}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </PageShell>
        </>
    );
}
