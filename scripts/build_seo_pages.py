#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""글반장 정적 SEO·GEO 페이지 빌더.

index.html 에 내장된 <script id="data"> JSON(2,898문장)을 읽어
  - c/*.html  (핵심 카테고리 8페이지)
  - t/*.html  (상황별 키워드 10페이지)
  - sitemap.xml (기존 URL + 신규 18 URL)
  - llms.txt   ("## 주제별 정적 페이지 (18선)" 섹션)
를 생성·갱신한다. index.html·about.html 등 기존 화면 파일은 건드리지 않는다.

실행:  python3 scripts/build_seo_pages.py
"""
from __future__ import annotations

import html
import json
import re
import sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://newrangx.github.io/banjang"
OG_IMAGE = "https://ecwrolumnuajrkqmzeds.supabase.co/storage/v1/object/public/banners/og-thumbnail.png"
DATE = "2026-12-24"
PER_PAGE = 30
MAX_LEN = 300  # 한 화면에서 읽기 좋은 문장 길이 상한(글자)

# ---------------------------------------------------------------------------
# 페이지 정의 (18선)
#   kind: "c" = 핵심 카테고리, "t" = 상황별 키워드
#   cat  : data["cats"] 이름 (kind=c)
#   kw   : data["kws"] 이름 (kind=t)
#   q    : /banjang/?q=... 검색 링크에 쓸 검색어
# ---------------------------------------------------------------------------
PAGES = [
    # A. 핵심 카테고리 8페이지
    dict(kind="c", slug="life", cat="삶과 태도", h1="삶과 태도 명언 모음",
         desc="2016년부터 모은 2,898문장 중 삶과 태도 991문장에서 인기 점수 상위 30선을 저자·출처와 함께 정리했습니다. 삶을 대하는 태도에 관한 명언·좋은 글 모음.",
         q="삶", related=["c:relationship", "c:time-choice", "c:growth-habit"]),
    dict(kind="c", slug="relationship", cat="관계와 거리", h1="관계와 거리 명언 모음",
         desc="사람 사이의 거리와 관계를 다룬 명언 661문장 중 인기 점수 상위 30선을 골라 저자·출처와 함께 실었습니다. 글반장 관계와 거리 문장 모음.",
         q="관계", related=["c:love", "c:comfort", "t:boundary"]),
    dict(kind="c", slug="time-choice", cat="시간과 선택", h1="시간과 선택 명언 모음",
         desc="시간의 흐름과 선택의 순간에 관한 명언 359문장 중 인기 점수 상위 30선을 저자·출처와 함께 정리했습니다. 글반장 시간과 선택 문장 모음.",
         q="선택", related=["c:growth-habit", "c:work", "t:crossroad"]),
    dict(kind="c", slug="growth-habit", cat="성장과 습관", h1="성장과 습관 명언 모음",
         desc="성장과 습관에 관한 명언 323문장 중 인기 점수 상위 30선을 저자·출처와 함께 실었습니다. 반복과 배움으로 나아가는 글반장 문장 모음.",
         q="습관", related=["t:habit", "t:action", "t:resilience"]),
    dict(kind="c", slug="comfort", cat="위로와 회복", h1="위로와 회복 명언 모음",
         desc="위로와 회복에 관한 명언 188문장 중 인기 점수 상위 30선을 저자·출처와 함께 정리했습니다. 지치고 아플 때 읽는 글반장 위로 문장.",
         q="위로", related=["t:slump", "t:resilience", "c:life"]),
    dict(kind="c", slug="work", cat="일과 태도", h1="일과 태도 명언 모음",
         desc="일하는 태도와 직장 생활에 관한 명언 185문장 중 인기 점수 상위 30선을 저자·출처와 함께 실었습니다. 글반장 일과 태도 문장 모음.",
         q="일", related=["c:money", "t:action", "t:failure"]),
    dict(kind="c", slug="love", cat="사랑과 마음", h1="사랑과 마음 명언 모음",
         desc="사랑과 마음에 관한 명언 113문장 중 인기 점수 상위 30선을 저자·출처와 함께 정리했습니다. 글반장 사랑과 마음 문장 모음.",
         q="사랑", related=["c:relationship", "t:breakup", "c:comfort"]),
    dict(kind="c", slug="money", cat="돈과 욕망", h1="돈과 욕망 명언 모음",
         desc="돈과 욕망에 관한 명언 78문장 중 인기 점수 상위 30선을 저자·출처와 함께 실었습니다. 글반장 돈과 욕망 문장 모음.",
         q="돈", related=["c:work", "c:growth-habit", "t:failure"]),

    # B. 상황별 키워드 10페이지
    dict(kind="t", slug="fatigue", kw="인간관계피로", h1="인간관계 피로할 때 명언",
         desc="인간관계에 지쳤을 때 읽는 명언 273문장 중 인기 점수 상위 30선을 저자·출처와 함께 정리했습니다. 사람 사이의 거리를 두는 법에 관한 글반장 문장 모음.",
         q="인간관계", related=["c:relationship", "t:boundary", "c:comfort"]),
    dict(kind="t", slug="resilience", kw="회복탄력성", h1="다시 일어서는 회복탄력성 명언",
         desc="다시 일어서는 회복탄력성에 관한 명언 262문장 중 인기 점수 상위 30선을 저자·출처와 함께 실었습니다. 넘어진 뒤 다시 시작하는 글반장 문장 모음.",
         q="다시", related=["c:comfort", "t:failure", "c:growth-habit"]),
    dict(kind="t", slug="action", kw="실행우선주의", h1="미루지 않고 실행하는 명언",
         desc="미루지 않고 바로 실행하는 사람의 명언 259문장 중 인기 점수 상위 30선을 저자·출처와 함께 정리했습니다. 글반장 실행우선주의 문장 모음.",
         q="실행", related=["t:habit", "c:growth-habit", "t:fear"]),
    dict(kind="t", slug="fear", kw="두려움", h1="두려움을 넘기는 문장",
         desc="두려움을 넘기고 한 걸음 내딛는 명언 234문장 중 인기 점수 상위 30선을 저자·출처와 함께 실었습니다. 글반장 두려움 문장 모음.",
         q="두려움", related=["t:action", "t:failure", "t:resilience"]),
    dict(kind="t", slug="crossroad", kw="선택기로", h1="선택의 기로에서 읽는 글귀",
         desc="선택의 기로에 섰을 때 읽는 글귀 204문장 중 인기 점수 상위 30선을 저자·출처와 함께 정리했습니다. 결정을 앞둔 순간의 글반장 문장 모음.",
         q="선택", related=["c:time-choice", "t:fear", "t:failure"]),
    dict(kind="t", slug="failure", kw="실패직면", h1="실패 후 다시 보는 명언",
         desc="실패를 겪은 뒤 다시 보는 명언 198문장 중 인기 점수 상위 30선을 저자·출처와 함께 실었습니다. 글반장 실패직면 문장 모음.",
         q="실패", related=["t:resilience", "t:fear", "c:comfort"]),
    dict(kind="t", slug="slump", kw="슬럼프정체", h1="슬럼프·정체기 위로 문장",
         desc="슬럼프와 정체기에 힘을 주는 위로 문장 179문장 중 인기 점수 상위 30선을 저자·출처와 함께 정리했습니다. 글반장 슬럼프정체 문장 모음.",
         q="슬럼프", related=["c:comfort", "t:resilience", "t:fatigue"]),
    dict(kind="t", slug="habit", kw="습관의힘", h1="습관의 힘을 다지는 명언",
         desc="습관의 힘을 다지는 명언 178문장 중 인기 점수 상위 30선을 저자·출처와 함께 실었습니다. 작은 반복을 이어 가게 하는 글반장 문장 모음.",
         q="습관", related=["c:growth-habit", "t:action", "c:time-choice"]),
    dict(kind="t", slug="breakup", kw="이별상실", h1="이별·상실을 건너는 글귀",
         desc="이별과 상실을 건너는 글귀 164문장 중 인기 점수 상위 30선을 저자·출처와 함께 정리했습니다. 마음을 정리하는 글반장 문장 모음.",
         q="이별", related=["c:love", "c:comfort", "c:relationship"]),
    dict(kind="t", slug="boundary", kw="경계의기술", h1="관계의 경계를 세우는 문장",
         desc="관계의 경계를 세우는 문장 164문장 중 인기 점수 상위 30선을 저자·출처와 함께 실었습니다. 건강한 거리 두기에 관한 글반장 문장 모음.",
         q="거리", related=["c:relationship", "t:fatigue", "c:love"]),
]

BY_KEY = {f"{p['kind']}:{p['slug']}": p for p in PAGES}


# ---------------------------------------------------------------------------
# 데이터
# ---------------------------------------------------------------------------
def load_data() -> dict:
    raw = (ROOT / "index.html").read_text(encoding="utf-8")
    m = re.search(r'<script id="data" type="application/json">(.*?)</script>', raw, re.S)
    if not m:
        sys.exit("index.html 에서 <script id=\"data\"> JSON을 찾지 못했습니다.")
    return json.loads(m.group(1))


def load_logo_svg() -> str:
    faq = (ROOT / "faq.html").read_text(encoding="utf-8")
    m = re.search(r'<svg class="logo".*?</svg>', faq, re.S)
    return m.group(0) if m else ""


def select_quotes(data: dict, page: dict):
    items = data["items"]
    cats, kws = data["cats"], data["kws"]
    if page["kind"] == "c":
        ci = cats.index(page["cat"])
        pool = [it for it in items if it[3] == ci]
    else:
        ki = kws.index(page["kw"])
        pool = [it for it in items if ki in it[12]]
    pool.sort(key=lambda it: (-it[9], -it[8], -it[0]))
    short = [it for it in pool if len((it[1] or "").strip()) <= MAX_LEN]
    return pool, short[:PER_PAGE]


# ---------------------------------------------------------------------------
# HTML 조립
# ---------------------------------------------------------------------------
def esc(s: str) -> str:
    return html.escape(s or "", quote=True)


def jsonld_script(obj: dict) -> str:
    s = json.dumps(obj, ensure_ascii=False, indent=2)
    s = s.replace("</", "<\\/")
    return f'<script type="application/ld+json">\n{s}\n</script>'


CSS = r"""
:root{
  color-scheme:light;
  --bg:#F4F6F8; --text:#191F28; --muted:#6B7684; --line:#E5E8EB;
  --card:#FFFFFF; --card2:#F2F4F6; --pill:rgba(25,31,40,.05);
  --accent:#0C644B; --accent-ink:#0C644B; --accent-soft:rgba(12,100,75,.08); --accent-line:rgba(12,100,75,.26);
  --header-bg:rgba(244,246,248,.88); --line-strong:#D5DAE0; --shadow:0 1px 2px rgba(25,31,40,.06);
}
[data-theme="dark"]{
  color-scheme:dark;
  --bg:#0B0F14; --text:#E9EBEE; --muted:rgba(255,255,255,.66); --line:rgba(255,255,255,.10);
  --card:#12161C; --card2:#171C23; --pill:rgba(255,255,255,.06);
  --accent:#107F5F; --accent-ink:#3CC298; --accent-soft:rgba(16,127,95,.16); --accent-line:rgba(16,127,95,.40);
  --header-bg:rgba(11,15,20,.76); --line-strong:rgba(255,255,255,.26); --shadow:0 1px 2px rgba(0,0,0,.5);
}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:var(--bg);color:var(--text);
  font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic","맑은 고딕",system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.wrap{max-width:760px;margin:0 auto;padding:0 20px}
header.top{position:sticky;top:0;z-index:20;background:var(--header-bg);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.top-in{display:flex;align-items:center;justify-content:space-between;height:60px;gap:14px}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;letter-spacing:-.02em;font-size:16px}
.brand .logo{height:23px;width:auto;display:block;fill:currentColor;color:var(--text)}
.brand .logo path{fill:currentColor}
.top-r{display:flex;align-items:center;gap:12px;font-size:13px;color:var(--muted)}
.top-r a:hover{color:var(--text)}
.themebtn{width:40px;height:40px;border:1px solid var(--line);border-radius:10px;display:inline-flex;
  align-items:center;justify-content:center;color:var(--muted);background:var(--pill)}
.themebtn:hover{color:var(--text);border-color:var(--line-strong)}
.themebtn svg{width:17px;height:17px;display:block}
.themebtn .ic-sun{display:none}
[data-theme="dark"] .themebtn .ic-sun{display:block}
[data-theme="dark"] .themebtn .ic-moon{display:none}
@media(max-width:640px){.top-r .nm{display:none}}
main.wrap{padding:40px 20px 20px}
.crumb{margin:0 0 26px;font-size:12.5px;color:var(--muted);display:flex;gap:7px;flex-wrap:wrap;align-items:center}
.crumb a:hover{color:var(--text)}
.crumb .sep{opacity:.5}
.eyebrow{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent-ink);font-weight:600;margin:0 0 12px}
h1{margin:0 0 16px;font-size:36px;line-height:1.24;letter-spacing:-.035em;font-weight:700;word-break:keep-all}
.lead{margin:0 0 16px;color:var(--muted);font-size:15.5px;line-height:1.75;max-width:38em;word-break:keep-all}
.lead strong{display:block;color:var(--text);font-weight:600;letter-spacing:-.015em}
.meta{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 30px}
.meta span{font-size:12.5px;color:var(--muted);padding:5px 11px;border:1px solid var(--line);border-radius:999px;background:var(--pill)}
.meta b{color:var(--accent-ink);font-weight:600}
.quotes{list-style:none;margin:0;padding:0;background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;box-shadow:var(--shadow)}
.q{display:grid;grid-template-columns:42px 1fr;gap:2px;padding:22px 24px 22px 20px;border-top:1px solid var(--line);scroll-margin-top:76px}
.q:first-child{border-top:0}
.q-no{font-size:12px;font-weight:600;color:var(--accent-ink);letter-spacing:.04em;padding-top:7px;font-variant-numeric:tabular-nums}
.q figure{margin:0;min-width:0}
.q blockquote{margin:0}
.q blockquote p{margin:0;font-size:18px;line-height:1.72;letter-spacing:-.012em;white-space:pre-line;word-break:keep-all;overflow-wrap:anywhere;font-weight:500}
.q figcaption{margin-top:10px;font-size:13.5px;color:var(--muted);line-height:1.5;word-break:keep-all}
section{margin-top:46px}
.sec-h{display:flex;align-items:baseline;gap:10px;margin:0 0 14px;font-size:20px;letter-spacing:-.025em;font-weight:700}
.sec-h small{font-size:12.5px;font-weight:500;color:var(--muted);letter-spacing:0}
.faq-list{border-top:1px solid var(--line-strong)}
.faq-i{padding:17px 0;border-bottom:1px solid var(--line)}
.faq-i h3{margin:0 0 7px;font-size:15.5px;font-weight:600;letter-spacing:-.015em;line-height:1.5;word-break:keep-all}
.faq-i p{margin:0;font-size:14.5px;line-height:1.8;color:var(--muted);word-break:keep-all}
.rel-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.rel-card{display:flex;flex-direction:column;gap:5px;padding:16px;border:1px solid var(--line);border-radius:13px;background:var(--card);box-shadow:var(--shadow);transition:border-color .15s}
.rel-card:hover{border-color:var(--accent-line)}
.rel-k{font-size:11.5px;letter-spacing:.08em;color:var(--accent-ink);font-weight:600}
.rel-card strong{font-size:15px;line-height:1.42;letter-spacing:-.015em;word-break:keep-all}
.rel-d{font-size:12.5px;color:var(--muted)}
.search-link{display:inline-flex;align-items:center;gap:6px;margin-top:14px;padding:10px 16px;border:1px solid var(--accent-line);background:var(--accent-soft);color:var(--accent-ink);border-radius:999px;font-size:14px;font-weight:600}
.search-link:hover{background:var(--accent);color:#fff;border-color:var(--accent)}
footer{border-top:1px solid var(--line);margin-top:48px;padding:26px 0 54px;color:var(--muted);font-size:12.5px}
.foot-links{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:10px}
.foot-links a:hover{color:var(--text)}
.foot-note{line-height:1.8;max-width:620px;margin:0}
@media(max-width:640px){
  main.wrap{padding:28px 20px 10px}
  .crumb{margin-bottom:20px}
  h1{font-size:27px;line-height:1.3}
  .lead{font-size:14px}
  .q{grid-template-columns:28px 1fr;padding:18px 16px 18px 12px}
  .q-no{font-size:11px;padding-top:4px}
  .q blockquote p{font-size:16.5px;line-height:1.7}
  .q figcaption{font-size:12.5px;margin-top:8px}
  section{margin-top:38px}
  .sec-h{font-size:18px}
  .rel-grid{grid-template-columns:1fr}
  .rel-card{flex-direction:row;align-items:baseline;flex-wrap:wrap;gap:4px 10px;padding:14px 15px}
  .rel-k{width:100%}
  .rel-card strong{font-size:14.5px}
}
"""

HEAD_SCRIPT = r"""
(function(){
/* 테마: 저장값이 있으면 그 값, 없으면 기기의 시스템 설정(prefers-color-scheme)을 첫 페인트 전에 적용 */
var t=null; try{ t=localStorage.getItem('gb_theme'); }catch(e){}
if(t!=='light'&&t!=='dark'){ try{ t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'; }catch(e){ t='light'; } }
document.documentElement.setAttribute('data-theme', t==='dark'?'dark':'light');
})();
"""

THEME_SCRIPT = r"""
(function(){
  'use strict';
  function cur(){ return document.documentElement.getAttribute('data-theme')==='dark' ? 'dark' : 'light'; }
  var b = document.getElementById('theme-btn');
  if (b) b.onclick = function(){
    var t = cur()==='light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    try{ localStorage.setItem('gb_theme', t); }catch(e){}
  };
})();
"""

THEME_BTN = (
    '<button class="themebtn" id="theme-btn" type="button" aria-label="라이트/다크 테마 전환" title="테마 전환">\n'
    '        <svg class="ic-moon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.2 9.8A5.6 5.6 0 0 1 6.2 2.8a5.6 5.6 0 1 0 7 7Z"/></svg>\n'
    '        <svg class="ic-sun" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="2.9"/><path d="M8 1.4v1.5M8 13.1v1.5M1.4 8h1.5M13.1 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M12.6 3.4l-1 1M4.4 11.6l-1 1"/></svg>\n'
    '      </button>'
)


def page_url(p: dict) -> str:
    return f"{SITE}/{p['kind']}/{p['slug']}.html"


def page_label(p: dict) -> str:
    return p["h1"]


def page_short(p: dict, data: dict) -> str:
    if p["kind"] == "c":
        ci = data["cats"].index(p["cat"])
        total = sum(1 for it in data["items"] if it[3] == ci)
        return f"{p['cat']} {total:,}문장 중 인기 30선"
    ki = data["kws"].index(p["kw"])
    total = sum(1 for it in data["items"] if ki in it[12])
    return f"{p['kw']} 키워드 {total}문장 중 인기 30선"


def build_faq(p: dict, total: int, n: int, data: dict):
    count_total = len(data["items"])
    if p["kind"] == "c":
        cat = p["cat"]
        return [
            (f"{cat} 문장은 모두 몇 개인가요?",
             f"글반장에는 ‘{cat}’로 분류된 문장이 {total:,}개 있습니다. 이 페이지에는 그중 인기 점수가 높은 {n}문장을 실었습니다."),
            (f"{cat} 명언은 어떤 기준으로 골랐나요?",
             f"2016년부터 모은 {count_total:,}문장 가운데 ‘{cat}’ 분류 문장을 인기 점수(조회·반응)가 높은 순으로 정렬하되, 한 화면에서 읽기 좋은 {MAX_LEN}자 이내 문장으로 {n}선을 골랐습니다. 모든 문장에 저자와 출처를 함께 표기했습니다."),
            (f"{cat} 문장을 더 찾으려면 어떻게 하나요?",
             f"글반장 첫 화면({SITE}/)에서 ‘{p['q']}’를 검색하거나 이 페이지 아래의 관련 주제 페이지에서 이어서 볼 수 있습니다."),
        ]
    kw = p["kw"]
    return [
        (f"{p['h1']}에는 어떤 문장이 담겨 있나요?",
         f"‘{kw}’ 키워드가 붙은 {total:,}문장 가운데 인기 점수 상위 {n}문장을 골라 담았습니다. 각 문장에 저자와 출처를 함께 표기했습니다."),
        (f"{p['h1']} 문장은 어떻게 골랐나요?",
         f"2016년부터 모은 {count_total:,}문장에서 ‘{kw}’ 키워드로 분류된 {total:,}문장을 인기 점수(조회·반응)가 높은 순으로 정렬하되, 한 화면에서 읽기 좋은 {MAX_LEN}자 이내 문장으로 {n}선을 골랐습니다."),
        (f"{kw} 관련 문장을 더 찾으려면 어떻게 하나요?",
         f"글반장 첫 화면({SITE}/)에서 ‘{p['q']}’를 검색하거나 이 페이지 아래의 관련 주제 페이지에서 이어서 볼 수 있습니다."),
    ]


def render_page(p: dict, data: dict, logo: str) -> str:
    total_count = len(data["items"])
    pool, picked = select_quotes(data, p)
    n = len(picked)
    total = len(pool)
    url = page_url(p)
    title = f"{p['h1']} 30선 · 글반장 문장 수집" if n == 30 else f"{p['h1']} {n}선 · 글반장 문장 수집"
    og_title = f"{p['h1']} · 글반장 문장 수집"
    desc = p["desc"]
    is_cat = p["kind"] == "c"
    kind_label = "카테고리" if is_cat else "상황별 키워드"
    eyebrow = "주제별 문장 모음" if is_cat else "상황별 문장 모음"

    if is_cat:
        subject = p["cat"]
        line2 = (f"‘{p['cat']}’로 분류한 {total:,}문장 가운데 인기 점수 상위 {n}문장을 "
                 f"골라 저자·출처와 함께 실었습니다.")
        meta_pills = [f"분류 <b>{esc(p['cat'])}</b>", f"전체 <b>{total:,}문장</b>", f"수록 <b>{n}선</b>"]
    else:
        subject = p["h1"]
        line2 = (f"‘{p['kw']}’ 키워드가 붙은 {total:,}문장 가운데 인기 점수 상위 {n}문장을 "
                 f"골라 저자·출처와 함께 실었습니다.")
        meta_pills = [f"키워드 <b>{esc(p['kw'])}</b>", f"전체 <b>{total:,}문장</b>", f"수록 <b>{n}선</b>"]
    line1 = f"2016년부터 모은 {total_count:,}문장 중 {subject} 대표 {n}선"

    faq = build_faq(p, total, n, data)

    # 본문 문장 리스트
    lis = []
    for idx, it in enumerate(picked, 1):
        num, text, author = it[0], (it[1] or "").strip(), (it[2] or "").strip()
        lis.append(
            f'    <li class="q" id="q-{num}">\n'
            f'      <span class="q-no" aria-hidden="true">{idx:02d}</span>\n'
            f'      <figure>\n'
            f'        <blockquote><p>{esc(text)}</p></blockquote>\n'
            f'        <figcaption>— {esc(author)}</figcaption>\n'
            f'      </figure>\n'
            f'    </li>'
        )
    quotes_html = "\n".join(lis)

    # FAQ (본문 노출)
    faq_html = "\n".join(
        f'      <div class="faq-i">\n        <h3>{esc(q)}</h3>\n        <p>{esc(a)}</p>\n      </div>'
        for q, a in faq
    )

    # 관련 주제 3개
    rel_cards = []
    for key in p["related"]:
        rp = BY_KEY[key]
        rk = "카테고리" if rp["kind"] == "c" else "상황별"
        rel_cards.append(
            f'      <a class="rel-card" href="../{rp["kind"]}/{rp["slug"]}.html">\n'
            f'        <span class="rel-k">{rk}</span>\n'
            f'        <strong>{esc(rp["h1"])}</strong>\n'
            f'        <span class="rel-d">{esc(page_short(rp, data))}</span>\n'
            f'      </a>'
        )
    rel_html = "\n".join(rel_cards)

    search_href = f"../?q={quote(p['q'])}"

    # JSON-LD
    list_items = []
    for idx, it in enumerate(picked, 1):
        num, text, author = it[0], (it[1] or "").strip(), (it[2] or "").strip()
        list_items.append({
            "@type": "ListItem",
            "position": idx,
            "item": {
                "@type": "Quotation",
                "@id": f"{url}#q-{num}",
                "url": f"{url}#q-{num}",
                "text": text,
                "author": {"@type": "Person", "name": author},
                "inLanguage": "ko-KR",
            },
        })
    ld = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "CollectionPage",
                "@id": f"{url}#webpage",
                "url": url,
                "name": title,
                "description": desc,
                "inLanguage": "ko-KR",
                "isAccessibleForFree": True,
                "dateModified": DATE,
                "isPartOf": {"@id": f"{SITE}/#website"},
                "publisher": {"@id": "https://newr.kr/#organization"},
                "about": {"@type": "Thing", "name": subject},
                "breadcrumb": {"@id": f"{url}#breadcrumb"},
                "mainEntity": {"@id": f"{url}#itemlist"},
                "hasPart": {"@id": f"{url}#faq"},
            },
            {
                "@type": "BreadcrumbList",
                "@id": f"{url}#breadcrumb",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "글반장", "item": f"{SITE}/"},
                    {"@type": "ListItem", "position": 2, "name": p["h1"], "item": url},
                ],
            },
            {
                "@type": "ItemList",
                "@id": f"{url}#itemlist",
                "name": f"{p['h1']} {n}선",
                "description": line1,
                "numberOfItems": n,
                "itemListOrder": "https://schema.org/ItemListOrderDescending",
                "itemListElement": list_items,
            },
            {
                "@type": "FAQPage",
                "@id": f"{url}#faq",
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": q,
                        "acceptedAnswer": {"@type": "Answer", "text": a},
                    }
                    for q, a in faq
                ],
            },
        ],
    }
    ld_html = jsonld_script(ld)

    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
<script>{HEAD_SCRIPT}</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F4F6F8">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="keywords" content="글반장, {esc(p['h1'])}, 명언 모음, 좋은 글귀, {esc(subject)}, {esc(p['q'])}">
<meta property="og:title" content="{esc(og_title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="{esc(url)}">
<meta property="og:site_name" content="글반장 문장 수집">
<meta property="og:image" content="{OG_IMAGE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="글반장 문장 수집">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(og_title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{OG_IMAGE}">
<link rel="canonical" href="{esc(url)}">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>{CSS}</style>
{ld_html}
</head>
<body>
<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="../" aria-label="글반장">{logo}</a>
    <div class="top-r">
      <a class="nm" href="../">문장 수집</a>
      <a class="nm" href="../faq.html">자주 묻는 질문</a>
      {THEME_BTN}
    </div>
  </div>
</header>

<main class="wrap">
  <nav class="crumb" aria-label="위치">
    <a href="../">글반장</a><span class="sep">/</span><span>{kind_label}</span><span class="sep">/</span><span>{esc(subject)}</span>
  </nav>
  <p class="eyebrow">{eyebrow}</p>
  <h1>{esc(p['h1'])}</h1>
  <p class="lead"><strong>{esc(line1)}</strong>{esc(line2)}</p>
  <div class="meta">{''.join(f'<span>{m}</span>' for m in meta_pills)}</div>

  <ol class="quotes" aria-label="{esc(p['h1'])} {n}선">
{quotes_html}
  </ol>

  <section aria-labelledby="faq-h">
    <h2 class="sec-h" id="faq-h">자주 묻는 질문</h2>
    <div class="faq-list">
{faq_html}
    </div>
  </section>

  <section aria-labelledby="rel-h">
    <h2 class="sec-h" id="rel-h">관련 주제 <small>이어서 읽기</small></h2>
    <div class="rel-grid">
{rel_html}
    </div>
    <a class="search-link" href="{search_href}">글반장에서 ‘{esc(p['q'])}’ 검색하기 →</a>
  </section>
</main>

<footer>
  <div class="wrap">
    <div class="foot-links">
      <a href="../">문장 수집</a>
      <a href="../about.html">글반장 소개</a>
      <a href="../faq.html">자주 묻는 질문</a>
      <a href="../notices.html">공지사항</a>
      <a href="https://t.me/banjang9" target="_blank" rel="noopener">텔레그램 @banjang9</a>
      <a href="mailto:hi@newr.kr">hi@newr.kr</a>
    </div>
    <p class="foot-note">글반장은 2016년부터 하루 한 문장씩 모아 온 문장 수집 서비스입니다. 문장의 저작권은 각 저자와 출처에 있습니다.</p>
  </div>
</footer>

<script>{THEME_SCRIPT}</script>
</body>
</html>
"""


