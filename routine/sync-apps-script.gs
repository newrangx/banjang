/**
 * 실행 아카이브 — 구글 드라이브 백업용 Apps Script
 *
 * 1) script.google.com → 새 프로젝트
 * 2) 아래 코드 전체를 붙여넣고 TOKEN 값을 바꿉니다 (사이트 설정과 같은 값)
 * 3) 배포 → 새 배포 → 유형: 웹 앱
 *    - 실행 계정: 나
 *    - 액세스 권한: 모든 사용자
 * 4) 배포 URL(https://script.google.com/macros/s/…/exec)을 사이트 '데이터' 화면에 붙여넣습니다
 */
var TOKEN = 'newrang-2026';              // 사이트 '드라이브 토큰' 칸과 같은 값
var FILE_NAME = 'newrang-routine.json';  // 내 드라이브에 만들어질 백업 파일

function doGet(e) {
  var p = (e && e.parameter) || {};
  var cb = p.callback;
  if (p.token !== TOKEN) return out_(cb, { ok: false, error: 'token' });
  var file = findFile_();
  if (!file) return out_(cb, { ok: true, data: null });
  var text = file.getBlob().getDataAsString() || '';
  var data = null;
  try { data = JSON.parse(text); } catch (err) { data = null; }
  return out_(cb, { ok: true, data: data, updated: file.getLastUpdated().toISOString() });
}

function doPost(e) {
  var body = {};
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    body = (e && e.parameter) || {};
  }
  if (body.token !== TOKEN) return out_(null, { ok: false, error: 'token' });
  var data = body.data;
  if (typeof data === 'string') { try { data = JSON.parse(data); } catch (err) { data = null; } }
  if (!data) return out_(null, { ok: false, error: 'nodata' });

  var file = findFile_() || DriveApp.createFile(FILE_NAME, '{}', MimeType.PLAIN_TEXT);
  file.setContent(JSON.stringify(data));
  // 하루 1개 스냅샷 (같은 날짜 파일이 없을 때만 생성)
  try {
    var stamp = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
    var snapName = 'newrang-routine-' + stamp + '.json';
    if (!DriveApp.getFilesByName(snapName).hasNext()) {
      DriveApp.createFile(snapName, JSON.stringify(data), MimeType.PLAIN_TEXT);
    }
  } catch (err) {}
  return out_(null, { ok: true, updated: new Date().toISOString() });
}

function out_(cb, obj) {
  var s = JSON.stringify(obj);
  if (cb) return ContentService.createTextOutput(cb + '(' + s + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON);
}

function findFile_() {
  var it = DriveApp.getFilesByName(FILE_NAME);
  return it.hasNext() ? it.next() : null;
}
