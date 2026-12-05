// v1 국문 본문을 영문 초벌 번역으로 옮긴 사본 (화면 모양 확인용). 원본: app/(views)/v1/product/ef-coupling-dimension/page.tsx
import type { Metadata } from "next";
import { buildSeoByPath } from "@/lib/seo";
import PageShell from "@/components/DefaultPageShell";
import ProductSection, { SectionType } from "@/components/ProductSection";
import { stylesheet } from "@/lib/asset";
import { config } from "@/app/(views)/v1/product/ef-coupling-dimension/table";

export const metadata: Metadata = buildSeoByPath("/product/ef-coupling-dimension", {
    title: "EF Fitting Dimensions",
    description: "Dimension tables of DAEYOUN electrofusion fittings: sockets, elbows, reducers, tees, end caps, tapping tees and saddles.",
});

export default function ProductEfCouplingDimensionPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("product.css")}/>

            <PageShell subVisual={{
                title: "EF Fitting Dimensions",
                message: "We put our promise to customers first and strive to make only the best products.",
                pageClass: "product"
            }}>
                <ProductSection
                    title="EF Sockets & Combination Couplers"
                    subSections={[
                        {
                            type: SectionType.DEFAULT,
                            title: "EF Socket",
                            imgSrc: "img/product/ef_02_img_01.jpg",
                            items: [
                                {caption: "KS / ISO EF Coupler Dimensional Table (Korea)", tableConfig: {header: config.header.ab, body: config.efSocket.kr}},
                                {caption: "ASTM EF Coupler Dimensional Table (USA)", tableConfig: {header: config.header.ab, body: config.efSocket.us}},
                                {caption: "JIS EF Coupler Dimensional Table (Japan)", tableConfig: {header: config.header.ab, body: config.efSocket.jp}},
                            ],
                        },
                        {
                            type: SectionType.DEFAULT,
                            title: "EF Combination Coupler",
                            imgSrc: "img/product/ef_02_img_02.jpg",
                            items: [
                                {caption: "KS / ISO EF Combination Coupler Dimensional Table (Korea)", tableConfig: {header: config.header.ab, body: config.efCombination}},
                            ]
                        }
                    ]}
                />

                <ProductSection
                    title="Elbows"
                    subSections={[
                        {
                            type: SectionType.DEFAULT,
                            title: "E/F 90° Elbow",
                            imgSrc: "img/product/ef_02_img_03.jpg",
                            items: [
                                {caption: "KS / ISO EF 90° Elbow Dimensional Table (Korea)", tableConfig: {header: config.header.ab, body: config.elbow90.kr}},
                                {caption: "ASTM EF 90° Elbow Dimensional Table (USA)", tableConfig: {header: config.header.ab, body: config.elbow90.us}},
                                {caption: "JIS EF 90° Elbow Dimensional Table (Japan)", tableConfig: {header: config.header.ab, body: config.elbow90.jp}},
                            ],
                        },
                        {
                            type: SectionType.DEFAULT,
                            title: "E/F 45° Elbow",
                            imgSrc: "img/product/ef_02_img_04.jpg",
                            items: [
                                {caption: "KS / ISO EF 45° Elbow Dimensional Table (Korea)", tableConfig: {header: config.header.ab, body: config.elbow45.kr}},
                                {caption: "ASTM EF 45° Elbow Dimensional Table (USA)", tableConfig: {header: config.header.ab, body: config.elbow45.us}},
                                {caption: "JIS EF 45° Elbow Dimensional Table (Japan)", tableConfig: {header: config.header.ab, body: config.elbow45.jp}},
                            ]
                        }
                    ]}
                />

                <ProductSection
                    title="Reducers"
                    subSections={[
                        {
                            type: SectionType.MULTI,
                            imgSrc: "img/product/ef_02_img_05.jpg",
                            items: [
                                {caption: "KS / ISO EF Reducer Dimensional Table (Korea)", isManyTable: true, tableConfig: {header: config.header.abc, body: config.reducer.kr}},
                                {caption: "ASTM EF Reducer Dimensional Table (USA)", tableConfig: {header: config.header.abc, body: config.reducer.us}},
                            ],
                        }
                    ]}
                />

                <ProductSection
                    title="End Caps"
                    subSections={[
                        {
                            type: SectionType.HALF,
                            imgSrc: "img/product/ef_02_img_06.jpg",
                            items: [
                                {caption: "KS / ISO EF End Cap Dimensional Table (Korea)", tableConfig: {header: config.header.ab, body: config.endCap.kr}},
                                {caption: "ASTM EF End Cap Dimensional Table (USA)", tableConfig: {header: config.header.ab, body: config.endCap.us}},
                            ],
                        }
                    ]}
                />

                <ProductSection
                    title="Tees"
                    subSections={[
                        {
                            type: SectionType.MULTI,
                            imgSrc: "img/product/ef_02_img_07.jpg",
                            items: [
                                {caption: "KS / ISO EF TEE Dimensional Table (Korea)", isManyTable: true, tableConfig: {header: config.header.abc, body: config.t.kr}},
                                {caption: "ASTM EF TEE Dimensional Table (USA)", tableConfig: {header: config.header.abc, body: config.t.us}},
                                {caption: "JIS EF TEE Dimensional Table (Japan)", tableConfig: {header: config.header.abc, body: config.t.jp}},
                            ],
                        }
                    ]}
                />

                <ProductSection
                    title="Tapping Tees"
                    subSections={[
                        {
                            type: SectionType.MULTI,
                            imgSrc: "img/product/ef_02_img_08.jpg",
                            items: [
                                {caption: "KS / ISO EF Tapping Tee Dimensional Table (Korea)", isManyTable: true, tableConfig: {header: config.header.abc, body: config.serviceT}},
                            ],
                        }
                    ]}
                />

                <ProductSection
                    title="Stopper Saddles"
                    subSections={[
                        {
                            type: SectionType.HALF,
                            imgSrc: "img/product/ef_02_img_09.jpg",
                            items: [
                                {caption: "KS / ISO EF Stopper Saddle Dimensional Table (Korea)", tableConfig: {header: config.header.ab, body: config.stoper.kr1}},
                                {caption: "JIS EF Stopper Saddle Dimensional Table (Japan)", tableConfig: {header: config.header.ab, body: config.stoper.kr2}},
                            ],
                        }
                    ]}
                />
            </PageShell>
        </>
    );
}
