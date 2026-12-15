#!/usr/bin/env python3
# 제미나이·뮤즈 시안의 예시 문장을 글반장 실제 아카이브 문장으로 교체한다.
import json, re, pathlib

base = pathlib.Path('/workspace/projects/banjang')
data = json.loads((base/'fortune-data.json').read_text(encoding='utf-8'))
QUOTES_RE = 'const QUOTES = ' + chr(92) + '[' + '.*?' + chr(92) + 'n' + chr(92) + 's*' + chr(92) + '];'
items = data['items']   # [no, text, author, axis, pole, rel, kws, tags, cat]

def js(s):
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n') + '"'

# 축별로 고르게 뽑기: relevance 높고 길이 40~150자
def pool(axis, pole):
    p = [it for it in items if it[3] == axis and it[4] == pole and it[5] >= 100 and 30 <= len(it[1]) <= 150]
    p.sort(key=lambda x: -x[5])
    return p

picked = []
for axis in range(16):
    for pole in (0, 1):
        p = pool(axis, pole)
        if p:
            picked.append((axis, pole, p[len(p)//2]))
    if len(picked) >= 40:
        break

# 40개 확보
flat = []
for axis in range(16):
    for pole in (0, 1):
        for it in pool(axis, pole)[:2]:
            flat.append((axis, pole, it))
flat.sort(key=lambda x: (x[0], x[1], -x[2][5]))
sel = []
seen = set()
for axis, pole, it in flat:
    if it[0] in seen: continue
    seen.add(it[0]); sel.append((axis, pole, it))
    if len(sel) >= 40: break

# ── 제미나이: {text, source, opposite}
lines = []
for axis, pole, it in sel:
    opp = pool(axis, 1 - pole)
    o = opp[0] if opp else it
    opposite = o[1].replace('\n', ' ') + ' — ' + o[2]
    lines.append('  { text: ' + js(it[1]) + ', source: ' + js(it[2]) + ', opposite: ' + js(opposite) + ' }')
gem_quotes = 'const QUOTES = [\n' + ',\n'.join(lines) + '\n];'

p = base/'sample-fortune-gemini.html'
s = p.read_text(encoding='utf-8')
s2 = re.sub(QUOTES_RE, gem_quotes, s, count=1, flags=re.S)
assert s2 != s, 'gemini QUOTES not replaced'
s = s2
# 비교 바 + 출처 고지
bar = ('<div style="max-width:480px;margin:18px auto 0;padding:0 16px">'
       '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px;color:var(--text-muted)">'
       '<b style="font-weight:600">시안 비교</b>'
       '<a href="sample-fortune.html" style="border:1px solid var(--border);border-radius:999px;padding:4px 9px">피클 안</a>'
       '<a href="sample-fortune-gemini.html" style="border:1px solid var(--accent);color:var(--accent);border-radius:999px;padding:4px 9px">제미나이 안</a>'
       '<a href="sample-fortune-muse.html" style="border:1px solid var(--border);border-radius:999px;padding:4px 9px">뮤즈 안</a>'
       '</div></div>')
s = s.replace('<footer>', bar + '\n<footer>', 1)
s = s.replace('본 운세와 문장은 일상의 성찰을 돕는 참고용 콘텐츠이며, 의료·투자·법률 판단의 근거가 될 수 없습니다.',
              '문장·저자는 글반장 아카이브의 실제 데이터에서 가져왔습니다. 본 운세와 문장은 일상의 성찰을 돕는 참고용 콘텐츠이며, 의료·투자·법률 판단의 근거가 될 수 없습니다.', 1)
p.write_text(s, encoding='utf-8')
print('gemini patched', len(s))

# ── 뮤즈: {t, s, k:[상황,'전체']}
SIT = ['일', '돈', '관계', '마음']
TAGMAP = {
    '일': ['직장생활', '커리어', '생산성', '목표', '실행', '협업'],
    '돈': ['돈', '소비', '검소'],
    '관계': ['관계', '가족', '소통', '우정', '사랑', '갈등', '경청', '말'],
    '마음': ['불안', '우울', '위로', '자존감', '희망', '치유', '상처', '분노', '외로움'],
}
tagname = data['tags']
def situ_of(it):
    names = [tagname[t] for t in (it[7] or [])]
    best, score = None, 0
    for sit, kws in TAGMAP.items():
        sc = sum(1 for n in names if n in kws)
        if sc > score: best, score = sit, sc
    return best

by_sit = {k: [] for k in SIT}
for axis, pole, it in sel:
    sit = situ_of(it)
    if sit: by_sit[sit].append(it)
allit = [x[2] for x in sel]
mlines = []
for sit in SIT:
    for it in by_sit[sit][:8]:
        mlines.append('{t:' + js(it[1]) + ', s:' + js(it[2]) + ', k:["' + sit + '","전체"]}')
# 전체 전용
cnt = 0
for it in allit:
    if cnt >= 8: break
    if not situ_of(it):
        mlines.append('{t:' + js(it[1]) + ', s:' + js(it[2]) + ', k:["전체"]}')
        cnt += 1
if cnt < 8:
    for it in allit:
        if cnt >= 8: break
        row = '{t:' + js(it[1]) + ', s:' + js(it[2]) + ', k:["전체"]}'
        if row not in mlines:
            mlines.append(row); cnt += 1
muse_quotes = 'const QUOTES = [\n  ' + ',\n  '.join(mlines) + '\n];'

p = base/'sample-fortune-muse.html'
s = p.read_text(encoding='utf-8')
s2 = re.sub(QUOTES_RE, muse_quotes, s, count=1, flags=re.S)
assert s2 != s, 'muse QUOTES not replaced'
s = s2
bar2 = ('<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:18px;font-size:13px;color:var(--muted)">'
        '<b style="font-weight:600">시안 비교</b>'
        '<a href="sample-fortune.html" style="border:1px solid var(--line);border-radius:999px;padding:5px 10px">피클 안</a>'
        '<a href="sample-fortune-gemini.html" style="border:1px solid var(--line);border-radius:999px;padding:5px 10px">제미나이 안</a>'
        '<a href="sample-fortune-muse.html" style="border:1px solid var(--accent);color:var(--accent);border-radius:999px;padding:5px 10px">뮤즈 안</a>'
        '</div>')
s = s.replace('<p class="notice">', bar2 + '\n<p class="notice">', 1)
s = s.replace('운세는 하루를 돌아보는 참고용입니다.',
              '문장·저자는 글반장 아카이브의 실제 데이터에서 가져왔습니다. 운세는 하루를 돌아보는 참고용입니다.', 1)
p.write_text(s, encoding='utf-8')
print('muse patched', len(s))
