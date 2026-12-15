/* ───────────────────────── 기본 상수 ───────────────────────── */
var GAN  = ['갑','을','병','정','무','기','경','신','임','계'];
var GANH = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
var ZHI  = ['자','축','인','묘','진','사','오','미','신','유','술','해'];
var ZHIH = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
var GAN_EL  = [0,0,1,1,2,2,3,3,4,4];              /* 목화토금수 */
var ZHI_EL  = [4,2,0,0,2,1,1,2,3,3,2,4];
var EL_NAME = ['목','화','토','금','수'];
var EL_HAN  = ['木','火','土','金','水'];
var TEN     = ['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];
var DAY_MS  = 86400000;

/* 음력 테이블: manseryeok (MIT, © Yoohyojun) dist/calendar/lunar-data.js 1391~2100 */
var LUNAR_DATA = [
  0x06530, 0x16a9c, 0x05aa0, 0x0ab50, 0x12b58, 0x02b60, 0x0a370, 0x052e5, 0x0d160, 0x0e4b0, 0x15523, 0x0daa0,
  0x15b4b, 0x056d0, 0x02ae0, 0x1a1d7, 0x0a2d0, 0x0d150, 0x1c954, 0x0b520, 0x1b68c, 0x0ada0, 0x055d0, 0x125b9,
  0x045b0, 0x0a2b0, 0x1a2b5, 0x0a950, 0x0b520, 0x16aa1, 0x0ab60, 0x155ac, 0x04b70, 0x04570, 0x15177, 0x052b0,
  0x06950, 0x16954, 0x05aa0, 0x1ab4c, 0x0a6e0, 0x04ae0, 0x1a4e8, 0x0a560, 0x0d2a0, 0x0eaa6, 0x0d550, 0x056a0,
  0x195a2, 0x095d0, 0x14adb, 0x049b0, 0x0a4d0, 0x1d0d7, 0x0b2a0, 0x0b550, 0x06d53, 0x02da0, 0x095b0, 0x11571,
  0x049b0, 0x1a479, 0x064b0, 0x06a90, 0x1aaa6, 0x06b50, 0x02b60, 0x0aae2, 0x09370, 0x1496b, 0x0c960, 0x0e4b0,
  0x16927, 0x0daa0, 0x05ad0, 0x116d3, 0x026e0, 0x092e0, 0x192d2, 0x0c950, 0x1d459, 0x0b4a0, 0x0b690, 0x155a6,
  0x055b0, 0x025d0, 0x0a5b2, 0x092b0, 0x1a93a, 0x06950, 0x074a0, 0x1b4a8, 0x0ab60, 0x053b0, 0x02b74, 0x02570,
  0x052b0, 0x152b1, 0x06950, 0x16a59, 0x05aa0, 0x0ab50, 0x146d5, 0x04ae0, 0x0a570, 0x144e3, 0x0d2a0, 0x1d94b,
  0x0b550, 0x056a0, 0x195a7, 0x095d0, 0x04ae0, 0x0a9b4, 0x0a4d0, 0x0d250, 0x1aaa1, 0x0b550, 0x15659, 0x02da0,
  0x095b0, 0x14375, 0x04970, 0x0a4b0, 0x1a4b4, 0x06a90, 0x1ad4c, 0x05b50, 0x02b60, 0x194e8, 0x092f0, 0x04970,
  0x06964, 0x0d4a0, 0x1ea4c, 0x0d690, 0x056d0, 0x12b5a, 0x026e0, 0x092e0, 0x0cad6, 0x0c950, 0x0d4a0, 0x1b4a2,
  0x0b590, 0x156cc, 0x055b0, 0x025d0, 0x191b7, 0x092b0, 0x0a950, 0x1b155, 0x06ca0, 0x0ad50, 0x12b61, 0x04bb0,
  0x12579, 0x02570, 0x052b0, 0x0aaa6, 0x0e950, 0x06aa0, 0x19aa3, 0x0ab50, 0x14b5b, 0x04ae0, 0x0a570, 0x150d7,
  0x0d260, 0x0d950, 0x15555, 0x056a0, 0x096d0, 0x115d2, 0x04ae0, 0x1a4ba, 0x0a4d0, 0x0d250, 0x1d296, 0x0b550,
  0x035a0, 0x0aba2, 0x095b0, 0x149bc, 0x04970, 0x0a4b0, 0x0b2b8, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09370,
  0x052f2, 0x04970, 0x064e9, 0x0d4a0, 0x0ea50, 0x16a96, 0x056d0, 0x02b60, 0x185e3, 0x092e0, 0x0c97b, 0x0a950,
  0x0d4a0, 0x0daa8, 0x0b550, 0x056b0, 0x02db4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b4d9, 0x06aa0, 0x0ad50,
  0x05756, 0x04bb0, 0x025b0, 0x14573, 0x052b0, 0x1a94b, 0x0e950, 0x06aa0, 0x0ada8, 0x09b50, 0x04b60, 0x0aae4,
  0x0a4f0, 0x05260, 0x1d262, 0x0d550, 0x15a9a, 0x056a0, 0x096d0, 0x149d6, 0x049e0, 0x0a4d0, 0x0d4d4, 0x0d250,
  0x0d53b, 0x0b540, 0x0b5a0, 0x195a8, 0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0aa50, 0x0ea51, 0x06d40, 0x0adbb,
  0x02b60, 0x09370, 0x04af6, 0x04970, 0x064b0, 0x074a3, 0x0da50, 0x06b5b, 0x056d0, 0x02ae0, 0x093e7, 0x092e0,
  0x0c960, 0x1d155, 0x0d4a0, 0x0da50, 0x15553, 0x056a0, 0x0a7a7, 0x0a5d0, 0x092d0, 0x0aab6, 0x0a950, 0x0b4a0,
  0x0baa4, 0x0ad50, 0x055a0, 0x18ba2, 0x0a5b0, 0x05377, 0x052b0, 0x06930, 0x17155, 0x06aa0, 0x0ad50, 0x05b53,
  0x04b60, 0x0a5e8, 0x0a4e0, 0x0d260, 0x0ea66, 0x0d520, 0x0daa0, 0x166a4, 0x056d0, 0x04ae0, 0x0a9d3, 0x0a4d0,
  0x0d2b7, 0x0b250, 0x0d520, 0x1d545, 0x0b5a0, 0x055d0, 0x055b3, 0x049b0, 0x06577, 0x0a4b0, 0x0aa50, 0x0b656,
  0x06d20, 0x0ada0, 0x05b64, 0x09370, 0x04970, 0x06973, 0x064d0, 0x06aa7, 0x0da50, 0x05aa0, 0x0aec5, 0x0aae0,
  0x092e0, 0x0d2e3, 0x0c960, 0x1d458, 0x0d4a0, 0x0d550, 0x15956, 0x056a0, 0x0a6d0, 0x055d4, 0x052d0, 0x0a950,
  0x1c953, 0x0b4a0, 0x1b4a7, 0x0ad50, 0x055a0, 0x1a3a5, 0x0a5b0, 0x052b0, 0x0b173, 0x06930, 0x06ab9, 0x06aa0,
  0x0ab50, 0x04f56, 0x04b60, 0x0a570, 0x052e4, 0x0d160, 0x0e930, 0x07523, 0x0daa0, 0x15aa7, 0x056d0, 0x04ae0,
  0x1a1d5, 0x0a2d0, 0x0d150, 0x0da54, 0x0b520, 0x0d6a9, 0x0ada0, 0x055d0, 0x129b6, 0x045b0, 0x0a2b0, 0x0b2b5,
  0x0a950, 0x0b520, 0x1ab22, 0x0ad60, 0x15567, 0x05370, 0x04570, 0x06575, 0x052b0, 0x06950, 0x07953, 0x05aa0,
  0x0ab6a, 0x0a6d0, 0x04ae0, 0x0a6e6, 0x0a560, 0x0d2a0, 0x0eaa5, 0x0d550, 0x05aa0, 0x0b6a3, 0x0a6d0, 0x04bd7,
  0x04ab0, 0x0a8d0, 0x0d555, 0x0b2a0, 0x0b550, 0x05d54, 0x04da0, 0x095d0, 0x05572, 0x049b0, 0x0a976, 0x064b0,
  0x06a90, 0x0baa4, 0x06b50, 0x02ba0, 0x0ab62, 0x09370, 0x052e6, 0x0d160, 0x0e4b0, 0x06d25, 0x0da90, 0x05b50,
  0x036d3, 0x02ae0, 0x0a2e0, 0x0e2d2, 0x0c950, 0x0d556, 0x0b520, 0x0b690, 0x05da4, 0x055d0, 0x025d0, 0x0a5b3,
  0x0a2b0, 0x1a8b7, 0x0a950, 0x0b4a0, 0x1b2a5, 0x0ad50, 0x055b0, 0x02b74, 0x02570, 0x052f9, 0x052b0, 0x06950,
  0x06d56, 0x05aa0, 0x0ab50, 0x056d4, 0x04ae0, 0x0a570, 0x14563, 0x0d2a0, 0x1e8a7, 0x0d550, 0x05aa0, 0x0ada5,
  0x095d0, 0x04ae0, 0x0aab4, 0x0a4d0, 0x0d2b8, 0x0b290, 0x0b550, 0x05757, 0x02da0, 0x095d0, 0x04d75, 0x049b0,
  0x0a4b0, 0x1a4b3, 0x06a90, 0x0ad98, 0x06b50, 0x02b60, 0x19365, 0x09370, 0x04970, 0x06964, 0x0e4a0, 0x0ea6a,
  0x0da90, 0x05ad0, 0x12ad6, 0x02ae0, 0x092e0, 0x0cad5, 0x0c950, 0x0d4a0, 0x1d4a3, 0x0b690, 0x057a7, 0x055b0,
  0x025d0, 0x095b5, 0x092b0, 0x0a950, 0x0d954, 0x0b4a0, 0x0b550, 0x06d52, 0x055b0, 0x02776, 0x02570, 0x052b0,
  0x0aaa5, 0x0e950, 0x06aa0, 0x0baa3, 0x0ab50, 0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554,
  0x056a0, 0x09ad0, 0x055d2, 0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x0da95, 0x0b550, 0x056a0, 0x0ada2, 0x095d0,
  0x04bb7, 0x049b0, 0x0a4b0, 0x0b4b5, 0x06a90, 0x0ad40, 0x0bb54, 0x02b60, 0x095b0, 0x05372, 0x04970, 0x06566,
  0x0e4a0, 0x0ea50, 0x16a95, 0x05b50, 0x02b60, 0x18ae3, 0x092e0, 0x1c8d7, 0x0c950, 0x0d4a0, 0x1d8a6, 0x0b690,
  0x056d0, 0x125b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0d557, 0x0b4a0, 0x0b550, 0x15555, 0x04db0, 0x025b0,
  0x18573, 0x052b0, 0x0a9b8, 0x06950, 0x06aa0, 0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05270, 0x07263,
  0x0d950, 0x06b57, 0x056a0, 0x09ad0, 0x04dd5, 0x04ae0, 0x0a4e0, 0x0d4d4, 0x0d250, 0x0d598, 0x0b540, 0x0d6a0,
  0x195a6, 0x095b0, 0x049b0, 0x0a9b4, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0b756, 0x02b60, 0x095b0, 0x04b75,
  0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06d98, 0x05ad0, 0x02b60, 0x096e5, 0x092e0, 0x0c960, 0x0e954, 0x0d4a0,
  0x0da50, 0x07552, 0x056c0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5, 0x0a950, 0x0b4a0, 0x1b4a3, 0x0b550, 0x055d9,
  0x04ba0, 0x0a5b0, 0x05575, 0x052b0, 0x0a950, 0x0b954, 0x06aa0, 0x0ad50, 0x06b52, 0x04b60, 0x0a6e6, 0x0a570,
  0x05270, 0x06a65, 0x0d930, 0x05aa0, 0x0b6a3, 0x096d0, 0x04afb, 0x04ae0, 0x0a4d0, 0x1d0d6, 0x0d250, 0x0d520,
  0x0dd45, 0x0b6a0, 0x096d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0b250, 0x1b255, 0x06d40, 0x0ada0, 0x14b63,
  0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0, 0x092e0, 0x0d2e3, 0x0c960,
  0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4, 0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6,
  0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0, 0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60,
  0x0a570, 0x054e4, 0x0d160, 0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150,
  0x0f252, 0x0d520
];

var LUNAR_MIN = 1391;
var LUNAR_BASE = Date.UTC(1391,1,13);   /* 음력 1391-01-01 */

/* ───────────────────────── 음력 ↔ 양력 ───────────────────────── */
function leapMonth(y){ return LUNAR_DATA[y-LUNAR_MIN] & 0xf; }
function leapDays(y){
  var d = LUNAR_DATA[y-LUNAR_MIN];
  if((d & 0xf) === 0) return 0;
  return (d & 0x10000) ? 30 : 29;
}
function lunarMonthDays(y,m){ return (LUNAR_DATA[y-LUNAR_MIN] & (0x10000 >> m)) ? 30 : 29; }
function lunarYearDays(y){
  var s = 348, i = 0x8000;
  while(i > 0x8){ s += (LUNAR_DATA[y-LUNAR_MIN] & i) ? 1 : 0; i >>= 1; }
  return s + leapDays(y);
}
function lunarToSolar(y,m,d,isLeap){
  var off = 0, i;
  for(i=LUNAR_MIN;i<y;i++) off += lunarYearDays(i);
  for(i=1;i<m;i++){
    off += lunarMonthDays(y,i);
    if(leapMonth(y) > 0 && i === leapMonth(y)) off += leapDays(y);
  }
  if(isLeap && leapMonth(y) === m) off += lunarMonthDays(y,m);
  off += d - 1;
  var dt = new Date(LUNAR_BASE + off*DAY_MS);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth()+1, d: dt.getUTCDate() };
}
function lunarMonthMax(y,m,isLeap){
  if(isLeap && leapMonth(y) === m) return leapDays(y);
  return lunarMonthDays(y,m);
}

