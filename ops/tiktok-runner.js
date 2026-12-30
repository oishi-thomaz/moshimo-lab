// TikTok Studio の予約を Chrome で入れるための関数（2026/11/30〜 TikTok 予約のタスクが使う。元は moshimo-analytics の tools/tiktok-upload.js）
// 読み込み方（javascript_tool で）：new Function(await (await fetch('https://raw.githubusercontent.com/oishi-thomaz/moshimo-lab/main/ops/tiktok-runner.js?t='+Date.now())).text())(); 'ok'
// 使い方：このファイルの中身をそのまま javascript_tool に貼って実行する（ok と返る）。
// タブを開き直したり、ページが読み込み直されたら、もう一度貼る。
// 予約の画面は2種類ある（もしもラボ・いつわ劇場は入力欄、タイトル当てクイズは選ぶ形）。__sched が自動で見分ける。
var W = ms => new Promise(x => setTimeout(x, ms));

// アカウントの確認：今ログインしている @ を返す
window.__who = async () => { const a = await (await fetch('https://www.tiktok.com/passport/web/account/info/?aid=1988')).json(); return a.data && a.data.username; };

// アップロードの画面を開く（左の + ボタン。下書きの続きを聞かれたら破棄）
window.__goUpload = async () => {
  if (!document.querySelector('input[type=file]')) { const el = document.elementFromPoint(40, 114); (el.closest('a,button,[role=button]') || el).click(); }
  for (let i = 0; i < 20 && !document.querySelector('input[type=file]'); i++) await W(500);
  const d = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === '破棄する');
  if (d) { d.click(); await W(1500); const c = [...document.querySelectorAll('button')].filter(b => b.textContent.trim() === '破棄する' && b.offsetParent); if (c.length) { c[c.length - 1].click(); await W(1500); } }
  return !!document.querySelector('input[type=file]');
};

// 動画を入れる（Cloudinary の URL）。返り値は大きさ（0 や数KBなら止める）
window.__load = async (url, name) => {
  let inp = null; for (let i = 0; i < 20 && !inp; i++) { inp = document.querySelector('input[type=file]'); if (!inp) await W(500); }
  const blob = await (await fetch(url)).blob();
  const dt = new DataTransfer(); dt.items.add(new File([blob], name, { type: 'video/mp4' }));
  inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
  for (let i = 0; i < 40 && !document.querySelector('.public-DraftEditor-content'); i++) await W(500);
  await W(1500); return blob.size;
};

// カバーを入れる（カバーを編集 を開いて画像を入れる。保存はまだしない）。
// このあと必ず zoom（[330,230,870,640] あたり）で、真ん中のプレビューが文字入りの表紙になっているか見る。
// 動画のコマのままなら __coverAgain を呼んでもう一度見る。表紙になったら __save。
window.__cover = async (url, name) => {
  const e = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === 'カバーを編集');
  if (!e) return 'カバーを編集 が見つからない'; e.click(); await W(3000);
  return await window.__coverAgain(url, name);
};
window.__coverAgain = async (url, name) => {
  const blob = await (await fetch(url)).blob(); let n = 0;
  for (let k = 0; k < 3 && n < 2; k++) {
    const inp = document.querySelector('input[type=file][accept*=image]');
    if (!inp) { await W(2000); continue; }
    n++; const dt = new DataTransfer(); dt.items.add(new File([blob], name, { type: 'image/jpeg' }));
    inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); await W(4500);
  }
  return 'cover ' + blob.size + ' x' + n;
};
window.__save = async () => {
  const sv = [...document.querySelectorAll('button')].filter(b => b.textContent.trim() === '保存' && b.offsetParent).pop();
  if (!sv) return '保存 が見つからない'; sv.click();
  for (let i = 0; i < 20 && [...document.querySelectorAll('button')].some(b => b.textContent.trim() === '保存' && b.offsetParent); i++) await W(500);
  await W(1500); return 'saved';
};

