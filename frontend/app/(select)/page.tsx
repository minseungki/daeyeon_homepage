import Link from "next/link";
import { asset, stylesheet } from "@/lib/asset";

export default function SelectPage() {
    return (
        <>
            <link rel="stylesheet" href={stylesheet("select.css")}/>
            {/* 상단 헤더: 사이트 선택 화면과 챗봇 시안 페이지를 오가는 링크 */}
            <header className="select-header">
                <Link href="/" className="select-header-brand">DAEYOUN</Link>
                <nav aria-label="시안 바로가기">
                    <Link href="/v1">v1 기존</Link>
                    <Link href="/v2">v2 시안</Link>
                    <Link href="/v3">v3 비교</Link>
                    {/* public/design-samples 의 정적 HTML 이라 next/link 대신 a 를 쓴다 */}
                    <a href={asset("design-samples/chatbot.html")}>챗봇 시안</a>
                </nav>
            </header>
            <main className="select-page">
                <div className="select-inner">
                    <img className="select-logo" src={asset("img/home/logo.png")} alt="DAEYOUN"/>
                    <h1 className="select-title">보실 사이트를 선택하세요</h1>
                    <p className="select-desc">현재 운영 중인 사이트(v1)와 새로 준비 중인 사이트(v2)를 비교해 볼 수 있습니다.</p>
                    <div className="select-grid">
                        <Link href="/v1" className="select-card">
                            <span className="select-badge">v1</span>
                            <strong>기존 사이트</strong>
                            <span>현재 구성 그대로의 홈페이지</span>
                        </Link>
                        <Link href="/v2" className="select-card">
                            <span className="select-badge">v2</span>
                            <strong>새 디자인 시안</strong>
                            <span>시안을 바꿔 가며 비교할 수 있는 홈페이지</span>
                        </Link>
                        <Link href="/v3" className="select-card">
                            <span className="select-badge">v3</span>
                            <strong>레거시 비교</strong>
                            <span>기존 daeyoun.kr 과 v2 를 나란히 보기</span>
                        </Link>
                    </div>
                </div>
            </main>
        </>
    );
}