# ---------------------------------------------------------------------------
# sitemap.xml
# ---------------------------------------------------------------------------
def update_sitemap(data: dict) -> int:
    path = ROOT / "sitemap.xml"
    txt = path.read_text(encoding="utf-8")
    blocks = re.findall(r"<url>.*?</url>", txt, re.S)
    entries = []
    new_locs = {page_url(p) for p in PAGES}
    for b in blocks:
        loc = re.search(r"<loc>(.*?)</loc>", b).group(1).strip()
        if loc in new_locs:
            continue
        lastmod = re.search(r"<lastmod>(.*?)</lastmod>", b)
        cf = re.search(r"<changefreq>(.*?)</changefreq>", b)
        pr = re.search(r"<priority>(.*?)</priority>", b)
        entries.append((loc, lastmod.group(1) if lastmod else DATE,
                        cf.group(1) if cf else "monthly", pr.group(1) if pr else "0.5"))
    for p in PAGES:
        entries.append((page_url(p), DATE, "weekly", "0.7"))
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, lm, cf, pr in entries:
        out += ["  <url>", f"    <loc>{loc}</loc>", f"    <lastmod>{lm}</lastmod>",
                f"    <changefreq>{cf}</changefreq>", f"    <priority>{pr}</priority>", "  </url>"]
    out.append("</urlset>")
    path.write_text("\n".join(out) + "\n", encoding="utf-8")
    return len(entries)