// 今の画面の状態（日付・時刻・予約のラジオ・アップロード完了・ファイル名・説明欄）
window.__state = () => {
  const r = document.querySelector('input[type=radio][value=schedule]');
  const ins = [...document.querySelectorAll('input')].map(i => i.value);
  const cbs = [...document.querySelectorAll('[role=combobox]')].map(e => e.textContent.trim());
  const d = ins.find(v => /^\d{4}-\d\d-\d\d$/.test(v)) || cbs.find(v => /^\d{4}年\d+月\d+日$/.test(v));
  const t = ins.find(v => /^\d\d:\d\d$/.test(v)) || cbs.find(v => /^\d\d:\d\d$/.test(v));
  return { d, t, sched: !!(r && r.checked), up: /アップロード完了/.test(document.body.innerText), file: (document.body.innerText.match(/\S+\.mp4/) || [''])[0], cap: (document.querySelector('.public-DraftEditor-content') || {}).innerText };
};

// 入力欄の形（もしもラボ・いつわ劇場）
window.__timeA = async (hh, mm) => { const ti = [...document.querySelectorAll('input')].find(i => /^\d\d:\d\d$/.test(i.value)); ti.click(); await W(700); const sp = [...document.querySelectorAll('span.tiktok-timepicker-option-text')]; const L = sp.filter(e => /left/.test(e.className)), R = sp.filter(e => /right/.test(e.className)); const h = L.find(e => e.textContent.trim() === hh); h.parentElement.click(); h.click(); await W(500); const m = R.find(e => e.textContent.trim() === mm); m.parentElement.click(); m.click(); await W(500); document.body.click(); await W(300); return ti.value; };
window.__dateA = async (d) => {
  const di = [...document.querySelectorAll('input')].find(i => /^\d{4}-\d\d-\d\d$/.test(i.value)); if (di.value === d) return di.value;
  if (!document.querySelector('.calendar-wrapper')) { di.click(); await W(700); }
  const [y, m, dd] = d.split('-').map(Number);
  for (let k = 0; k < 13; k++) {
    const cm = parseInt(document.querySelector('.calendar-wrapper .month-title').textContent), cy = parseInt(document.querySelector('.calendar-wrapper .year-title').textContent);
    if (cm === m && cy === y) break;
    const ar = document.querySelectorAll('.calendar-wrapper .month-header-wrapper .arrow');
    (cy * 12 + cm < y * 12 + m ? ar[ar.length - 1] : ar[0]).click(); await W(500);
  }
  const cells = [...document.querySelectorAll('.calendar-wrapper .days-wrapper *')].filter(e => e.children.length === 0 && e.textContent.trim() === String(dd) && e.offsetParent && !/disabled|other|prev|next/i.test(e.className + ' ' + e.parentElement.className));
  if (!cells.length) return 'NODAY';
  cells[0].click(); await W(600); return di.value;
};
// 選ぶ形（タイトル当てクイズ）
window.__open = async (re, sel) => { for (let k = 0; k < 4; k++) { if (document.querySelectorAll(sel).length) return true; const cb = [...document.querySelectorAll('[role=combobox]')].find(e => re.test(e.textContent.trim())); cb.click(); await W(900); } return document.querySelectorAll(sel).length > 0; };
window.__close = async () => { document.body.click(); await W(500); };
// 2026/12/31：来月の日付は、カレンダーを翌月に送ってから選ぶ（いつわ劇場の画面もこの形になった）
window.__dateB = async (d) => { const [y, m, dd] = d.split('-').map(Number); const lab = `${y}年${m}月${dd}日`; const cur = () => [...document.querySelectorAll('[role=combobox]')].find(e => /^\d{4}年\d+月\d+日$/.test(e.textContent.trim())); await window.__close(); if (cur().textContent.trim() === lab) return lab; await window.__open(/^\d{4}年\d+月\d+日$/, '[class*=DatePicker__day]'); const pick = () => [...document.querySelectorAll('[class*=DatePicker__day]')].filter(b => (b.getAttribute('aria-label') || '').startsWith(lab) && b.offsetParent).pop(); for (let k = 0; k < 3 && !pick(); k++) { const n = e => [...e.querySelectorAll('button')].filter(b => !/DatePicker__day/.test(b.className)); let p = document.querySelector('[class*=DatePicker__day]'); while (p && n(p).length < 2) p = p.parentElement; const nav = n(p); nav[nav.length - 1].click(); await W(900); } const b = pick(); if (!b) return 'NODAY'; b.click(); await W(700); await window.__close(); return cur().textContent.trim(); };
window.__timeB = async (hh, mm) => { await window.__close(); await window.__open(/^\d\d:\d\d$/, '[class*=TimePicker__column]'); let cols = [...document.querySelectorAll('[class*=TimePicker__column]')]; [...cols[0].querySelectorAll('button')].find(b => b.textContent.trim() === hh).click(); await W(600); cols = [...document.querySelectorAll('[class*=TimePicker__column]')]; [...cols[1].querySelectorAll('button')].find(b => b.textContent.trim() === mm).click(); await W(600); await window.__close(); return hh + ':' + mm; };

