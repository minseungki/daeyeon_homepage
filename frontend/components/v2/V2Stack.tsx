// v1 페이지 본문을 그대로 재사용하면서, v2 전용 섹션을 서브비주얼 아래(v2-extra-before) 또는 본문 아래(v2-extra-after)에
// 끼워 넣기 위한 묶음. 순서는 v2.css 의 order 로 맞춘다 (v1 파일은 수정하지 않는다)
// className: 페이지별로 v1 구간을 숨기는 등 CSS 범위를 걸 때 쓴다
export default function V2Stack({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return <div className={`v2-stack ${className}`.trim()}>{children}</div>;
}

export function V2Extra({ position, children, className = "" }: { position: "before" | "after"; children: React.ReactNode; className?: string }) {
    return <div className={`container v2-extra v2-extra-${position} ${className}`.trim()}>{children}</div>;
}
