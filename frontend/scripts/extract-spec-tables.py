"""v1 제품 치수 페이지의 표를 v2 챗봇 규격 조회용 데이터로 뽑는다.

    cd frontend && GITHUB_PAGES=true npm run build && python3 -I scripts/extract-spec-tables.py

- 빌드된 out/v1/product/*/index.html 을 읽는다 (페이지 마크업에 직접 쓴 볼밸브 표도 같은 방법으로 읽을 수 있고, rowSpan 도 풀린다)
- 결과: components/v2/chat/spec-tables.json. 치수표가 바뀌면 빌드 후 이 스크립트를 다시 돌린다
"""
import json
import sys
from html.parser import HTMLParser
from pathlib import Path

OUT_DIR = Path(sys.argv[1] if len(sys.argv) > 1 else "out")
DEST = Path("components/v2/chat/spec-tables.json")
PAGES = {
    "ball-valve-dimension": "PE 볼밸브",
    "ef-coupling-dimension": "EF 이음관",
    "hf-normal-coupling-dimension": "HF 이음관",
}


class Extractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ""        # 가장 가까운 소제목 (h3 / .txt-title-bar)
        self.caption = ""      # 표 설명 (caption / .table-caption-center)
        self.grab = None       # 지금 글자를 모으는 대상
        self.buf = ""
        self.tables = []       # {title, caption, header, rows}
        self.sizes = []        # {title, sizes} (HF 규격 목록)
        self.table = None
        self.section = None    # thead / tbody
        self.row = None
        self.cell = None
        self.span = {}         # 열 번호 → [남은 줄 수, 값] (rowSpan 풀기)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = a.get("class") or ""
        if tag == "h3" or "txt-title-bar" in cls:
            self.grab, self.buf = "title", ""
        elif tag == "caption" or "table-caption-center" in cls:
            self.grab, self.buf = "caption", ""
        elif "size-chip" in cls:
            self.grab, self.buf = "chip", ""
        elif tag == "table":
            self.table = {"title": self.title, "caption": self.caption, "header": [], "rows": []}
            self.span = {}
        elif self.table is not None and tag in ("thead", "tbody"):
            self.section = tag
        elif self.table is not None and tag == "tr":
            self.row = []
        elif self.table is not None and tag in ("td", "th"):
            self.cell = {"text": "", "rowspan": int(a.get("rowspan") or 1)}
        elif tag == "br" and self.cell is not None:
            self.cell["text"] += " "

    def handle_endtag(self, tag):
        if self.grab and tag in ("h3", "div", "caption", "span"):
            text = " ".join(self.buf.split())
            if self.grab == "title" and text:
                self.title, self.caption = text, ""
            elif self.grab == "caption" and text:
                self.caption = text.lstrip("* ").strip()
                if self.table is not None:
                    self.table["caption"] = self.caption
            elif self.grab == "chip" and text:
                if not self.sizes or self.sizes[-1]["title"] != self.title:
                    self.sizes.append({"title": self.title, "sizes": []})
                self.sizes[-1]["sizes"].append(text)
            self.grab = None
        elif self.table is not None and tag in ("td", "th") and self.cell is not None:
            self.row.append(self.cell)
            self.cell = None
        elif self.table is not None and tag == "tr" and self.row is not None:
            cells = [" ".join(c["text"].split()) for c in self.row]
            if self.section == "thead":
                if not self.table["header"]:
                    self.table["header"] = ["규격"] + cells[1:]
            else:
                # 위 줄에서 rowSpan 으로 내려온 칸을 제자리에 끼워 넣는다
                out, src, col = [], list(zip(cells, self.row)), 0
                while src or any(k >= col for k in self.span):
                    if col in self.span:
                        left, val = self.span[col]
                        out.append(val)
                        if left <= 1:
                            del self.span[col]
                        else:
                            self.span[col] = [left - 1, val]
                    elif src:
                        text, cell = src.pop(0)
                        out.append(text)
                        if cell["rowspan"] > 1:
                            self.span[col] = [cell["rowspan"] - 1, text]
                    else:
                        break
                    col += 1
                if out and out[0]:
                    self.table["rows"].append(out)
            self.row = None
        elif tag == "table" and self.table is not None:
            if self.table["rows"]:
                self.tables.append(self.table)
            self.table = None
            self.section = None

    def handle_data(self, data):
        if self.cell is not None:
            self.cell["text"] += data
        elif self.grab:
            self.buf += data


result = []
for slug, product in PAGES.items():
    html = (OUT_DIR / "v1" / "product" / slug / "index.html").read_text(encoding="utf-8")
    # 본문만 본다 (헤더·푸터 메뉴 제외)
    start = html.find('class="info-section')
    p = Extractor()
    p.feed(html[start:] if start >= 0 else html)
    result.append({"page": slug, "product": product, "tables": p.tables, "sizes": p.sizes})
    print(f"{slug}: 표 {len(p.tables)}개, 규격 목록 {len(p.sizes)}개")

DEST.write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"-> {DEST} ({DEST.stat().st_size / 1024:.0f}KB)")