/* ───────────────────────── 60갑자 · 절기 ───────────────────────── */
function jdn(y,m,d){
  var a = Math.floor((14-m)/12), yy = y+4800-a, mm = m+12*a-3;
  return d + Math.floor((153*mm+2)/5) + 365*yy + Math.floor(yy/4) - Math.floor(yy/100) + Math.floor(yy/400) - 32045;
}
var JD_EPOCH = 2451544.5;            /* 2000-01-01T00:00:00Z */
var JD_EPOCH_MS = Date.UTC(2000,0,1);

function appLong(jd){
  var T = (jd - 2451545.0)/36525.0;
  var L0 = 280.46646 + 36000.76983*T + 0.0003032*T*T;
  var M = (357.52911 + 35999.05029*T - 0.0001537*T*T) * Math.PI/180;
  var C = (1.914602 - 0.004817*T - 0.000014*T*T)*Math.sin(M)
        + (0.019993 - 0.000101*T)*Math.sin(2*M)
        + 0.000289*Math.sin(3*M);
  var om = (125.04 - 1934.136*T) * Math.PI/180;
  var v = L0 + C - 0.00569 - 0.00478*Math.sin(om);
  return ((v % 360) + 360) % 360;
}
/* 목표 태양황경(도)에 도달하는 시점의 JD(TT) */
function termJD(year, deg){
  var m = {285:1,315:2,345:3,15:4,45:5,75:6,105:7,135:8,165:9,195:10,225:11,255:12}[deg];
  var jd = jdn(year,m,6) - 0.5;
  for(var i=0;i<40;i++){
    var d = appLong(jd) - deg;
    while(d > 180) d -= 360;
    while(d < -180) d += 360;
    jd -= d * (365.2422/360);
    if(Math.abs(d) < 1e-7) break;
  }
  return jd;
}
/* JD(TT) → 한국시각(UTC+9) 밀리초 */
function jdToKST(jd){
  var y = 2000 + (jd - 2451545.0)/365.25;
  var dt = 62.92 + 0.32217*(y-2000) + 0.005589*(y-2000)*(y-2000);  /* ΔT 근사(초) */
  return JD_EPOCH_MS + (jd - dt/86400 - JD_EPOCH + 9/24) * DAY_MS;
}

