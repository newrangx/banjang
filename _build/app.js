/* ───────────────────────── 상태 · 공통 ───────────────────────── */
var DATA = null;
var TODAY = todayInfo(new Date());
var TODAYSTR = TODAY.y + '-' + pad(TODAY.m) + '-' + pad(TODAY.d);
var ST = { situ:'', situTouched:false, profile:null };

function esc(s){
  return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function pairName(axis, pole){ return (DATA && DATA.pairs[axis]) ? DATA.pairs[axis][pole] : ''; }
function dateLabel(){ return TODAY.m + '월 ' + TODAY.d + '일 (' + TODAY.dow + ')'; }
function ganjiToday(){ return GAN[TODAY.stem] + ZHI[TODAY.branch] + '(' + GANH[TODAY.stem] + ZHIH[TODAY.branch] + ')일'; }

function archiveLink(item){
  var tags = item[7] || [];
  for(var i=0;i<tags.length;i++){
    var nm = DATA && DATA.tags ? DATA.tags[tags[i]] : '';
    if(nm && nm.length >= 2) return 'index.html?q=' + encodeURIComponent(nm);
  }
  return 'index.html';
}

/* 최근 노출 쿨다운 */
function seenMaps(key){
  var store = seenStore(key), s30 = {}, s7 = {};
  Object.keys(store).forEach(function(dt){
    var gap = daysBetween(dt, TODAYSTR);
    if(gap <= 0) return;
    if(gap <= 30) store[dt].forEach(function(n){ s30[n] = 1; });
    if(gap <= 7) store[dt].forEach(function(n){ s7[n] = 1; });
  });
  return { store:store, s30:s30, s7:s7 };
}
function recordSeen(key, maps, nums){
  var st = maps.store;
  var day = st[TODAYSTR] || [];
  nums.forEach(function(n){ if(day.indexOf(n) < 0) day.push(n); });
  st[TODAYSTR] = day;
  Object.keys(st).forEach(function(dt){ if(daysBetween(dt, TODAYSTR) > 30) delete st[dt]; });
  saveSeen(key, st);
}
function pickSlim(key, axis, pole, seed, opt){
  opt = opt || {};
  var maps = seenMaps(key);
  var best = null;
  for(var i = 0; i < 4; i++){
    var q = chooseQuote(axis, pole, seed + i * 17, {
      seen30: maps.s30, seen7: maps.s7, tags: opt.tags || {}, lack: opt.lack, avoid: opt.avoid || []
    });
    if(!q) continue;
    if(!best || q[1].length < best[1].length) best = q;
    if(q[1].length <= 150) break;
  }
  if(best) recordSeen(key, maps, [best[0]]);
  return best;
}
function pickQuote(key, axis, pole, seed, opt){
  opt = opt || {};
  var maps = seenMaps(key);
  var q = chooseQuote(axis, pole, seed, {
    seen30: maps.s30, seen7: maps.s7, tags: opt.tags || {}, lack: opt.lack, avoid: opt.avoid || []
  });
  if(q) recordSeen(key, maps, [q[0]]);
  return q;
}

/* ───────────────────────── 공유 · 복사 ───────────────────────── */
function shareOut(cfg){
  var txt = cfg.quote[1] + '\n— ' + cfg.quote[2] +
    '\n\n오늘 할 일: ' + cfg.action +
    '\n\n글반장 · 오늘의 문장 (No.' + cfg.quote[0] + ')' +
    '\nhttps://newrangx.github.io/banjang/sample-fortune.html';
  if(navigator.share && window.matchMedia && window.matchMedia('(pointer: coarse)').matches){
    navigator.share({ title:'글반장 · 오늘의 문장', text:txt }).catch(function(err){
      if(err && err.name === 'AbortError') return;
      copyText(txt, '공유 문구를 복사했습니다');
    });
  } else copyText(txt, '공유 문구를 복사했습니다');
}

function quoteBox(q, label, why){
  if(!q) return '';
  return '<div class="qbox">' +
    '<p class="qtext">' + esc(q[1]) + '</p>' +
    '<p class="qmeta">— ' + esc(q[2]) + ' · No.' + q[0] + (label ? ' · ' + esc(label) : '') + '</p>' +
    (why ? '<p class="qwhy">이 문장을 고른 이유 · ' + why + '</p>' : '') +
    '<div class="qacts">' +
      '<button class="btn" type="button" data-act="' + (label ? 'opp' : 'quote') + '">문장 복사</button>' +
      '<a class="btn" href="' + archiveLink(q) + '">글반장에서 더 보기</a>' +
    '</div></div>';
}

function rowsHTML(list){
  return list.map(function(r){
    return '<div class="row"><div class="k">' + esc(r[0]) + '</div><div class="v">' + r[1] + '</div></div>';
  }).join('');
}

/* ───────────────────────── 결과 카드 그리기 ───────────────────────── */
function resultHTML(cfg){
  var h = '<div class="rescard">';
  h += '<div class="rtop"><span class="rtag">' + esc(cfg.tag) + '</span><span class="rdate">' + esc(dateLabel()) + '</span></div>';
  if(cfg.situRow) h += cfg.situRow;
  h += '<p class="headline">' + esc(cfg.headline) + '</p>';
  h += '<p class="axisline">오늘의 축 · <b>' + esc(pairName(cfg.axis, cfg.pole)) + '</b>' + (cfg.note ? ' · ' + esc(cfg.note) : '') + '</p>';
  h += quoteBox(cfg.quote, '', cfg.reason || '');
  h += '<div class="actbox"><span class="alabel">오늘 할 일</span><p>' + esc(cfg.action) + '</p></div>';
  h += '<div class="share">' +
         '<button class="btn primary" type="button" data-act="share">오늘의 문장 공유</button>' +
         '<button class="btn" type="button" data-act="action">할 일 복사</button>' +
       '</div>';
  (cfg.details || []).forEach(function(d){
    h += '<details class="more"><summary>' + esc(d.title) + '<span class="arw">▾</span></summary><div class="mbody">' + d.html + '</div></details>';
  });
  h += '<p class="fineprint">공유 문구에는 생년월일·사주 용어를 넣지 않습니다. 문장과 오늘 할 일만 나갑니다.</p>';
  h += '</div>';
  return h;
}
function bindBox(box){
  box.addEventListener('click', function(e){
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if(!t) return;
    var cfg = box.__cfg; if(!cfg) return;
    var act = t.dataset.act;
    if(act === 'share') shareOut(cfg);
    else if(act === 'action') copyText(cfg.action, '오늘 할 일을 복사했습니다');
    else if(act === 'quote') copyText(cfg.quote[1] + '\n— ' + cfg.quote[2], '문장을 복사했습니다');
    else if(act === 'opp' && cfg.opposite) copyText(cfg.opposite[1] + '\n— ' + cfg.opposite[2], '문장을 복사했습니다');
  });
}
function paintRes(box, cfg, scroll){
  box.__cfg = cfg;
  box.innerHTML = resultHTML(cfg);
  var wasHidden = box.hidden;
  box.hidden = false;
  if(scroll && wasHidden){
    setTimeout(function(){ box.scrollIntoView({ behavior:'smooth', block:'start' }); }, 80);
  }
}

/* ───────────────────────── ① 사주 ───────────────────────── */
function situChips(){
  var names = [['','전체'],['work','일'],['money','돈'],['relation','관계'],['mind','마음']];
  return '<div class="resit" aria-label="상황 바꾸기"><div class="sitgrid">' + names.map(function(p){
    return '<button class="sbtn" type="button" data-situ="' + p[0] + '" aria-pressed="' + (p[0] === ST.situ ? 'true' : 'false') + '">' + p[1] + '</button>';
  }).join('') + '</div></div>';
}
function syncSituBtns(){
  [].forEach.call(document.querySelectorAll('.sbtn'), function(b){
    b.setAttribute('aria-pressed', (b.dataset.situ || '') === (ST.situ || '') ? 'true' : 'false');
  });
}
function setSitu(v){
  ST.situ = v || '';
  ST.situTouched = true;
  syncSituBtns();
  if(ST.profile && DATA) renderSaju(ST.profile, false);
}

function pillarsHTML(p){
  var rows = [['년', p.year],['월', p.month],['일', p.day],['시', p.hour]];
  return '<div class="pillars">' + rows.map(function(r){
    return '<div class="pill"><div class="pl">' + r[0] + '주</div>' +
      '<div class="pg">' + (r[1] ? GAN[r[1].stem] + ZHI[r[1].branch] : '모름') + '</div>' +
      '<div class="ph">' + (r[1] ? GANH[r[1].stem] + ZHIH[r[1].branch] : '시주 제외') + '</div></div>';
  }).join('') + '</div>';
}
function elemsHTML(counts, lack, excess){
  return counts.map(function(c, i){
    var on = (i === lack || i === excess) ? ' on' : '';
    return '<div class="elemrow' + on + '"><span>' + EL_NAME[i] + ' ' + EL_HAN[i] + '</span>' +
      '<div class="bar"><i style="width:' + Math.round(c / 8 * 100) + '%"></i></div>' +
      '<span class="mono">' + c + '</span></div>';
  }).join('');
}
function luckHTML(key){
  var luck = luckOf(key, TODAYSTR);
  return '<div class="luckgrid">' +
    '<div class="lk"><span class="lk-k">행운 키워드</span><span class="lk-v">' + esc(luck.word) + '</span></div>' +
    '<div class="lk"><span class="lk-k">행운의 색</span><span class="lk-v"><span class="swatch" style="background:' + luck.color.c + '"></span>' + esc(luck.color.n) + '</span></div>' +
    '<div class="lk"><span class="lk-k">행운의 숫자</span><span class="lk-v">' + luck.num + '</span></div>' +
  '</div>';
}

function renderSaju(profile, scroll){
  ST.profile = profile;
  if(!DATA) return;
  var p = profile.pillars, solar = profile.solar;
  var zod = zodiacOf(solar.m, solar.d);
  if(!ST.situTouched) ST.situ = SITU_BY_GOD[tenGod(p.day.stem, TODAY.stem)] || '';
  syncSituBtns();

  var set = buildSet(profile, TODAY, TODAYSTR, ST.situ);
  if(!set.empathy){ showErr('오늘 이 생년월일에 맞는 문장을 고르지 못했습니다. 잠시 뒤 다시 시도해 주십시오.'); return; }
  var axis = set.a1[0], pole = set.a1[1];
  var axisName = pairName(axis, pole);

  var share = profile.cal === 'lunar' ? '음력' : '양력';
  var tag = '사주 · ' + solar.y + '.' + pad(solar.m) + '.' + pad(solar.d) + ' ' + share;

  /* 더 보기 1 — 오늘의 풀이 */
  var d1 = rowsHTML([
    ['일진', '<b>' + ganjiToday() + '</b> <span>· ' + TODAY.jie.name + ' 이후</span>'],
    ['십신', '<b>' + set.god + '</b> <span>— ' + (GOD_PLAIN[set.god] || '') + '</span><br>' + esc(GOD_LINE[set.god] || '')],
    ['오행', '<b>부족 ' + EL_NAME[set.lack] + '(' + set.counts[set.lack] + ') · 과다 ' + EL_NAME[set.excess] + '(' + set.counts[set.excess] + ')</b><br>' +
      esc(set.useExcess ? EL_LINE.excess[set.excess] : EL_LINE.lack[set.lack])],
    ['별자리', '<b>' + zod.n + '</b> <span>· ' + zod.t + '</span>'],
    ['띠', '<b>' + ttiOf(solar.y) + '띠</b> <span>· ' + GAN[p.year.stem] + ZHI[p.year.branch] + '년</span>']
  ]) + '<div style="height:12px"></div>' + luckHTML(profile.key);

  /* 더 보기 3 — 사주 원국·근거 */
  var d3 = pillarsHTML(p) + elemsHTML(set.counts, set.lack, set.excess) +
    '<p style="margin-top:12px"><b>오늘</b> ' + TODAYSTR + ' · 일진 ' + GAN[TODAY.stem] + ZHI[TODAY.branch] +
    ' · 월건 ' + GAN[TODAY.mStem] + ZHI[TODAY.jie.br] + ' (' + TODAY.jie.name + ' 이후)<br>' +
    '<b>사주</b> ' + esc(Ganji(p)) + '<br>' +
    '<b>기준</b> 연주는 입춘, 월주는 절기 시각(태양황경 15° 단위), 일주는 60갑자 연속 계산, 23시 이후 출생은 다음 날 일진(조자시)으로 계산했습니다. 절기 시각은 분 단위에서 1~2분 차이가 날 수 있습니다.</p>';

  var opposite = set.opposite;
  var cfg = {
    tag: tag,
    situRow: situChips(),
    headline: AXIS_LINE[axis][pole],
    axis: axis, pole: pole,
    note: '오늘 십신 ' + set.god,
    reason: esc(set.god) + ' → <b>' + esc(axisName) + '</b> 쪽에서 골랐습니다.',
    quote: set.empathy,
    action: set.action,
    opposite: opposite,
    details: [
      { title:'자세히 보기 · 오늘의 풀이', html: d1 },
      { title:'반대편 문장', html: opposite
          ? '<p>' + esc(opposite[1]) + '</p><p>— ' + esc(opposite[2]) + ' · No.' + opposite[0] +
            ' · ' + esc(pairName(opposite.axis, opposite.pole)) + '</p>' +
            '<div class="qacts"><button class="btn" type="button" data-act="opp">문장 복사</button></div>'
          : '<p>오늘은 반대편 문장을 고르지 않았습니다.</p>' },
      { title:'사주 원국 · 계산 근거', html: d3 }
    ]
  };
  paintRes(el('r-saju'), cfg, scroll !== false);
}
function Ganji(p){
  var s = GAN[p.year.stem] + ZHI[p.year.branch] + ' ' + GAN[p.month.stem] + ZHI[p.month.branch] + ' ' + GAN[p.day.stem] + ZHI[p.day.branch];
  if(p.hour) s += ' ' + GAN[p.hour.stem] + ZHI[p.hour.branch];
  return s;
}

/* ───────────────────────── ② 띠 ───────────────────────── */
var TTI_AXIS = {
  0:[15,0], 1:[11,1], 2:[0,0], 3:[9,1], 4:[3,0], 5:[10,0],
  6:[4,0], 7:[7,0], 8:[2,0], 9:[13,0], 10:[1,0], 11:[8,0]
};
var TTI_EM = ['🐭','🐮','🐯','🐰','🐲','🐍','🐴','🐑','🐵','🐔','🐶','🐷'];
var TTI_DESC = [
  '빠르게 기회를 읽는 쪽입니다. 눈앞의 이익을 놓치지 않지만, 계산이 앞서면 사람이 멀어집니다.',
  '한 번 정한 길을 오래 가는 쪽입니다. 느린 것이 아니라 끝까지 가는 방식입니다.',
  '먼저 움직이는 쪽입니다. 속도가 강점이고, 그 속도가 사람을 지치게 하기도 합니다.',
  '살피고 나서 움직이는 쪽입니다. 조심스러움이 약점처럼 보여도 대개 정확합니다.',
  '판을 키우는 쪽입니다. 크게 잡는 대신 마무리가 흐려지기 쉽습니다.',
  '속을 읽는 쪽입니다. 말보다 눈치로 먼저 알아서 설명이 부족해 보입니다.',
  '앞으로 달리는 쪽입니다. 멈추는 법을 익히면 훨씬 멀리 갑니다.',
  '품고 가는 쪽입니다. 남의 사정을 먼저 보다가 내 몫을 놓치기 쉽습니다.',
  '재주로 푸는 쪽입니다. 여러 길을 아는 대신 하나를 끝내는 힘이 약해질 수 있습니다.',
  '정확하게 매듭짓는 쪽입니다. 기준이 높아 남에게도 그 기준을 들이대기 쉽습니다.',
  '한번 믿으면 끝까지 가는 쪽입니다. 그 믿음이 상처가 될 때가 있습니다.',
  '넉넉하게 받아들이는 쪽입니다. 미루는 습관만 조심하면 오래 갑니다.'
];
function buildTti(){
  var box = el('ttiBtns');
  box.innerHTML = TTI.map(function(nm, i){
    return '<button class="pickbtn" type="button" data-tti="' + i + '" aria-pressed="false">' +
      '<span class="em" aria-hidden="true">' + TTI_EM[i] + '</span><span>' + nm + '띠</span></button>';
  }).join('');
  box.addEventListener('click', function(e){
    var b = e.target.closest('[data-tti]'); if(!b) return;
    var i = +b.dataset.tti;
    [].forEach.call(box.querySelectorAll('.pickbtn'), function(x){
      x.setAttribute('aria-pressed', +x.dataset.tti === i ? 'true' : 'false');
    });
    renderTti(i, true);
  });
}
function renderTti(i, scroll){
  var axis = TTI_AXIS[i][0];
  var seed = hash32('tti|' + i + '|' + TODAYSTR);
  var pole = seed % 2;
  var rel = branchRelation(TODAY.branch, i);
  var key = 'tti' + i;
  var q = pickSlim(key, axis, pole, seed + 7, {});
  if(!q) q = pickSlim(key, axis, pole, seed + 11, {});
  if(!q) return;
  var oq = pickQuote(key, axis, 1 - pole, seed + 23, { avoid:[q[0]] });

  var relLine = rel === '충'
    ? '오늘 일진(' + ganjiToday() + ')과 내 띠가 부딪히는 자리입니다. 결정은 하루 미뤄도 됩니다.'
    : rel === '합'
      ? '오늘 일진(' + ganjiToday() + ')과 내 띠가 맞물리는 자리입니다. 미뤄 둔 말을 꺼내기 좋습니다.'
      : '오늘 일진(' + ganjiToday() + ')과 내 띠는 크게 부딪히지 않습니다. 평소 속도대로 가면 됩니다.';

  var cfg = {
    tag: '띠 · ' + TTI[i] + '띠',
    situRow: '',
    headline: AXIS_LINE[axis][pole],
    axis: axis, pole: pole,
    note: TTI[i] + '띠 · ' + EL_NAME[ZHI_EL[i]] + ' 기운',
    reason: esc(TTI[i]) + '띠의 기질 → <b>' + esc(pairName(axis, pole)) + '</b> 쪽에서 골랐습니다.',
    quote: q,
    action: ACTIONS[axis][pole],
    opposite: oq,
    details: [
      { title:'자세히 보기 · 오늘의 풀이', html:
          rowsHTML([
            ['띠', '<b>' + TTI[i] + '띠 (' + TTI_HAN[i] + ')</b> <span>· ' + EL_NAME[ZHI_EL[i]] + ' 기운</span>'],
            ['기질', esc(TTI_DESC[i])],
            ['오늘', esc(relLine)]
          ]) },
      { title:'반대편 문장', html: oq
          ? '<p>' + esc(oq[1]) + '</p><p>— ' + esc(oq[2]) + ' · No.' + oq[0] + ' · ' + esc(pairName(oq.axis, oq.pole)) + '</p>' +
            '<div class="qacts"><button class="btn" type="button" data-act="opp">문장 복사</button></div>'
          : '<p>오늘은 반대편 문장을 고르지 않았습니다.</p>' }
    ]
  };
  paintRes(el('r-tti'), cfg, scroll);
}

/* ───────────────────────── ③ 별자리 ───────────────────────── */
var ZOD_DESC = {
  '물병':'멀찍이 서서 전체를 보는 쪽입니다. 가까운 사람에게는 무심해 보일 수 있습니다.',
  '물고기':'분위기를 먼저 받아들이는 쪽입니다. 경계가 얇아 사람에게 잘 젖습니다.',
  '양':'먼저 부딪히는 쪽입니다. 시작이 빠른 대신 마무리에서 힘이 빠지기 쉽습니다.',
  '황소':'한 번 잡으면 놓지 않는 쪽입니다. 버티는 힘이 세고, 바꾸는 데 시간이 걸립니다.',
  '쌍둥이':'두 갈래로 생각하는 쪽입니다. 말이 빠르고, 결정은 늦습니다.',
  '게':'품고 지키는 쪽입니다. 안전한 자리에서 힘이 나고, 낯선 자리에서 작아집니다.',
  '사자':'드러내는 쪽입니다. 인정받을 때 힘이 나고, 무시당할 때 크게 흔들립니다.',
  '처녀':'정리하고 맞추는 쪽입니다. 기준이 높아 스스로를 자주 깎습니다.',
  '천칭':'균형을 재는 쪽입니다. 판단이 늦지만 한 번 정하면 두 쪽 다 설명할 수 있습니다.',
  '전갈':'깊이 들어가는 쪽입니다. 한 번 마음먹으면 끝까지 가고, 끊는 것도 단호합니다.',
  '사수':'넓히는 쪽입니다. 지금 자리보다 다음 자리를 먼저 봅니다.',
  '염소':'쌓아 올리는 쪽입니다. 목표가 멀어도 한 칸씩 채웁니다.'
};
function buildZod(){
  var box = el('zodBtns');
  box.innerHTML = ZODIAC.map(function(z, i){
    return '<button class="pickbtn" type="button" data-zod="' + i + '" aria-pressed="false">' +
      '<span class="em" aria-hidden="true">' + z.g + '</span><span>' + z.k + '자리</span>' +
      '<span class="rng">' + z.range + '</span></button>';
  }).join('');
  box.addEventListener('click', function(e){
    var b = e.target.closest('[data-zod]'); if(!b) return;
    var i = +b.dataset.zod;
    [].forEach.call(box.querySelectorAll('.pickbtn'), function(x){
      x.setAttribute('aria-pressed', +x.dataset.zod === i ? 'true' : 'false');
    });
    renderZod(i, true);
  });
}
function renderZod(i, scroll){
  var z = ZODIAC[i];
  var axis = z.axis;
  var seed = hash32('zod|' + z.k + '|' + TODAYSTR);
  var pole = seed % 2;
  var key = 'zod' + i;
  var q = pickSlim(key, axis, pole, seed + 7, {});
  if(!q) q = pickSlim(key, axis, pole, seed + 11, {});
  if(!q) return;
  var oq = pickQuote(key, axis, 1 - pole, seed + 23, { avoid:[q[0]] });

  var cfg = {
    tag: '별자리 · ' + z.n,
    situRow: '',
    headline: AXIS_LINE[axis][pole],
    axis: axis, pole: pole,
    note: z.n + ' · ' + z.range,
    reason: esc(z.n) + '의 기질 「' + esc(z.t) + '」 → <b>' + esc(pairName(axis, pole)) + '</b> 쪽에서 골랐습니다.',
    quote: q,
    action: ACTIONS[axis][pole],
    opposite: oq,
    details: [
      { title:'자세히 보기 · 오늘의 풀이', html:
          rowsHTML([
            ['별자리', '<b>' + z.n + ' (' + z.g + ')</b> <span>· ' + z.range + '</span>'],
            ['기질', '<b>' + z.t + '</b> — ' + esc(ZOD_DESC[z.k] || '')],
            ['오늘', '<span>일진 ' + ganjiToday() + '. 별자리는 양력 생일로만 맞추고, 문장은 오늘 고른 축에서 뽑습니다.</span>']
          ]) },
      { title:'반대편 문장', html: oq
          ? '<p>' + esc(oq[1]) + '</p><p>— ' + esc(oq[2]) + ' · No.' + oq[0] + ' · ' + esc(pairName(oq.axis, oq.pole)) + '</p>' +
            '<div class="qacts"><button class="btn" type="button" data-act="opp">문장 복사</button></div>'
          : '<p>오늘은 반대편 문장을 고르지 않았습니다.</p>' }
    ]
  };
  paintRes(el('r-zod'), cfg, scroll);
}

/* ───────────────────────── ④ 타로 ───────────────────────── */
var TAROT = [
  { n:'바보',    em:'🌱', axis:0,  pole:0, line:'아직 정해지지 않은 것이 오늘의 가장 큰 무기입니다.', d:'아무것도 정하지 않은 상태로 한 걸음 내딛는 카드. 준비가 끝난 뒤에 시작하는 게 아니라, 시작하면서 준비가 붙습니다.' },
  { n:'마법사',  em:'🕯️', axis:4,  pole:0, line:'가진 도구는 이미 다 있습니다. 오늘은 도구를 꺼내는 날입니다.', d:'손에 쥔 것을 실제 결과로 바꾸는 카드. 재주보다 착수 순서가 결과를 가릅니다.' },
  { n:'여사제',  em:'🌙', axis:9,  pole:1, line:'지금은 말보다 눈치가 앞서는 날입니다. 아는 것을 다 말하지 마십시오.', d:'드러내지 않고 지켜보는 카드. 답은 이미 안에 있고, 오늘은 그것을 꺼내지 않는 편이 낫습니다.' },
  { n:'여황',    em:'🌾', axis:8,  pole:0, line:'지금 있는 것으로 충분한 날입니다. 더 채우기보다 돌보십시오.', d:'기르고 돌보는 카드. 사람과 일 모두, 오늘은 키우는 쪽이 맞습니다.' },
  { n:'황제',    em:'🏛️', axis:5,  pole:0, line:'오늘은 기준을 하나 세우는 쪽이 낫습니다. 세운 기준은 오늘만 지키십시오.', d:'질서와 책임의 카드. 감정보다 규칙이 일을 굴립니다.' },
  { n:'연인',    em:'🤝', axis:2,  pole:0, line:'혼자 정하지 말고 한 사람에게 물어보십시오. 오늘 답은 사람에게 있습니다.', d:'선택과 관계의 카드. 마음이 가는 쪽을 고르되, 그 선택이 누구에게 닿는지 보십시오.' },
  { n:'힘',      em:'🦁', axis:7,  pole:0, line:'세게 누르지 않아도 되는 날입니다. 오래 버티는 쪽이 이깁니다.', d:'부드러운 힘의 카드. 소리 지르지 않고 끝까지 가는 방식이 통합니다.' },
  { n:'수레바퀴', em:'🎡', axis:11, pole:0, line:'흐름이 바뀌는 자리입니다. 버티기보다 방향을 잡으십시오.', d:'전환과 타이밍의 카드. 같은 노력도 시점에 따라 결과가 달라집니다.' },
  { n:'변화',    em:'🍂', axis:8,  pole:1, line:'하나를 접어야 다음이 들어옵니다. 오늘은 비우는 쪽입니다.', d:'끝과 시작의 카드. 잃는 것처럼 보이는 정리가 자리를 만듭니다.' },
  { n:'절제',    em:'⚖️', axis:13, pole:1, line:'오늘은 계획을 조금 흘려도 됩니다. 맞추는 것이 이기는 게 아닙니다.', d:'조율과 균형의 카드. 과하지 않게, 모자라지 않게 나누는 일이 핵심입니다.' },
  { n:'별',      em:'✨', axis:6,  pole:0, line:'오늘은 좋은 쪽으로 한 번 기대 봐도 되는 날입니다.', d:'희망과 회복의 카드. 근거는 조금 늦게 붙어도 됩니다.' },
  { n:'달',      em:'🌊', axis:10, pole:1, line:'확실하지 않은 것이 많습니다. 오늘은 결론보다 확인입니다.', d:'불안과 직관의 카드. 보이는 것과 실제가 다를 수 있으니 한 번 더 확인하십시오.' },
  { n:'태양',    em:'☀️', axis:9,  pole:0, line:'오늘은 숨기지 말고 말해도 되는 날입니다.', d:'드러남과 기쁨의 카드. 준비한 사람에게는 오늘 말할 자리가 열립니다.' },
  { n:'세계',    em:'🌍', axis:3,  pole:0, line:'한 칸 더 올려도 되는 날입니다. 다만 올린 목표는 오늘 증명하지 마십시오.', d:'완성과 다음 단계의 카드. 끝을 확인한 사람만 다음을 시작할 수 있습니다.' }
];
function drawTarot(){
  var idx = shuffle(TAROT.map(function(_, i){ return i; }), hash32('tarot|' + TODAYSTR));
  return idx.slice(0, 5);
}
function buildTarot(){
  var box = el('tCards');
  box.innerHTML = '';
  drawTarot().forEach(function(ci, pos){
    var c = TAROT[ci];
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tcard';
    b.dataset.pos = pos;
    b.setAttribute('aria-label', '카드 ' + (pos + 1) + ' 뒤집기');
    b.innerHTML = '<div class="tinner">' +
      '<div class="face back"><span class="mk">✦</span><span class="bk">글반장</span></div>' +
      '<div class="face front" aria-hidden="true"><span class="em" aria-hidden="true">' + c.em + '</span><span class="nm">' + esc(c.n) + '</span></div>' +
      '</div>';
    b.classList.add('deal');
    b.style.animationDelay = (pos * 80) + 'ms';
    b.addEventListener('click', function(){
      if(b.classList.contains('flip')) return;
      [].forEach.call(box.querySelectorAll('.tcard'), function(x){ if(x !== b) x.classList.add('dim'); });
      b.classList.add('flip', 'chosen');
      try{ if(navigator.vibrate) navigator.vibrate(10); }catch(e){}
      var fr = b.querySelector('.face.front'); if(fr) fr.removeAttribute('aria-hidden');
      setTimeout(function(){ renderTarot(c, pos, true); }, 260);
    });
    box.appendChild(b);
  });
  el('r-tarot').hidden = true;
}
function renderTarot(c, pos, scroll){
  var key = 'tarot';
  var seed = hash32('tarot|' + TODAYSTR + '|' + pos + '|' + c.n);
  var q = pickSlim(key, c.axis, c.pole, seed + 7, {});
  if(!q) q = pickSlim(key, c.axis, c.pole, seed + 11, {});
  if(!q) return;
  var oq = pickQuote(key, c.axis, 1 - c.pole, seed + 23, { avoid:[q[0]] });

  var cfg = {
    tag: '타로 · ' + c.n,
    situRow: '',
    headline: c.line,
    axis: c.axis, pole: c.pole,
    note: '',
    reason: '카드 「' + esc(c.n) + '」의 결 → <b>' + esc(pairName(c.axis, c.pole)) + '</b> 쪽에서 골랐습니다.',
    quote: q,
    action: ACTIONS[c.axis][c.pole],
    opposite: oq,
    details: [
      { title:'자세히 보기 · 이 카드의 뜻', html:
          rowsHTML([
            ['카드', '<b>' + c.n + ' (' + c.em + ')</b>'],
            ['뜻', esc(c.d)],
            ['연결', '<span>이 카드의 결에 맞춰 「' + esc(pairName(c.axis, c.pole)) + '」 축에서 문장을 골랐습니다.</span>']
          ]) },
      { title:'반대편 문장', html: oq
          ? '<p>' + esc(oq[1]) + '</p><p>— ' + esc(oq[2]) + ' · No.' + oq[0] + ' · ' + esc(pairName(oq.axis, oq.pole)) + '</p>' +
            '<div class="qacts"><button class="btn" type="button" data-act="opp">문장 복사</button></div>'
          : '<p>오늘은 반대편 문장을 고르지 않았습니다.</p>' }
    ]
  };
  paintRes(el('r-tarot'), cfg, scroll);
}

/* ───────────────────────── 탭 ───────────────────────── */
function selectTab(name){
  [].forEach.call(document.querySelectorAll('.tab'), function(b){
    b.setAttribute('aria-selected', b.dataset.tab === name ? 'true' : 'false');
  });
  ['saju','tti','zod','tarot'].forEach(function(k){ el('p-' + k).hidden = (k !== name); });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
[].forEach.call(document.querySelectorAll('.tab'), function(b){
  b.addEventListener('click', function(){ selectTab(b.dataset.tab); });
});

/* ───────────────────────── 테마 ───────────────────────── */
el('theme-btn').addEventListener('click', function(){
  var dark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', dark ? 'light' : 'dark');
  try{ localStorage.setItem('gb_theme', dark ? 'light' : 'dark'); }catch(e){}
});

/* ───────────────────────── 입력 폼 ───────────────────────── */
var F = { cal:'solar' };
(function buildForm(){
  var y0 = el('f-year'), m0 = el('f-month'), d0 = el('f-day'), h0 = el('f-hour');
  var now = new Date();
  for(var y = 1930; y <= now.getFullYear(); y++){
    var o = document.createElement('option'); o.value = y; o.textContent = y + '년'; y0.appendChild(o);
  }
  y0.value = 1980;
  for(var m = 1; m <= 12; m++){ var o2 = document.createElement('option'); o2.value = m; o2.textContent = m + '월'; m0.appendChild(o2); }
  m0.value = 6;

  function fillDays(){
    var y = +y0.value, m = +m0.value, max = 31;
    if(F.cal === 'solar'){ max = new Date(y, m, 0).getDate(); }
    else { if(m < 1) m = 1; max = lunarMonthMax(y, m, el('f-leap').checked); }
    var cur = +d0.value || 4;
    d0.textContent = '';
    for(var d = 1; d <= max; d++){ var o3 = document.createElement('option'); o3.value = d; o3.textContent = d + '일'; d0.appendChild(o3); }
    d0.value = Math.min(cur, max);
  }
  fillDays();
  d0.value = 4;

  h0.innerHTML = '';
  var ou = document.createElement('option'); ou.value = ''; ou.textContent = '모름'; h0.appendChild(ou);
  for(var h = 0; h < 24; h++){ var o4 = document.createElement('option'); o4.value = h; o4.textContent = pad(h) + '시'; h0.appendChild(o4); }
  h0.value = '';

  function syncLeap(){
    var y = +y0.value, m = +m0.value, wrap = el('f-leap').closest('.leapwrap');
    var show = (F.cal === 'lunar' && leapMonth(y) === m);
    if(wrap) wrap.style.opacity = show ? '1' : '.45';
    if(!show) el('f-leap').checked = false;
  }
  F.syncLeap = syncLeap;
  syncLeap();

  y0.addEventListener('change', function(){ syncLeap(); fillDays(); });
  m0.addEventListener('change', function(){ syncLeap(); fillDays(); });
  el('f-leap').addEventListener('change', fillDays);
  el('cal-solar').addEventListener('click', function(){
    F.cal = 'solar'; el('cal-solar').setAttribute('aria-pressed','true'); el('cal-lunar').setAttribute('aria-pressed','false');
    syncLeap(); fillDays();
  });
  el('cal-lunar').addEventListener('click', function(){
    F.cal = 'lunar'; el('cal-lunar').setAttribute('aria-pressed','true'); el('cal-solar').setAttribute('aria-pressed','false');
    syncLeap(); fillDays();
  });
})();

document.addEventListener('click', function(e){
  var b = e.target.closest ? e.target.closest('#situSaju .sbtn, #r-saju .sbtn') : null;
  if(!b) return;
  setSitu(b.dataset.situ || '');
});

function showErr(msg){ var b = el('errBox'); b.textContent = msg; b.classList.add('on'); }
function hideErr(){ el('errBox').classList.remove('on'); }

function runFortune(y, m, d, hour, cal, isLeap){
  hideErr();
  var solar = { y:y, m:m, d:d };
  if(cal === 'lunar'){
    if(isLeap && leapMonth(y) !== m){ showErr('선택한 음력 ' + y + '년 ' + m + '월에는 윤달이 없습니다.'); return; }
    var maxD = lunarMonthMax(y, m, isLeap);
    if(d > maxD){ showErr('음력 ' + y + '년 ' + (isLeap ? '윤' : '') + m + '월은 ' + maxD + '일까지입니다.'); return; }
    solar = lunarToSolar(y, m, d, isLeap);
  } else {
    var dt = new Date(y, m - 1, d);
    if(dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d){ showErr('없는 날짜입니다.'); return; }
  }
  var pillars = fourPillars(solar.y, solar.m, solar.d, hour);
  var key = hash32(solar.y + '-' + solar.m + '-' + solar.d + '-' + (hour == null ? 'x' : hour)).toString(36);
  renderSaju({ key:key, cal:cal, input:{ y:y, m:m, d:d, leap:isLeap }, solar:solar, hour:hour, pillars:pillars }, true);
  try{ localStorage.setItem('gb_f_last', JSON.stringify({ y:y, m:m, d:d, h:hour, cal:cal, leap:!!isLeap })); }catch(e){}
}
el('go').addEventListener('click', function(){
  if(!DATA) return;
  runFortune(+el('f-year').value, +el('f-month').value, +el('f-day').value,
    el('f-hour').value === '' ? null : +el('f-hour').value, F.cal, el('f-leap').checked);
});

/* 지난번 입력 되살리기 */
(function lastProfile(){
  var o = null;
  try{ o = JSON.parse(localStorage.getItem('gb_f_last') || 'null'); }catch(e){}
  if(!o) return;
  F.cal = o.cal === 'lunar' ? 'lunar' : 'solar';
  el('cal-solar').setAttribute('aria-pressed', F.cal === 'solar' ? 'true' : 'false');
  el('cal-lunar').setAttribute('aria-pressed', F.cal === 'lunar' ? 'true' : 'false');
  el('f-year').value = o.y; el('f-month').value = o.m;
  if(F.syncLeap) F.syncLeap();
  el('f-day').value = o.d; el('f-hour').value = o.h == null ? '' : o.h;
  el('f-leap').checked = !!o.leap;
})();

/* 다시 뽑기 */
el('tRedraw').addEventListener('click', function(){
  [].forEach.call(el('tCards').querySelectorAll('.tcard'), function(x){ x.classList.remove('flip','dim','chosen'); });
  el('r-tarot').hidden = true;
  el('r-tarot').innerHTML = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ───────────────────────── 시작 ───────────────────────── */
buildTti();
buildZod();
buildTarot();
bindBox(el('r-saju'));
bindBox(el('r-tti'));
bindBox(el('r-zod'));
bindBox(el('r-tarot'));
syncSituBtns();
window.__showErrs = true;

fetch('fortune-data.json?v=20261216')
  .then(function(r){ if(!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
  .then(function(d){
    DATA = d;
    el('dataState').textContent = '문장 ' + d.items.length.toLocaleString('ko-KR') + '건 연결됨';
    el('go').disabled = false;
  })
  .catch(function(e){
    el('dataState').textContent = '데이터를 불러오지 못했습니다';
    showErr('문장 데이터(fortune-data.json)를 불러오지 못했습니다. (' + e.message + ')');
  });