// 予約の日時を入れる（d は 2026-11-24、hh・mm は 2桁の文字）
window.__sched = async (d, hh, mm) => {
  document.querySelector('input[type=radio][value=schedule]').click(); await W(1200);
  const typeA = [...document.querySelectorAll('input')].some(i => /^\d{4}-\d\d-\d\d$/.test(i.value));
  if (typeA) { await window.__dateA(d); await window.__timeA(hh, mm); if (window.__state().t !== hh + ':' + mm) await window.__timeA(hh, mm); }
  else { await window.__dateB(d); await window.__timeB(hh, mm); if (window.__state().t !== hh + ':' + mm) await window.__timeB(hh, mm); }
  return window.__state();
};

// 確かめてから予約する。id は番号、head はキャプションの頭の数文字（打ったものと違えば止める）
window.__post = async (id, d, hh, mm, head) => {
  const s0 = window.__state();
  if (!(s0.cap || '').startsWith(head)) return 'キャプションが違う：' + (s0.cap || '').slice(0, 30);
  if (s0.file !== id + '.mp4') return '動画が違う：' + s0.file;
  const s = await window.__sched(d, hh, mm);
  const [y, m, dd] = d.split('-').map(Number);
  const okD = s.d === d || s.d === `${y}年${m}月${dd}日`;
  if (!okD || s.t !== hh + ':' + mm || !s.sched) return '日時が入らない：' + JSON.stringify(s);
  for (let i = 0; i < 90 && !window.__state().up; i++) await W(1000);
  const b = document.querySelector('button[data-e2e=post_video_button]'); const t = b.textContent.trim(); b.click();
  for (let i = 0; i < 30 && /upload/.test(location.pathname); i++) await W(500);
  return s.d + ' ' + s.t + ' / ' + t + ' → ' + location.pathname;
};

// 今すぐ投稿する（すぐ出す回。予約は15分以上先しか入らないため）
window.__postNow = async (id, head) => {
  const s0 = window.__state();
  if (!(s0.cap || '').startsWith(head)) return 'キャプションが違う：' + (s0.cap || '').slice(0, 30);
  if (s0.file !== id + '.mp4') return '動画が違う：' + s0.file;
  for (let i = 0; i < 90 && !window.__state().up; i++) await W(1000);
  const b = document.querySelector('button[data-e2e=post_video_button]'); const t = b.textContent.trim(); b.click();
  for (let i = 0; i < 30 && /upload/.test(location.pathname); i++) await W(500);
  return t + ' → ' + location.pathname;
};

// 投稿一覧の日時（予約済み・公開済み）を上から読む
window.__list = () => (document.body.innerText.match(/\d+月\d+日 (午前|午後)\d+:\d\d/g) || []);