/* 12절(節): 태양황경 → 월지(자0 … 해11) */
var JIE = [
  {deg:315, br:2,  name:'입춘'}, {deg:345, br:3,  name:'경칩'},
  {deg:15,  br:4,  name:'청명'}, {deg:45,  br:5,  name:'입하'},
  {deg:75,  br:6,  name:'망종'}, {deg:105, br:7,  name:'소서'},
  {deg:135, br:8,  name:'입추'}, {deg:165, br:9,  name:'백로'},
  {deg:195, br:10, name:'한로'}, {deg:225, br:11, name:'입동'},
  {deg:255, br:0,  name:'대설'}, {deg:285, br:1,  name:'소한'}
];
function jieOfYear(y){
  return JIE.map(function(t){ return {br:t.br, name:t.name, deg:t.deg, ms:jdToKST(termJD(y,t.deg))}; });
}
var jieCache = {};
function allJie(y){
  var a = jieCache[y] || (jieCache[y] = jieOfYear(y));
  var b = jieCache[y-1] || (jieCache[y-1] = jieOfYear(y-1));
  return a.concat(b).sort(function(x,y2){ return x.ms - y2.ms; });
}
function ipchun(y){ var list = jieCache[y] || (jieCache[y] = jieOfYear(y)); for(var i=0;i<list.length;i++) if(list[i].name==='입춘') return list[i].ms; return null; }

/* 월간 기준: 년간 → 인월 천간 */
var MONTH_BASE = {0:2,5:2, 1:4,6:4, 2:6,7:6, 3:8,8:8, 4:0,9:0};

