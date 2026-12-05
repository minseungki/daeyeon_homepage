"""레거시 사이트(http://www.daeyoun.kr) 국문 페이지를 정적 사본으로 받아 public/legacy/ 에 저장한다.

비교 화면(/compare)에서 왼쪽 레거시, 오른쪽 v2 로 나란히 보기 위한 용도다.
레거시는 http 라 https(GitHub Pages) 안에서 직접 띄울 수 없어서 사본을 같은 사이트 안에 둔다.

    cd frontend && python3 -I scripts/legacy-snapshot.py

- 페이지 HTML 과 그 페이지가 쓰는 css / js / 이미지(css 안의 url() 포함)를 같은 경로 구조로 받는다
- 루트 기준 경로(/resources/...)는 사본 위치 기준 상대 경로로 바꾸고, .php 링크는 .html 로 바꾼다
- 검색엔진에 사본이 잡히지 않도록 robots 를 noindex 로 바꾸고 사이트 인증·og 메타는 지운다
"""
import posixpath
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ORIGIN = "http://www.daeyoun.kr"
PAGES = [
    "/index.php",
    "/about/company.php", "/about/greeting.php", "/about/history.php", "/about/organization.php",
    "/about/export.php", "/about/map.php",
    "/products/pe.php", "/products/pe_02.php", "/products/ef.php", "/products/ef_02.php", "/products/hf.php",
    "/technology/production.php", "/technology/quality_assurance.php", "/technology/certificate.php",
    "/technology/instruction.php",
    "/contact/inquiry.php", "/contact/cardalog.php",
]
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "public/legacy").resolve()
# 글꼴은 woff 만 받는다 (ttf·eot 는 옛 브라우저용이고 용량만 8MB 가까이 된다)
ASSET_EXT = re.compile(r"\.(css|js|png|jpe?g|gif|svg|webp|ico|woff2?)$", re.I)

seen: set[str] = set()


def fetch(path: str) -> bytes | None:
    url = ORIGIN + urllib.parse.quote(path, safe="/%._-~")
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "legacy-snapshot"}), timeout=20) as r:
            return r.read()
    except Exception as e:  # 없는 리소스는 건너뛴다
        print(f"  ! {path}: {e}")
        return None


def local_path(path: str) -> Path:
    if path.endswith(".php"):
        path = path[:-4] + ".html"
    return OUT / path.lstrip("/")


def rel(from_page: str, target: str) -> str:
    """사이트 루트 기준 target 을 from_page 위치 기준 상대 경로로"""
    return posixpath.relpath(target, posixpath.dirname(from_page) or "/")


def to_root(base: str, ref: str) -> str | None:
    """참조(ref)를 사이트 루트 기준 경로로. 다른 사이트·특수 링크는 None"""
    if not ref or ref.startswith(("#", "mailto:", "tel:", "javascript:", "data:")):
        return None
    u = urllib.parse.urlparse(urllib.parse.urljoin(ORIGIN + base, ref))
    if u.netloc not in ("www.daeyoun.kr", "daeyoun.kr"):
        return None
    return urllib.parse.unquote(u.path) or "/"


def save_asset(path: str) -> None:
    if path in seen or not ASSET_EXT.search(path):
        return
    seen.add(path)
    data = fetch(path)
    if data is None:
        return
    if path.lower().endswith(".css"):
        text = data.decode("utf-8", "replace")

        def css_url(m: re.Match) -> str:
            target = to_root(path, m.group(2))
            if not target:
                return m.group(0)
            save_asset(target)
            return f"url({m.group(1)}{rel(path, target)}{m.group(1)})"

        text = re.sub(r"url\(\s*(['\"]?)([^)'\"]+)\1\s*\)", css_url, text)
        data = text.encode("utf-8")
    dest = local_path(path)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)


def save_page(path: str) -> None:
    data = fetch(path)
    if data is None:
        return
    html = data.decode("utf-8", "replace")
    page = path[:-4] + ".html"

    def attr(m: re.Match) -> str:
        name, quote, ref = m.group(1), m.group(2), m.group(3)
        target = to_root(path, ref)
        if not target:
            return m.group(0)
        if target == "/" or target.endswith(".php"):
            target = "/index.html" if target == "/" else target[:-4] + ".html"
            return f"{name}={quote}{rel(page, target)}{quote}"
        save_asset(target)
        return f"{name}={quote}{rel(page, target)}{quote}"

    html = re.sub(r"\b(src|href)=(['\"])([^'\"]*)\2", attr, html)

    def inline_url(m: re.Match) -> str:
        target = to_root(path, m.group(2))
        if not target:
            return m.group(0)
        save_asset(target)
        return f"url({m.group(1)}{rel(page, target)}{m.group(1)})"

    html = re.sub(r"url\(\s*(['\"]?)([^)'\"]+)\1\s*\)", inline_url, html)
    html = re.sub(r'<meta name="robots"[^>]*>', '<meta name="robots" content="noindex,nofollow">', html)
    html = re.sub(r'<meta (name="naver-site-verification"|property="og:[a-z]+")[^>]*>\s*', "", html)
    dest = local_path(page)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html, encoding="utf-8")
    print(f"page {path} -> {dest.relative_to(OUT)}")


for p in PAGES:
    save_page(p)
total = sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file())
print(f"done: {len(PAGES)} pages, {len(seen)} assets, {total / 1024 / 1024:.1f} MB -> {OUT}")