// キャプションを入れる（貼り付けの形で。改行もそのまま入る）。返り値は入った文字の頭
window.__caption = async (text) => {
  const ed = document.querySelector('.public-DraftEditor-content'); if (!ed) return 'NO_EDITOR';
  ed.focus(); await W(300);
  document.execCommand('selectAll'); await W(200);
  const dt = new DataTransfer(); dt.setData('text/plain', text);
  ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); await W(1200);
  return (ed.innerText || '').slice(0, 40);
};
// 入ったキャプションが計画どおりか（空白と改行の違いは無視）
window.__capOk = (text) => { const n = s => (s || '').replace(/\s+/g, ''); return n(window.__state().cap) === n(text); };
// 一覧にもう同じ回があるか（キャプションの2行目の頭で見る。クイズは1行目がどれも同じなので）。投稿の一覧のページで呼ぶ
window.__dup = async (caption) => {
  const head = (caption.split('\n')[1] || caption.split('\n')[0]);
  if (!/tiktokstudio\/content/.test(location.pathname)) return 'NOT_LIST';
  for (let i = 0; i < 10 && !/\d+月\d+日/.test(document.body.innerText); i++) await W(800);
  const n = s => s.replace(/[\s?？!！]/g, '');
  return n(document.body.innerText).includes(n(head).slice(0, 16));
};
// 1本ぶん、予約の手前まで（カバーまで）。cover は URL か null
window.__prep = async (it) => {
  const r = [];
  r.push('up:' + await window.__goUpload());
  const sz = await window.__load(it.video, it.id + '.mp4'); r.push('size:' + sz); if (sz < 100000) return r.join(' ') + ' NG_SIZE';
  r.push('cap:' + await window.__caption(it.caption));
  if (!window.__capOk(it.caption)) return r.join(' ') + ' NG_CAPTION';
  if (it.cover) r.push(await window.__cover(it.cover, it.id + '_cover.jpg'));
  return r.join(' ') + ' READY';
};
// カバーを確かめたあと：保存して予約する
window.__finish = async (it, withCover) => {
  if (withCover) { const s = await window.__save(); if (s !== 'saved') return 'NG_SAVE ' + s; }
  if (!window.__capOk(it.caption)) return 'NG_CAPTION';
  return await window.__post(it.id, it.date, it.hh, it.mm, it.head);
};