/* ───────────────────────── 사주 계산 ───────────────────────── */
/* birthMs: 한국시각 기준 밀리초, hour: 0~23 또는 null(모름) */
function fourPillars(y,m,d,hour){
  var solar = {y:y,m:m,d:d};
  var birth = Date.UTC(y, m-1, d, (hour==null?12:hour) - 9, 0, 0);
  var yy = y;
  var ip = ipchun(y);
  if(ip != null && birth < ip) yy = y - 1;               /* 연주는 입춘에 바뀐다 */

  var yStem = ((yy - 4) % 10 + 10) % 10;
  var yBranch = ((yy - 4) % 12 + 12) % 12;

  /* 월주: 출생 시각 이전의 마지막 절 */
  var list = allJie(y), cur = null;
  for(var i=0;i<list.length;i++){ if(list[i].ms <= birth) cur = list[i]; }
  if(!cur) cur = list[0];
  var mBranch = cur.br;
  var mStem = (MONTH_BASE[yStem] + ((mBranch - 2 + 12) % 12)) % 10;

  /* 일주 (조자시: 23시 이후는 다음 날 일진) */
  var dd = new Date(Date.UTC(y, m-1, d));
  if(hour != null && hour >= 23) dd = new Date(dd.getTime() + DAY_MS);
  var dayIdx = ((jdn(dd.getUTCFullYear(), dd.getUTCMonth()+1, dd.getUTCDate()) + 49) % 60 + 60) % 60;
  var dStem = dayIdx % 10, dBranch = dayIdx % 12;

  /* 시주 */
  var sBranch = null, sStem = null;
  if(hour != null){
    sBranch = Math.floor(((hour + 1) % 24) / 2);
    var hBase = {0:0,5:0, 1:2,6:2, 2:4,7:4, 3:6,8:6, 4:8,9:8}[dStem];
    sStem = (hBase + sBranch) % 10;
  }
  return {
    year:{stem:yStem, branch:yBranch}, month:{stem:mStem, branch:mBranch},
    day:{stem:dStem, branch:dBranch},
    hour: sStem==null ? null : {stem:sStem, branch:sBranch},
    term: cur
  };
}
/* 오행 분포: 천간 4 + 지지 4 */
function elementCount(p){
  var c = [0,0,0,0,0];
  c[GAN_EL[p.year.stem]]++; c[ZHI_EL[p.year.branch]]++;
  c[GAN_EL[p.month.stem]]++; c[ZHI_EL[p.month.branch]]++;
  c[GAN_EL[p.day.stem]]++; c[ZHI_EL[p.day.branch]]++;
  if(p.hour){ c[GAN_EL[p.hour.stem]]++; c[ZHI_EL[p.hour.branch]]++; }
  return c;
}
/* 십신: 일간 기준, 대상 천간 */
function tenGod(dayStem, targetStem){
  var de = GAN_EL[dayStem], te = GAN_EL[targetStem];
  var same = (dayStem % 2) === (targetStem % 2);
  if(te === de) return same ? '비견' : '겁재';
  if((de+1)%5 === te) return same ? '식신' : '상관';   /* 내가 생함 */
  if((de+2)%5 === te) return same ? '편재' : '정재';   /* 내가 극함 */
  if((de+3)%5 === te) return same ? '편관' : '정관';   /* 나를 극함 */
  return same ? '편인' : '정인';                        /* 나를 생함 */
}
function branchRelation(a,b){
  var chung = [[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]];
  var hap   = [[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
  var i;
  for(i=0;i<chung.length;i++){ if((chung[i][0]===a&&chung[i][1]===b)||(chung[i][1]===a&&chung[i][0]===b)) return '충'; }
  for(i=0;i<hap.length;i++){ if((hap[i][0]===a&&hap[i][1]===b)||(hap[i][1]===a&&hap[i][0]===b)) return '합'; }
  return '';
}
function todayInfo(now){
  var k = new Date(now.getTime() + 9*3600000);          /* 한국시각 필드 */
  var y = k.getUTCFullYear(), m = k.getUTCMonth()+1, d = k.getUTCDate();
  var hh = k.getUTCHours(), mm = k.getUTCMinutes();
  var nowKst = Date.UTC(y,m-1,d,hh,mm) - 9*3600000;      /* 실제 epoch */
  var idx = ((jdn(y,m,d) + 49) % 60 + 60) % 60;
  var list = allJie(y), cur = list[0];
  for(var i=0;i<list.length;i++){ if(list[i].ms <= nowKst) cur = list[i]; }
  var yStem = ((y - 4) % 10 + 10) % 10;
  if(ipchun(y) != null && nowKst < ipchun(y)) yStem = ((y-1-4)%10+10)%10;
  var mStem = (MONTH_BASE[yStem] + ((cur.br - 2 + 12) % 12)) % 10;
  return { y:y, m:m, d:d, dow:['일','월','화','수','목','금','토'][k.getUTCDay()],
           idx:idx, stem:idx%10, branch:idx%12, jie:cur, yStem:yStem, mStem:mStem };
}

/* ───────────────────────── 규칙표 ───────────────────────── */
/* 부족한 오행 → 보완 축 [축, 편(0=좌,1=우)] */
var SUPPLY = {
  0:[[11,0],[0,0]],            /* 목: A12 좌, A01 좌 */
  1:[[9,0],[2,0]],             /* 화: A10 좌, A03 좌 */
  2:[[13,0],[5,0]],            /* 토: A14 좌, A06 좌 */
  3:[[1,1],[7,1]],             /* 금: A02 우, A08 우 */
  4:[[8,1],[10,1],[14,0]]      /* 수: A09 우, A11 우, A15 좌 */
};
/* 과다한 오행 → 조절 축 */
var EXCESS = {
  0:[[3,1],[13,1]],            /* 목: A04 우, A14 우 */
  1:[[5,0],[8,1]],             /* 화: A06 좌, A09 우 */
  2:[[11,1],[4,1]],            /* 토: A12 우, A05 우 */
  3:[[12,1],[7,0]],            /* 금: A13 우, A08 좌 */
  4:[[6,1],[1,0]]              /* 수: A07 우, A02 좌 */
};
/* 십신 → 기본 축(A01=0 …) */
var GOD_AXIS = {
  '비견':[12,2], '겁재':[12,2], '식신':[9,3], '상관':[9,3],
  '편재':[15,4], '정재':[15,4], '편관':[5,7], '정관':[5,7],
  '편인':[8,10], '정인':[8,10]
};
/* 축별 브릿지 (담백체) */
var AXIS_LINE = [
  ['오늘은 미루던 일을 하나 끝내는 쪽이 낫습니다. 크게 벌이지 말고 손에 잡히는 것부터.',
   '오늘은 결정을 하루 미뤄도 되는 날입니다. 급한 일은 대개 급하지 않습니다.'],
  ['오늘은 버티는 쪽에 무게가 실립니다. 다만 언제까지 버틸지는 미리 정해 두십시오.',
   '붙잡고 있는 게 있는데, 오늘은 손을 펴는 연습을 하면 좋은 날입니다.'],
  ['오늘은 혼자 해결하지 않아도 되는 날입니다. 도움을 청하는 데까지 걸리는 시간을 줄여 보십시오.',
   '오늘은 사람을 줄이고 혼자 정리하는 시간을 두는 편이 낫습니다. 답은 조용한 쪽에 있습니다.'],
  ['오늘은 목표를 한 칸 올려 잡아도 되는 날입니다. 올린 목표를 오늘 안에 증명하려 하지는 마십시오.',
   '오늘은 더 오르는 것보다 지금 있는 것을 세어 보는 날입니다. 가진 것을 모르면 더 가져도 채워지지 않습니다.'],
  ['오늘은 과정 설명보다 결과 한 줄이 나은 날입니다. 설명할 시간에 하나를 끝내십시오.',
   '오늘은 결과를 서두르지 않아도 되는 날입니다. 대신 오늘 한 걸음을 기록해 두십시오.'],
  ['오늘은 나를 몰아붙이는 쪽이 낫습니다. 다만 채찍은 하루 한 번만.',
   '오늘은 기준을 조금 낮춰도 되는 날입니다. 못한 것보다 해 둔 것을 먼저 세어 보십시오.'],
  ['오늘은 좋은 쪽으로 한 번 기대 봐도 되는 날입니다. 근거는 나중에 붙여도 됩니다.',
   '오늘은 기대를 잠시 내려놓고 숫자를 보는 날입니다. 확인되지 않은 좋은 말은 오늘만 미루십시오.'],
  ['오늘은 한 번 더 받아 주는 쪽이 낫습니다. 다만 그게 습관이 되면 안 된다는 것도 함께 기억하십시오.',
   '오늘은 선을 긋는 말이 필요한 날입니다. 길게 설명하지 말고 한 문장으로.'],
  ['오늘은 채우는 쪽이 맞습니다. 다만 채우는 대상이 사람인지 물건인지 먼저 확인하십시오.',
   '오늘은 하나를 덜어내는 날입니다. 자리 하나, 약속 하나, 앱 하나면 충분합니다.'],
  ['오늘은 말해도 되는 날입니다. 다만 준비한 사람만 말하십시오.',
   '오늘은 말을 아끼는 쪽이 낫습니다. 대답을 미루는 것도 답입니다.'],
  ['오늘은 감정보다 조건을 먼저 보는 날입니다. 계산대에 올려놓고 보면 답이 보입니다.',
   '오늘은 맞는 말보다 따뜻한 말이 필요한 날입니다. 결론을 서두르지 마십시오.'],
  ['오늘은 방향을 바꿔도 늦지 않은 날입니다. 바꾸는 이유를 한 줄로 적을 수 있을 때만.',
   '오늘은 새로운 것보다 하던 것을 같은 시간에 하는 쪽이 낫습니다. 루틴이 오늘의 안전장치입니다.'],
  ['오늘은 나를 먼저 챙기는 날입니다. 남의 일정에 내 시간을 다 내주지 마십시오.',
   '오늘은 한 사람에게 쓸 수 있는 시간이 남아 있는 날입니다. 크게 베풀 필요는 없습니다.'],
  ['오늘은 계획을 세우는 데 시간을 쓰는 게 맞습니다. 최악의 경우까지 한 줄 적어 두십시오.',
   '오늘은 계획이 틀어져도 괜찮은 날입니다. 다만 틀어진 다음에 무엇을 할지는 정해 두십시오.'],
  ['오늘은 지나온 것을 다시 보는 날입니다. 반성은 한 번, 기록은 남겨 두십시오.',
   '오늘은 뒤를 돌아볼 시간에 앞으로 한 걸음 내딛는 쪽이 낫습니다. 되돌아보기는 주말로 미루십시오.'],
  ['오늘은 숫자를 확인하는 날입니다. 통장과 고정지출을 10분만 들여다보십시오.',
   '오늘은 돈으로 계산되지 않는 것에 시간을 쓰는 날입니다. 다만 내일의 지출은 오늘 정해 두십시오.']
];
/* 십신 짧은 설명 */
var GOD_PLAIN = {
  '비견':'같은 기운끼리 나란히 서는 자리', '겁재':'내 몫을 나눠야 하는 자리',
  '식신':'기운이 밖으로 나가는 자리', '상관':'표현이 세지는 자리',
  '편재':'바깥의 조건이 눈에 들어오는 자리', '정재':'쌓고 관리하는 자리',
  '편관':'압박이 들어오는 자리', '정관':'자리를 지켜야 하는 자리',
  '편인':'생각이 안으로 깊어지는 자리', '정인':'받아들이고 소화하는 자리'
};
/* 십신 한 줄 */
var GOD_LINE = {
  '비견':'오늘의 간은 내 간과 같은 기운입니다. 내 속도와 남의 속도가 부딪히기 쉬운 날입니다.',
  '겁재':'오늘은 내 몫을 나눠야 하는 자리입니다. 손해를 보더라도 기준은 정해 두십시오.',
  '식신':'오늘은 내 기운이 밖으로 나가는 자리입니다. 말과 손이 잘 움직입니다.',
  '상관':'오늘은 표현이 세지는 자리입니다. 세게 말할수록 남는 것이 줄어듭니다.',
  '편재':'오늘은 바깥의 돈과 조건이 눈에 들어오는 자리입니다. 큰 결정보다 조건 확인이 먼저입니다.',
  '정재':'오늘은 쌓고 관리하는 자리입니다. 들어오는 것보다 새는 것을 먼저 막으십시오.',
  '편관':'오늘은 압박이 들어오는 자리입니다. 규칙과 책임이 무겁게 느껴질 수 있습니다.',
  '정관':'오늘은 자리를 지켜야 하는 자리입니다. 잘하는 것보다 빠뜨리지 않는 것이 중요합니다.',
  '편인':'오늘은 생각이 안으로 깊어지는 자리입니다. 배우고 정리하기에 맞습니다.',
  '정인':'오늘은 받아들이는 자리입니다. 새로 벌이기보다 들어온 것을 소화하십시오.'
};
/* 오행 과다/부족 한 줄 */
var EL_LINE = {
  gift:['시작하는','표현하는','버티는','정리하는','가라앉히는'],
  over:[
    '벌인 일이 많아지기 쉽습니다.',
    '말이 앞서기 쉽습니다.',
    '익숙한 것에 머물기 쉽습니다.',
    '사람을 정리하는 쪽으로 기웁니다.',
    '생각이 많아지기 쉽습니다.'
  ],
  empty:[
    '새 일을 벌이기보다 하나를 마무리하는 편이 낫습니다.',
    '말이 잘 안 나와도 이상한 일이 아닙니다.',
    '오래 걸리는 일은 오늘 시작하지 않는 편이 낫습니다.',
    '미뤄 둔 정리 하나를 오늘 처리하십시오.',
    '잠과 쉼을 일정에 넣으십시오.'
  ],
  lack:[
    '시작하는 힘이 조금 얇습니다. 새 일을 벌이기보다 하나를 마무리하는 편이 낫습니다.',
    '표현하는 힘이 얇습니다. 오늘 말이 잘 안 나와도 이상한 일이 아닙니다.',
    '버티는 힘이 얇습니다. 오래 걸리는 일은 오늘 시작하지 마십시오.',
    '정리하는 힘이 얇습니다. 미뤄 둔 정리 하나를 오늘 처리하십시오.',
    '가라앉히는 힘이 얇습니다. 잠과 쉼을 일정에 넣으십시오.'
  ],
  excess:[
    '시작하는 힘이 넘칩니다. 벌인 일이 많다면 오늘 하나는 접으십시오.',
    '표현하는 힘이 넘칩니다. 오늘은 말의 양을 줄이는 것이 곧 실력입니다.',
    '버티는 힘이 넘칩니다. 익숙한 것에 오래 머물고 있지는 않은지 보십시오.',
    '정리하는 힘이 넘칩니다. 사람을 정리하는 일은 오늘 하지 마십시오.',
    '가라앉히는 힘이 넘칩니다. 생각이 많아지면 몸을 먼저 움직이십시오.'
  ]
};

/* ───────────────────────── 유틸 ───────────────────────── */
function hash32(s){
  var h = 2166136261;
  for(var i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed){
  var a = seed >>> 0;
  return function(){
    a += 0x6D2B79F5;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(arr, seed){
  var r = rng(seed), a = arr.slice();
  for(var i=a.length-1;i>0;i--){ var j = Math.floor(r()*(i+1)); var t = a[i]; a[i]=a[j]; a[j]=t; }
  return a;
}
function pad(n){ return (n<10?'0':'')+n; }
function el(id){ return document.getElementById(id); }
function toast(msg){
  var t = el('toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast._t); toast._t = setTimeout(function(){ t.classList.remove('on'); }, 2200);
}
function copyText(txt, okMsg){
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(function(){ toast(okMsg); }, function(){ fallbackCopy(txt, okMsg); });
  } else fallbackCopy(txt, okMsg);
}
function fallbackCopy(txt, okMsg){
  var ta = document.createElement('textarea'); ta.value = txt; ta.style.position='fixed'; ta.style.opacity='0';
  document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); toast(okMsg); }catch(e){ toast('복사하지 못했습니다'); }
  document.body.removeChild(ta);
}

/* ───────────────────────── 별자리·띠 ───────────────────────── */
/* 양력 생일 기준 자동 매칭. 기질(axis/pole)은 화면 표시용이며 문장 선정에는 쓰지 않는다. */
var ZODIAC = [
  {k:'물병', n:'물병자리', g:'♒', s:[1,20],  t:'비켜 보는 쪽',   axis:8,  pole:1, range:'1.20~2.18'},
  {k:'물고기', n:'물고기자리', g:'♓', s:[2,19], t:'받아들이는 쪽', axis:10, pole:1, range:'2.19~3.20'},
  {k:'양', n:'양자리', g:'♈', s:[3,21],  t:'먼저 나서는 쪽', axis:0,  pole:0, range:'3.21~4.19'},
  {k:'황소', n:'황소자리', g:'♉', s:[4,20], t:'쌓아 두는 쪽',  axis:11, pole:1, range:'4.20~5.20'},
  {k:'쌍둥이', n:'쌍둥이자리', g:'♊', s:[5,21], t:'넓게 말하는 쪽', axis:9, pole:0, range:'5.21~6.21'},
  {k:'게', n:'게자리', g:'♋', s:[6,22],  t:'품는 쪽',        axis:7,  pole:0, range:'6.22~7.22'},
  {k:'사자', n:'사자자리', g:'♌', s:[7,23],  t:'드러내는 쪽',   axis:4,  pole:0, range:'7.23~8.22'},
  {k:'처녀', n:'처녀자리', g:'♍', s:[8,23],  t:'정리하는 쪽',   axis:13, pole:0, range:'8.23~9.22'},
  {k:'천칭', n:'천칭자리', g:'♎', s:[9,23],  t:'맞추는 쪽',     axis:2,  pole:0, range:'9.23~10.22'},
  {k:'전갈', n:'전갈자리', g:'♏', s:[10,23], t:'붙잡는 쪽',     axis:1,  pole:0, range:'10.23~11.22'},
  {k:'사수', n:'사수자리', g:'♐', s:[11,23], t:'넓히는 쪽',     axis:3,  pole:0, range:'11.23~12.21'},
  {k:'염소', n:'염소자리', g:'♑', s:[12,22], t:'몰아붙이는 쪽', axis:5,  pole:0, range:'12.22~1.19'}
];
function zodiacOf(m, d){
  var pick = ZODIAC[11];                      /* 12/22 이전이면 염소 */
  for(var i=0;i<ZODIAC.length;i++){
    var s = ZODIAC[i].s;
    if(m > s[0] || (m === s[0] && d >= s[1])) pick = ZODIAC[i];
  }
  return pick;
}
var TTI = ['쥐','소','범','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
var TTI_HAN = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
function ttiOf(solarYear){ return TTI[((solarYear-4)%12+12)%12]; }

/* ───────────────────────── 오늘 할 일 32개 (16축 × 좌우) ───────────────────────── */
/* 조건: 동사+대상+시간, 10분 이내, 비용 0원, 의료·투자 지시 없음 */
var ACTIONS = [
  ['미룬 일 하나, 지금 5분만',        '보내기 전에 3분 두기'],
  ['오늘 할 일 3개만 종이에 적기',     '안 지킬 약속 1개 정리'],
  ['도움 청할 사람 1명, 오전에 연락',  '혼자 10분, 창가에서 숨 고르기'],
  ['목표 한 칸 올려 1줄 적기',        '가진 것 3개, 소리 내어 세기'],
  ['오늘 끝낼 일 1개, 지금 정하기',    '과정 한 줄, 퇴근 전에 기록'],
  ['기준 1개만 정해 오늘 지키기',      '스스로에게 미안한 말 1번 참기'],
  ['잘된 일 2개, 자기 전에 적기',      '확인 안 된 기대 1개 접기'],
  ['고맙다는 말 1번, 점심 전에',       '거절할 일 1개, 한 문장으로'],
  ['필요한 것 1개만 오늘 사기',        '안 쓰는 물건 3개 지금 치우기'],
  ['하고 싶던 말 1문장, 오늘 꺼내기',  '대답 미룰 질문 1개, 내일로'],
  ['결정 1개, 조건 3줄로 비교',        '지금 기분 1단어로 적기'],
  ['안 가던 길로 10분 걷기',          '하던 순서 그대로, 하나만 더'],
  ['내 일정 30분, 먼저 비워 두기',     '남의 부탁 1건, 오늘 도와주기'],
  ['최악의 경우 1줄, 오늘 적기',       '계획 틀어져도 다음 한 수 정하기'],
  ['지난 메모 1건, 5분만 다시 읽기',   '내일 첫 할 일 1개 지금 적기'],
  ['고정지출 1개, 오늘 확인',          '돈 안 드는 선물 1개 생각해 두기']
];

/* ───────────────────────── 행운 3종 (결정값) ───────────────────────── */
var LUCK_WORDS = ['먼저 인사','창가 자리','따뜻한 물','짧은 산책','한 통의 전화','오래된 책',
  '손편지','책상 정리','햇빛','조용한 대화','메모 한 줄','천천히 걷기','아침 물 한 잔','익숙한 길',
  '새로운 소리','따뜻한 국물','오래 앉기','일찍 눕기','창문 열기','같은 자리','다른 각도',
  '천천히 먹기','한 번 더','작게 시작'];
var LUCK_COLORS = [
  {n:'먹색', c:'#2A2724'}, {n:'아이보리', c:'#EFE7D8'}, {n:'올리브', c:'#6B7A4B'},
  {n:'테라코타', c:'#C4632A'}, {n:'네이비', c:'#2B3A55'}, {n:'골드', c:'#D4A359'},
  {n:'카키', c:'#A39B7E'}, {n:'자주', c:'#6B4A6E'}, {n:'하늘', c:'#9BB8CF'},
  {n:'회색', c:'#9A9A96'}, {n:'밤색', c:'#5A3E2B'}, {n:'민트', c:'#8FBFB0'}
];
function luckOf(key, todayStr){
  var base = 'luck|' + key + '|' + todayStr;
  var hw = hash32(base+'|w'), hc = hash32(base+'|c'), hn = hash32(base+'|n');
  return { word: LUCK_WORDS[hw % LUCK_WORDS.length], color: LUCK_COLORS[hc % LUCK_COLORS.length], num: (hn % 99) + 1 };
}

/* ───────────────────────── 상황 태그 ───────────────────────── */
var SITU_LABEL = { work:'일', money:'돈', relation:'관계', mind:'마음' };
/* 오늘 십신이 가리키는 상황 — 자동으로 먼저 고른다(사용자가 바꿀 수 있다) */
var SITU_BY_GOD = {
  '비견':'relation', '겁재':'relation', '식신':'work', '상관':'work',
  '편재':'money', '정재':'money', '편관':'work', '정관':'work',
  '편인':'mind', '정인':'mind'
};
var SITU = {
  work:    ['일','직장생활','커리어','생산성','목표','실행','협업','리더십'],
  money:   ['돈','소비','검소'],
  relation:['관계','가족','소통','우정','사랑','갈등','경청','말'],
  mind:    ['불안','우울','그리움','외로움','위로','자존감','희망','치유','상처','분노']
};
function situTags(key){
  var out = {};
  (SITU[key] || []).forEach(function(name){
    var i = DATA.tags.indexOf(name);
    if(i >= 0) out[i] = 1;
  });
  return out;
}

/* ───────────────────────── 문장 선택 ───────────────────────── */
function poolFor(axis, pole, opt){
  opt = opt || {};
  var maxLen = opt.maxLen || 160, minRel = opt.minRel || 100;
  return DATA.items.filter(function(it){
    return it[3] === axis && it[4] === pole && it[5] >= minRel &&
           it[1].length >= 15 && it[1].length <= maxLen;
  });
}
var LADDER = [
  {maxLen:110, minRel:150}, {maxLen:130, minRel:120}, {maxLen:160, minRel:100},
  {maxLen:240, minRel:60}, {maxLen:4000, minRel:0}
];
function ladderPool(axis, pole, avoid){
  var pool = [], seen = {};
  for(var r=0;r<LADDER.length;r++){
    poolFor(axis, pole, LADDER[r]).forEach(function(it){
      if(avoid.indexOf(it[0]) >= 0 || seen[it[0]]) return;
      seen[it[0]] = 1; pool.push(it);
    });
    if(pool.length >= 8) break;
  }
  return pool;
}
function chooseQuote(axis, pole, seed, opt){
  opt = opt || {};
  var avoid = opt.avoid || [];
  /* 1차: 같은 축·편에서 고른다(짧고 완결된 문장부터). 2차: 부족할 때만 인접 오행 축으로 보충한다 */
  var pool = ladderPool(axis, pole, avoid);
  if(pool.length < 6 && typeof opt.lack === 'number'){
    var mother = (opt.lack + 4) % 5, seen = {};
    pool.forEach(function(it){ seen[it[0]] = 1; });
    (SUPPLY[mother] || []).forEach(function(x){
      if(x[0] === axis) return;
      ladderPool(x[0], x[1], avoid).forEach(function(it){
        if(seen[it[0]]) return;
        seen[it[0]] = 1; pool.push(it);
      });
    });
  }
  if(!pool.length) return null;

  var seen30 = opt.seen30 || {}, seen7 = opt.seen7 || {}, tags = opt.tags || {};
  var fresh = pool.filter(function(it){ return !seen30[it[0]]; });
  var fresh7 = fresh.filter(function(it){ return !seen7[it[0]]; });
  var cand = fresh7.length ? fresh7 : (fresh.length ? fresh : pool);

  var ranked = cand.map(function(it){
    var hit = 0; (it[7] || []).forEach(function(t){ if(tags[t]) hit++; });
    /* 긴 문단형 문장은 카드에서 읽기 나쁘므로 길이 감점 */
    var penalty = Math.max(0, it[1].length - 90) * 0.9;
    return { it: it, s: it[5] + hit * 60 + (hash32(seed + ':' + it[0]) % 30) - penalty };
  }).sort(function(a,b){ return b.s - a.s; }).slice(0, 6).map(function(x){ return x.it; });

  var pick = shuffle(ranked, seed)[0];
  if(!pick) return null;
  /* 인용 카드가 축·편 이름을 쓸 수 있게 원본 축(3)·편(4)을 붙여 복제한다 */
  return Object.assign({}, pick, { axis: pick[3], pole: pick[4] });
}
function seenStore(key){
  try{ return JSON.parse(localStorage.getItem('gb_f_seen_' + key) || '{}') || {}; }catch(e){ return {}; }
}
function saveSeen(key, obj){
  try{ localStorage.setItem('gb_f_seen_' + key, JSON.stringify(obj)); }catch(e){}
}
function daysBetween(d1, d2){ return Math.round((new Date(d2+'T00:00:00') - new Date(d1+'T00:00:00'))/DAY_MS); }


function buildSet(profile, today, todayStr, situKey){
  var p = profile.pillars;
  var counts = elementCount(p);
  var min = Math.min.apply(null, counts), max = Math.max.apply(null, counts);
  var lack = counts.indexOf(min), excess = counts.indexOf(max);
  var god = tenGod(p.day.stem, today.stem);
  var rel = branchRelation(today.branch, p.day.branch);

  var seed = hash32(profile.key + '|' + todayStr + '|' + (situKey || ''));
  /* 오늘의 축은 상황과 무관하게 고정한다(상황은 문장만 다시 고른다) */
  var axisSeed = hash32(profile.key + '|' + todayStr);
  var sup = SUPPLY[lack], exc = EXCESS[excess], gax = GOD_AXIS[god];
  var useExcess = (counts[excess] >= 3 && counts[lack] === 0);
  var a1c = useExcess ? exc : sup;
  var a1 = a1c[axisSeed % a1c.length];
  var a2axis = gax[(axisSeed >>> 5) % gax.length];
  if(a2axis === a1[0]) a2axis = gax[(gax.indexOf(a2axis) + 1) % gax.length];
  var a2pole = (axisSeed >>> 9) % 2;

  /* 최근 노출 쿨다운 */
  var store = seenStore(profile.key);
  var seen30 = {}, seen7 = {};
  Object.keys(store).forEach(function(dt){
    var gap = daysBetween(dt, todayStr);
    if(gap <= 0) return;
    if(gap <= 30) store[dt].forEach(function(n){ seen30[n] = 1; });
    if(gap <= 7) store[dt].forEach(function(n){ seen7[n] = 1; });
  });

  var tags = situTags(situKey);
  var opts = { seen30: seen30, seen7: seen7, tags: tags, lack: lack };

  var empathy = chooseQuote(a1[0], a1[1], seed + 11, opts);
  var avoid = empathy ? [empathy[0]] : [];
  var complement = chooseQuote(a2axis, a2pole, seed + 23, {
    seen30: seen30, seen7: seen7, tags: tags, lack: lack, avoid: avoid
  });
  if(!complement) complement = chooseQuote(a1[0], 1 - a1[1], seed + 29, { seen30: seen30, seen7: seen7, tags: tags, lack: lack, avoid: avoid });
  if(complement) avoid.push(complement[0]);
  var opposite = chooseQuote(a1[0], 1 - a1[1], seed + 37, {
    seen30: seen30, seen7: seen7, tags: tags, lack: lack, avoid: avoid, maxLen: 220
  });
  if(!opposite) opposite = chooseQuote(a1[0], 1 - a1[1], seed + 41, { maxLen: 4000, minRel: 0, avoid: avoid });

  var picked = [empathy, complement, opposite].filter(Boolean);
  if(picked.length){
    var dayNums = picked.map(function(x){ return x[0]; }).concat(store[todayStr] || []);
    store[todayStr] = dayNums.filter(function(n, i){ return dayNums.indexOf(n) === i; });
    Object.keys(store).forEach(function(dt){ if(daysBetween(dt, todayStr) > 30) delete store[dt]; });
    saveSeen(profile.key, store);
  }

  return {
    counts: counts, lack: lack, excess: excess, god: god, rel: rel,
    useExcess: useExcess, a1: a1, a2axis: a2axis, a2pole: a2pole,
    empathy: empathy, complement: complement, opposite: opposite,
    action: ACTIONS[a1[0]][a1[1]]
  };
}
