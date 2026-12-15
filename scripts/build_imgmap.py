#!/usr/bin/env python3
"""글반장 — 문장↔카드이미지 매칭(imgmap) 재생성.

_drive/files.json (드라이브 '1. 글반장 jpg' 30개 폴더 전수 목록 + modifiedTime)과
index.html 안의 <script id="data"> 문장 데이터를 읽어, index.html 의
<script id="imgmap"> 를 다시 쓴다.

규칙 (2026-12-15 개정)
1) 후보 = 파일명 앞자리 숫자가 문장 번호와 같은 파일 전부.
   - 옛 3자리(`303-3-...`), 새 4자리 0패딩(`0303_...`) 둘 다 같은 번호로 본다.
2) 본문 일치 게이트 — 후보 파일명의 제목과 문장 본문의 유사도(정규화 2-gram Dice,
   앞부분 일치·포함이면 1.0)가 best-0.05 이상인 후보만 남긴다.
   같은 번호에 다른 문장이 섞여 있는 경우(707, 1188 등) 엉뚱한 이미지로 갈아타지 않게 하는 장치.
3) 남은 후보 중 **수정일시가 가장 최근**인 파일을 쓴다. 수정일시가 같으면
   파일명 버전(`-2-`, `_2`)이 높은 쪽, 그다음 제목이 긴 쪽.
   → 동일 문장의 재제작본·버전 추가 시 최신본이 자동 반영된다.
4) 확신 후보가 없으면(최고 유사도 < 0.35) 기존 매칭을 그대로 둔다. 새로 억지 매칭하지 않는다.

사용법
  python3 scripts/build_imgmap.py --dry-run   # 무엇이 바뀌는지만 출력
  python3 scripts/build_imgmap.py             # index.html 반영
"""
import collections
import json
import os
import re
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
INDEX = os.path.join(ROOT, 'index.html')
FILES = os.path.join(ROOT, '_drive', 'files.json')
DATA_RE = re.compile(r'(<script id="data" type="application/json">)(.*?)(</script>)', re.S)
IMGMAP_RE = re.compile(r'(<script id="imgmap" type="application/json">)(.*?)(</script>)', re.S)
MIN_SIM = 0.35
GATE = 0.05


def norm(s):
    s = unicodedata.normalize('NFC', s or '').lower()
    return re.sub(r'[^0-9a-z가-힣]', '', s)


def bigrams(s):
    if len(s) < 2:
        return collections.Counter([s]) if s else collections.Counter()
    return collections.Counter(s[i:i + 2] for i in range(len(s) - 1))


def dice(a, b):
    A, B = bigrams(a), bigrams(b)
    if not A or not B:
        return 0.0
    return 2 * sum((A & B).values()) / (sum(A.values()) + sum(B.values()))


NUM_RE = re.compile(r'^(\d{1,4})')


def parse_name(name):
    """'303-3-제목.jpg' / '0303_제목.png' / '1245-제목_트위터.jpg' → (번호, 버전, 제목)"""
    m = NUM_RE.match(name)
    if not m:
        return None
    num = int(m.group(1))
    rest = name[m.end():]
    ver = 0
    for pat in (r'^[-_ ](\d)[-_ ]', r'^[-_ ](\d)(?=[가-힣A-Za-z])'):
        mm = re.match(pat, rest)
        if mm:
            ver = int(mm.group(1))
            rest = rest[mm.end():]
            break
    else:
        mm = re.search(r'[-_](\d)\.(jpe?g|png)$', rest, re.I)
        if mm:
            ver = int(mm.group(1))
    title = re.sub(r'\.(jpe?g|png)$', '', rest, flags=re.I)
    return num, ver, norm(title)


def similarity(quote, f):
    q = norm(quote)
    t = f['t']
    if not q or not t:
        return 0.0
    if q.startswith(t) or t in q:
        return 1.0
    return dice(q, t)


def main():
    dry = '--dry-run' in sys.argv
    html = open(INDEX, encoding='utf-8').read()
    dm = DATA_RE.search(html)
    im = IMGMAP_RE.search(html)
    if not dm or not im:
        raise SystemExit('data 또는 imgmap 스크립트를 찾지 못했습니다')
    items = json.loads(dm.group(2))['items']
    cur = json.loads(im.group(2))
    cur_ids = cur.get('ids', {})

    files = json.load(open(FILES, encoding='utf-8'))
    bynum = collections.defaultdict(list)
    for f in files:
        p = parse_name(f['name'])
        if not p:
            continue
        num, ver, title = p
        bynum[num].append({
            'id': f['id'], 'name': f['name'], 'num': num, 'ver': ver, 't': title,
            'mtime': f.get('modifiedTime') or '',
        })

    ids = {}
    stats = collections.Counter()
    changes = []
    for i, it in enumerate(items):
        num, text = it[0], it[1]
        cands = bynum.get(num, [])
        old_id = cur_ids.get(str(i))
        if not cands:
            if old_id:
                ids[str(i)] = old_id
                stats['kept_fuzzy'] += 1
            else:
                stats['no_image'] += 1
            continue
        scored = [(similarity(text, f), f) for f in cands]
        best = max(s for s, _ in scored)
        if best < MIN_SIM:
            # 확신할 수 없음 — 기존 매칭 유지
            if old_id:
                ids[str(i)] = old_id
                stats['kept_low_sim'] += 1
            else:
                stats['no_confident'] += 1
            continue
        pool = [f for s, f in scored if s >= best - GATE]
        pick = max(pool, key=lambda f: (f['mtime'], f['ver'], len(f['name'])))
        ids[str(i)] = pick['id']
        stats['matched'] += 1
        if len(pool) > 1:
            stats['multi_candidates'] += 1
        if old_id and old_id != pick['id']:
            old_f = next((f for f in files if f['id'] == old_id), None)
            changes.append((num, old_f['name'] if old_f else '(없음)', pick['name'], pick['mtime'][:10]))
        elif not old_id:
            changes.append((num, '(없음)', pick['name'], pick['mtime'][:10]))

    print('문장 %d · 매칭 %d · 후보 여러 장 %d · 기존 유지(번호 불일치) %d · 기존 유지(유사도 낮음) %d · 이미지 없음 %d'
          % (len(items), stats['matched'], stats['multi_candidates'], stats['kept_fuzzy'],
             stats['kept_low_sim'], stats['no_image'] + stats['no_confident']))
    print('바뀌는 건수: %d' % len(changes))
    for num, before, after, mt in changes:
        print('  %-5s %s  →  %s  (%s)' % (num, before[:44], after[:44], mt))

    if dry:
        return
    payload = {'w': 1200, 'built': '2026-12-15', 'rule': 'mtime-desc', 'ids': ids}
    body = json.dumps(payload, ensure_ascii=False, separators=(',', ':'))
    html = html[:im.start(2)] + body + html[im.end(2):]
    open(INDEX, 'w', encoding='utf-8').write(html)
    print('WROTE', INDEX)


if __name__ == '__main__':
    main()