// 1つのアカウントのぶんを順に入れる（カバーなし＝もしもラボ用）。カバーありのアカウントは __prep → zoom で確かめる → __finish(it, true) を1本ずつ
window.__runAll = async (items) => {
  const out = [];
  for (const it of items) {
    for (let i = 0; i < 20 && !/tiktokstudio\/content/.test(location.pathname); i++) await W(500);
    await W(1500);
    if (await window.__dup(it.caption) === true) { out.push(it.id + ' もうある'); continue; }
    const p = await window.__prep(it);
    if (!/READY$/.test(p)) { out.push(it.id + ' ' + p); continue; }
    out.push(it.id + ' ' + await window.__finish(it, false));
  }
  return out.join(' | ');
};
// ---- 数字の記録（2026/12/26〜）。もしもラボの TikTok Studio のタブで、予約のあとに呼ぶ（予約がない日も呼ぶ）。
//   await window.__stats()     … 取り込み（最大40秒。途中 と返ったらもう一度）→ 済 と枚数
//   window.__statsPage(0) (1) … 1回900字以内の文字列。空文字が返るまで順に呼んで、そのまま結果の JSON の stats に入れる
// 行の形：D 日付:視聴:報酬 …（直近16日）／V 動画ID|公開|再生|平均視聴|5秒%|10秒%|報酬円|題名（直近10日）／T 動画ID|再生|報酬円（報酬の上位12本）
// 取り込みは moshimo-analytics の tools/tiktok-stats-ingest.mjs
window.__stats = async () => {
  const S = window.__stS = window.__stS || { v: {} }, t0 = Date.now();
  const Q = 'aid=1988&app_name=tiktok_creator_center&device_platform=web_pc&tz_name=Asia%2FTokyo&locale=ja-JP&region=JP';
  const get = async u => (await fetch(u, { credentials: 'include' })).json();
  const ins = tr => get('/aweme/v2/data/insight/?' + Q + '&type_requests=' + encodeURIComponent(JSON.stringify(tr)));
  const day = ms => new Date(ms + 9 * 3600e3).toISOString().slice(0, 10);
  if (!S.d) {
    const N = 16, j = await ins([{ insigh_type: 'vv_history', days: N, end_days: 1 }]), r = await get('/tiktok/v1/creator/m10n_center/reward_analytics?' + Q), D = {};
    const today = Date.parse(new Date().toISOString().slice(0, 10) + 'T00:00:00+09:00'); // TikTok 側の日付は UTC で変わる（日本時間 0〜9時に取ると1日ずれるため）
    (j.vv_history || []).forEach((x, i) => { if (x.status === 0) (D[day(today - (N - i) * 86400e3)] ||= {}).v = x.value; });
    (r.daily_estimated_income || []).slice(-N).forEach(x => { (D[day(x.time * 1000)] ||= {}).r = Math.round(x.money.units + x.money.nanos / 1e9); });
    S.d = Object.keys(D).sort().map(k => 'D ' + k + ':' + (D[k].v ?? '') + ':' + (D[k].r ?? ''));
  }
  if (!S.list) {
    const PR = ['M10N_PROGRAM_UNSPECIFIED', 'M10N_PROGRAM_CREATOR_INCENTIVES', ...Array(22).keys()], all = [];
    for (let p = 0; p < 40; p++) {
      const j = await get('/tiktok/v1/creator/m10n_center/reward_analytics_per_post?' + Q + '&scene=156&version_code=*&video_analytics_filter=' + encodeURIComponent(JSON.stringify({ video_analytics_display_time_range: 1, video_analytics_sort_by_type: 3, video_analytics_programs: PR })) + '&page=' + p);
      const L = j.video_analytics_video_list || []; all.push(...L); if (!j.has_more || !L.length) break;
    }
    S.list = all.map(v => ({ id: v.video_id_str, ct: +v.publish_date_unix_time, v: v.views, r: v.est_rewards ? Math.round(v.est_rewards.units + v.est_rewards.nanos / 1e9) : 0 }));
  }
  const want = S.list.filter(x => Date.now() / 1000 - x.ct < 10 * 86400);
  for (const x of want) {
    if (S.v[x.id]) continue; if (Date.now() - t0 > 34000) return '途中';
    const j = await ins(['video_info', 'video_retention_rate_realtime', 'video_per_duration', 'video_rewards_data'].map(t => ({ insigh_type: t, aweme_id: x.id })));
    const i = j.video_info || {}, rl = ((j.video_retention_rate_realtime || {}).value || {}).list || [], pc = n => rl[n] ? Math.round(rl[n].value * 100) : '';
    const rw = j.video_rewards_data && j.video_rewards_data.total ? Math.round(j.video_rewards_data.total.amount) : x.r;
    S.v[x.id] = ['V ' + x.id, i.create_time || x.ct, (i.statistics || {}).play_count ?? x.v, ((+((j.video_per_duration || {}).value || 0)) / 1000).toFixed(1), pc(5), pc(10), rw, String(i.desc || '').split('\n')[0].replace(/[|]/g, '').slice(0, 16)].join('|');
  }
  const rows = [...S.d, ...Object.values(S.v), ...S.list.slice().sort((a, b) => b.r - a.r).slice(0, 12).map(x => 'T ' + x.id + '|' + x.v + '|' + x.r)];
  S.pages = ['']; for (const r of rows) { const k = S.pages.length - 1; if ((S.pages[k] + r).length > 880) S.pages.push(r); else S.pages[k] += (S.pages[k] ? '\n' : '') + r; }
  return '済 日' + S.d.length + ' 動画' + Object.keys(S.v).length + ' 全' + S.list.length + ' ページ' + S.pages.length;
};
window.__statsPage = n => (window.__stS && window.__stS.pages && window.__stS.pages[n]) || '';
'ok';