# ---------------------------------------------------------------------------
# llms.txt
# ---------------------------------------------------------------------------
LLMS_HEADING = "## 주제별 정적 페이지 (18선)"


def update_llms(data: dict) -> None:
    path = ROOT / "llms.txt"
    txt = path.read_text(encoding="utf-8")
    lines = [LLMS_HEADING, ""]
    for p in PAGES:
        lines.append(f"- [{p['h1']}]({page_url(p)}) — {page_short(p, data)}")
    section = "\n".join(lines) + "\n"

    if LLMS_HEADING in txt:
        start = txt.index(LLMS_HEADING)
        m = re.search(r"\n## ", txt[start + len(LLMS_HEADING):])
        if m:
            end = start + len(LLMS_HEADING) + m.start() + 1
            txt = txt[:start] + section + "\n" + txt[end:]
        else:
            txt = txt[:start] + section
    else:
        anchor = "## 인용할 때"
        if anchor in txt:
            i = txt.index(anchor)
            txt = txt[:i] + section + "\n" + txt[i:]
        else:
            txt = txt.rstrip("\n") + "\n\n" + section
    path.write_text(txt, encoding="utf-8")


# ---------------------------------------------------------------------------
def main() -> None:
    data = load_data()
    logo = load_logo_svg()
    for p in PAGES:
        d = ROOT / p["kind"]
        d.mkdir(exist_ok=True)
        out = render_page(p, data, logo)
        (d / f"{p['slug']}.html").write_text(out, encoding="utf-8")
        pool, picked = select_quotes(data, p)
        print(f"{p['kind']}/{p['slug']}.html  전체 {len(pool):>4}건  수록 {len(picked):>2}선")
    n_urls = update_sitemap(data)
    update_llms(data)
    print(f"sitemap.xml URL {n_urls}개 · llms.txt 갱신 완료")


if __name__ == "__main__":
    main()
