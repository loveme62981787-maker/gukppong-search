// 터진 영상 목록(한국·일본·대만): 체험 목록(외국인 원본) 영상 중 구독자 대비 5배 이상 + 조회수 3만 회 이상인 영상을 따로 모은다.
// 체험 목록은 기존 원본 분류와 대만 수동 검토 결과를 재사용하되, 출처가 외국인 원본(_kind === 'foreign')인 영상만 남긴다.
const BREAKOUT_MIN_RATIO = 5;
const BREAKOUT_MIN_VIEWS = 30000;
function isBreakout(v) {
  if (!Number.isFinite(v.subs) || v.subs <= 0 || !Number.isFinite(v.views)) return false;
  return v.views >= BREAKOUT_MIN_VIEWS && (v.views / Math.max(v.subs, 1000)) >= BREAKOUT_MIN_RATIO;
}

function breakoutKeys(v, isHot = isBreakout) {
  if (!Number.isFinite(v.subs) || v.subs <= 0 || !Number.isFinite(v.views) ||
      !isHot(v) || v.ref || v.bm || v._kind !== 'foreign') return [];
  const pairs = [['krexp', 'hot_kr'], ['jpexp', 'hot_jp'], ['twexp', 'hot_tw']];
  return pairs.filter(([key]) => v._lists.includes(key)).map(([, key]) => key);
}

// 같은 채널(channel_id)에서 사이트가 수집한 같은 형식(숏폼/롱폼) 영상의 조회수 중앙값 대비 배수.
// 자기 자신은 빼고, 같은 영상 ID는 한 번만 세며, 유효한 조회수만 쓴다. 표본이 minN개 미만이면 null(표시 생략).
// 채널 전체의 실제 중앙값이 아니라 '수집된 표본' 기준이다.
const _poolChIdx = new WeakMap();
function _channelList(pool, cid) {
  if (!Array.isArray(pool) || !pool.length) return [];
  let ent = _poolChIdx.get(pool);
  if (!ent || ent.len !== pool.length) {
    const byCh = new Map();
    for (let i = 0; i < pool.length; i++) {
      const x = pool[i];
      if (!x || !x.channel_id) continue;
      let arr = byCh.get(x.channel_id);
      if (!arr) { arr = []; byCh.set(x.channel_id, arr); }
      arr.push(x);
    }
    ent = {len: pool.length, byCh};
    _poolChIdx.set(pool, ent);
  }
  return ent.byCh.get(cid) || [];
}

function channelMedianRatio(v, pool, minN = 4) {
  if (!v.channel_id || !v._form || v._form === 'unk' || !Number.isFinite(v.views)) return null;
  const seen = new Set();
  const views = [];
  for (const x of _channelList(pool, v.channel_id)) {
    if (x.id === v.id || seen.has(x.id) || x._form !== v._form) continue;
    seen.add(x.id);
    if (Number.isFinite(x.views) && x.views >= 0) views.push(x.views);
  }
  if (views.length < minN) return null;
  views.sort((a, b) => a - b);
  const mid = views.length >> 1;
  const median = views.length % 2 ? views[mid] : (views[mid - 1] + views[mid]) / 2;
  return median > 0 ? {n: views.length, median, x: v.views / median} : null;
}

// 카드에 붙일 설명: 구독자 대비 배수(터짐 기준과 같은 계산) + 수집 표본 중앙값 대비(표본이 충분할 때만)
const BREAKOUT_KEYS = ['hot_kr', 'hot_jp', 'hot_tw'];
function breakoutInfo(v, pool, ratio) {
  if (!(v._lists || []).some(k => BREAKOUT_KEYS.includes(k))) return null;
  return {sub: ratio(v), med: channelMedianRatio(v, pool)};
}

document.addEventListener('DOMContentLoaded', () => {
  const defs = [['hot_kr', '🔥 터진 영상 (한국)', '한국'], ['hot_jp', '🔥 터진 영상 (일본)', '일본'], ['hot_tw', '🔥 터진 영상 (대만)', '대만']];
  const hold = document.querySelector('#lists [data-k="hold"]');
  if (typeof LISTS === 'undefined' || !hold) return;
  const sep = document.createElement('span'); sep.className = 'lsep'; sep.textContent = '|'; sep.setAttribute('aria-hidden', 'true');
  hold.before(sep);
  const saved = ls.get('lists', []);
  for (const [key, label, country] of defs) {
    LISTS.splice(LISTS.findIndex(x => x[0] === 'hold'), 0, [key, label]);
    LISTKEYS.add(key); LISTTAG[key] = label;
    LIST_NOTE[key] = `${country} 체험 목록(외국인 원본 추정) 영상 중 구독자 대비 조회수 5배 이상·조회수 3만 회 이상인 터진 영상이에요. 레퍼런스·벤치마킹·현지 국뽕 채널·기관·미확인 영상은 빼요. 체험 목록과 같은 추정이라 영상 내용을 보고 확인한 것은 아니에요.`;
    const b = document.createElement('button'); b.className = 'chip'; b.dataset.k = key; b.append(label);
    b.append(Object.assign(document.createElement('small'), {textContent: '0'}));
    b.onclick = () => { listSel.has(key) ? listSel.delete(key) : listSel.add(key); ls.set('lists', [...listSel]); render(); };
    hold.before(b);
    if (Array.isArray(saved) && saved.includes(key)) listSel.add(key);
  }
  // 목록 계산(대만 후처리 포함)이 끝난 다음 덧붙인다. 출처 유형을 바꿔 다시 계산할 때도 같은 순서로 적용된다
  const prev = computeLists;
  computeLists = function () {
    prev();
    V.forEach(v => { v._lists = v._lists.filter(k => !BREAKOUT_KEYS.includes(k)); v._lists.push(...breakoutKeys(v, isBreakout)); });
  };
  computeLists();
  refreshListCounts();
  render();
});
