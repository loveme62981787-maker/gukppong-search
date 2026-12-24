# -*- coding: utf-8 -*-
r"""외국인 북한 여행 브이로그 전용 무쿼터 수집기 → nk_travel_store.json, web/nk_travel.js

- 기준:
  1) 길이: 5분(300초) ~ 90분(5400초) — 희소한 5~14분 북한 현장 브이로그와 15분+ 롱폼을 모두 수집
  2) 구독자: 제한 없음 (구독자 20만 미만 소규모/아웃라이어 + 20만 이상 바이럴 여행 채널 모두 수집, 구독자 수 정밀 조회)
  3) 대상: 외국인이 실제로 북한(평양·라선·원산·개성·마식령·남포·묘향산 등)을 방문해 촬영한 여행 브이로그
  4) 차단: 뉴스·정치·미사일·핵·전쟁·군사·지정학 해설·탈북민 토크쇼·한국측 DMZ 당일치기·30개 영구 저작권 블랙리스트 채널 자동 제외
"""
import argparse
import json
import os
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path

REPO = Path(r"D:\유튜브 국뽕 서칭")
BLACKLIST_JSON = Path(r"E:\유튜브_채널_운영\00_공통지침_및_스킬백업\BLACKLIST_DO_NOT_USE_CREATORS.json")
SUBS_CACHE_PATH = Path(r"C:\Users\User\.gemini\antigravity\brain\14742a76-77dd-4e50-bc19-907a22375506\scratch\channel_subs_cache.json")
STORE_PATH = REPO / "nk_travel_store.json"
OUT_JS_PATH = REPO / "web" / "nk_travel.js"

sys.path.insert(0, str(REPO))
import channel_exclusions as ce
import experience_watch as ew
import hot_shorts_watch as hs
import longform_watch as lw

KST = timezone(timedelta(hours=9))
SCHEMA = 1
MIN_SEC = 300    # 5분 이상 (쇼츠 제외, 5~14분 및 15분+ 모두 포함)
MAX_SEC = 5400   # 90분 이하

# EgIYAg%3D%3D = >20분, EgIQAQ%3D%3D = 전체 관련도, CAISBAgEEAE%3D = 최근 1개월
SORTS = ["EgIYAg%3D%3D", "EgIQAQ%3D%3D"]

NK_QUERIES = [
    # English - General & 2024-2026 Reopening (Rason, Pyongyang, Wonsan)
    "North Korea travel vlog",
    "North Korea vlog foreigner",
    "visiting North Korea vlog",
    "my trip to North Korea vlog",
    "inside North Korea travel vlog",
    "Pyongyang travel vlog",
    "Rason North Korea travel vlog 2025",
    "Rason North Korea vlog 2026",
    "North Korea reopened 2025 travel vlog",
    "North Korea tour vlog Koryo Tours",
    "Young Pioneer Tours North Korea vlog",
    "first time in North Korea vlog",
    "days in North Korea vlog",
    "hours in North Korea vlog",
    "Pyongyang marathon vlog",
    "Air Koryo North Korea flight vlog",
    "Pyongyang metro vlog tourist",
    "North Korea hotel Yanggakdo vlog",
    "North Korea train ride Pyongyang vlog",
    "Masikryong ski resort North Korea vlog",
    "Wonsan Kalma North Korea vlog",
    "Kaesong North Korea travel vlog",
    "North Korea supermarket shopping vlog",
    "North Korea street food restaurant vlog",
    "solo travel North Korea vlog",
    "cycling in North Korea vlog",
    "backpacking North Korea vlog",
    "tourist in Pyongyang vlog",
    "what it's really like visiting North Korea vlog",
    "American tourist North Korea vlog",
    "British tourist North Korea vlog",
    "Australian travel vlog North Korea",
    "European tourist North Korea vlog",
    "Canadian tourist North Korea vlog",
    "Indian travel vlog North Korea",
    "Indonesian travel vlog Korea Utara",
    "Malaysian travel vlog Korea Utara",
    "Filipino travel vlog North Korea",
    "Thai travel vlog เกาหลีเหนือ",
    "Vietnamese travel vlog Triều Tiên",
    # Russian (huge 2024-2026 NK tourism wave!)
    "Северная Корея влог путешествие",
    "Пхеньян влог турист",
    "Расон Северная Корея влог",
    "Вонсан Северная Корея влог",
    "поездка в Северную Корею влог",
    "Масикрён Северная Корея влог",
    "КНДР туризм влог 2025",
    "КНДР поездка 2026 влог",
    # Chinese (Mainland / HK / TW travelers visiting DPRK)
    "朝鲜 旅游 vlog 平壤",
    "北韓 旅遊 vlog 平壤",
    "朝鮮 旅遊 紀錄 平壤",
    "去朝鲜旅游 vlog 丹东",
    "朝鲜 自由行 旅游 平壤",
    "北韓 平壤 旅遊 體驗",
    # Japanese travelers visiting DPRK
    "北朝鮮 旅行 vlog 平壌",
    "北朝鮮 観光 vlog 行ってみた",
    "平壌 旅行 ツアー vlog",
    "北朝鮮 一人旅 訪問",
    # Spanish / French / German / Portuguese / Polish / Italian
    "viaje a Corea del Norte vlog Pyongyang",
    "turismo Corea del Norte vlog",
    "voyage Coree du Nord vlog Pyongyang",
    "Nordkorea Reise Vlog Pjöngjang",
    "viagem Coreia do Norte vlog",
    "Korea Północna vlog wycieczka Pjongjang",
    "Corea del Nord vlog viaggio Pyongyang",
    # Korean-titled foreign / overseas NK travel (strictly excluding defector/news)
    "외국인 북한 여행 브이로그 평양",
    "북한 여행 브이로그 라선 평양",
    "북한 관광 브이로그 원산 마식령",
]

NK_RE = re.compile(
    r"north\s*korea|\bdprk\b|pyongyang|rason|wonsan|kaesong|masikryong|yanggakdo|air\s*koryo|myohyang|nampo\b|"
    r"korea\s*utara|corea\s*del\s*norte|cor[ée]e\s*du\s*nord|nordkorea|coreia\s*do\s*norte|korea\s*p[óo][łl]nocna|corea\s*del\s*nord|"
    r"tri[ềe]u\s*ti[êe]n|เกาหลีเหนือ|북한|평양|라선|나선|원산|마식령|개성|北朝鮮|平壌|朝鲜|朝鮮|北韓|平壤|罗先|羅先|"
    r"северн\w*\s+коре|пхеньян|расон|вонсан|масикр|кндр",
    re.I,
)

TRAVEL_RE = re.compile(
    r"vlog|trip|travel|tour\b|tours\b|tourist|visit(ed|ing)?|went\s*to|going\s*to|inside\b|days?\s*in|hours?\s*in|first\s*time|"
    r"marathon|hotel|train|metro|flight|air\s*koryo|ski|resort|beach|food|restaurant|supermarket|market|shop|street|walk|cycling|bike|"
    r"backpack|solo|journey|experience|reopen|border|dandong|yanggakdo|holiday|vacation|guide|"
    r"여행|방문|투어|관광|브이로그|체험|기차|호텔|맛집|일기|"
    r"旅行|旅遊|旅游|観光|行ってみた|一人旅|訪問|體驗|体验|纪录|紀錄|自由行|跟团|跟團|"
    r"влог|поездк|путешеств|турист|туризм|тур\b|отдых|отел|поезд|метро|еда|курорт|"
    r"viaje|turismo|voyage|reise|viagem|wycieczka|viaggio|เที่ยว|du\s*l[ịi]ch",
    re.I,
)

# Strict exclusion: news, politics, missiles, war, defector talk shows, pure South-Korea DMZ day trips, faceless explainers
NOISE_RE = re.compile(
    r"\bnews\b|breaking|bbc\s*news|cnn\b|fox\s*news|al\s*jazeera|dw\s*news|france\s*24|reuters|bloomberg|cnbc|msnbc|sky\s*news|wion|"
    r"missile|nuclear|nuke|icbm|warhead|sanction|invasion|\bwar\b|military\s*parade|army\s*parade|weapons?|artillery|troops?\s*(in\s*)?ukraine|"
    r"kim\s*jong[\s-]*(un|il)|dictator|regime\s*collapse|propaganda\s*analysis|geopolitic|escalation|threatens?|"
    r"defector|escape(d)?\s*from\s*north|fled\s*north|탈북|새터민|귀순|이제\s*만나러|모란봉|뉴스|속보|정치|미사일|핵실험|김정은|전쟁|도발|군사|열병식|우크라이나\s*파병|"
    r"podcast|interview\s*with|debate|explained|facts?\s*about|did\s*you\s*know|top\s*\d+\s*(crazy|insane|weird|illegal|banned)|things?\s*(banned|illegal)\s*in|"
    r"history\s*of|timeline\s*of|documentary\s*full|national\s*geographic|vice\s*news|frontline\s*pbs|infographics?\s*show|real\s*life\s*lore|"
    r"k-?drama|crash\s*landing|movie\s*recap|trailer|lyrics|\bmv\b|reaction\s*to\s*(north\s*korea\s*)?(song|music|parade|movie)|"
    r"뉴스데스크|뉴스룸|ytn|mbc|kbs|sbs|jtbc|채널a|tv조선|연합뉴스|nhk|ann\s*news|fnn|"
    r"новости|ракет|ядерн|войн|санкци|ким\s*чен\s*ын|диктатор|пропаганд|беженец|побег\s*из|"
    r"新聞|新闻|導彈|导弹|核武|金正恩|脫北|脱北|戰爭|战争|軍事|军事|ミサイル|核実験|脱北|ニュース|政治",
    re.I,
)

# Exclude South-Korea-side DMZ day trips from Seoul (not actual travel inside North Korea)
SK_DMZ_ONLY_RE = re.compile(
    r"(dmz|border|panmunjom).{0,35}(from\s*seoul|south\s*korea|seoul\s*day\s*trip|paju|dora\s*observatory|3rd\s*tunnel|third\s*tunnel)|"
    r"(seoul|south\s*korea).{0,35}(dmz\s*tour|north\s*korea\s*border|looking\s*into\s*north\s*korea|peeking\s*into\s*north\s*korea)",
    re.I,
)

# Exclude news/institutional/broadcaster channels
BAD_CH_RE = re.compile(
    r"\bnews\b|\bcnn\b|\bbbc\b|\bfox\b|reuters|associated\s*press|bloomberg|al\s*jazeera|dw\s*document|vice\b|vox\b|"
    r"national\s*geographic|60\s*minutes|timeline\s*-|free\s*documentary|business\s*insider|\binsider\b|channel\s*4|arte\b|canal\+|"
    r"abc\s*news|cbs\s*news|nbc\s*news|sky\s*news|guardian|new\s*york\s*times|washington\s*post|wall\s*street\s*journal|economist|"
    r"kbs|mbc|sbs|jtbc|ytn|tv조선|채널a|연합|arirang|korea\s*now|nk\s*news|radio\s*free\s*asia|voa\s*news|rt\s*documentary|"
    r"infographics\s*show|bright\s*side|mojo|watchmojo|top\s*10|discover\s*channel|history\s*channel|weather\s*alert|get\.history",
    re.I,
)


def load_uv_blacklist_patterns():
    pats = []
    if BLACKLIST_JSON.exists():
        try:
            data = json.loads(BLACKLIST_JSON.read_text("utf-8"))
            items = data.get("creators", data) if isinstance(data, dict) else data
            if isinstance(items, list):
                for it in items:
                    if isinstance(it, str):
                        h = it.lstrip("@").strip()
                        if h:
                            pats.append(re.escape(h))
                    elif isinstance(it, dict):
                        for k in ("handle", "channel", "name"):
                            v = (it.get(k) or "").lstrip("@").strip()
                            if v:
                                pats.append(re.escape(v))
        except Exception:
            pass
    return re.compile("|".join(sorted(set(pats))), re.I) if pats else None


def fetch_channel_subs_accurate(cid):
    """Extract subscriber count strictly from the channel header in ytInitialData."""
    if not cid:
        return None
    try:
        html = ew.get("https://www.youtube.com/channel/" + cid)
        m = re.search(r"var ytInitialData = (\{.*?\});</script>", html, re.S)
        if m:
            data = json.loads(m.group(1))
            header_json = json.dumps(data.get("header", {}), ensure_ascii=False)
            val = ew.parse_count(header_json, "subscribers")
            if val is not None:
                return val
            if re.search(r'"1 subscriber"', header_json):
                return 1
        return ew.parse_count(html[:250000], "subscribers")
    except Exception:
        return None


def export_js(store, out_path=OUT_JS_PATH):
    items = list(store.get("items", {}).values())
    items.sort(key=lambda v: (-(v.get("views") or 0), v.get("id", "")))
    payload = "window.NK_TRAVEL=" + lw.js_safe(items) + ";\n"
    lw.write_atomic(str(out_path), payload)
    return len(items)


def fetch_subs_batch(cids):
    """Fetch exact subscriber counts via YouTube Data API channels.list (1 unit per 50 channels)."""
    out = {}
    if not cids:
        return out
    try:
        if hs.api_key():
            for part in hs.chunks(list(cids), 50):
                r = hs.api_get("channels", {"part": "statistics", "id": ",".join(part)})
                for it in r.get("items", []):
                    cid = it.get("id")
                    st = it.get("statistics", {})
                    if cid and not st.get("hiddenSubscriberCount") and "subscriberCount" in st:
                        out[cid] = int(st["subscriberCount"])
            return out
    except Exception:
        pass
    with ThreadPoolExecutor(8) as ex:
        for cid, sub in zip(cids, ex.map(fetch_channel_subs_accurate, cids)):
            if sub is not None:
                out[cid] = sub
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry", action="store_true")
    ap.add_argument("--export-only", action="store_true")
    ap.add_argument("--clean-refresh", action="store_true")
    ap.add_argument("--max-queries", type=int, default=len(NK_QUERIES))
    args = ap.parse_args()

    if STORE_PATH.exists():
        store = json.loads(STORE_PATH.read_text("utf-8"))
    else:
        store = {"schema": SCHEMA, "updated": "", "collected_at": "", "items": {}}

    if args.export_only:
        n = export_js(store)
        print(f"[NK] Exported {n} items to {OUT_JS_PATH}")
        return

    excl_cfg = json.loads((REPO / "channel_exclusions.json").read_text("utf-8")) if (REPO / "channel_exclusions.json").exists() else {}
    bl_re = load_uv_blacklist_patterns()
    subs_cache = json.loads(SUBS_CACHE_PATH.read_text("utf-8")) if SUBS_CACHE_PATH.exists() else {}
    store_items = dict(store.get("items", {}))

    if args.clean_refresh:
        removed = 0
        for vid in list(store_items.keys()):
            v = store_items[vid]
            ch, t = v.get("channel", ""), v.get("title", "")
            if BAD_CH_RE.search(ch) or NOISE_RE.search(t) or SK_DMZ_ONLY_RE.search(t) or (bl_re and (bl_re.search(ch) or bl_re.search(t))) or ce.matched(v, excl_cfg):
                del store_items[vid]
                removed += 1
        need = sorted({v["channel_id"] for v in store_items.values() if v.get("channel_id")})
        print(f"[NK] Clean-refresh: removed={removed}, fetching exact official subs for {len(need)} channels...", flush=True)
        fetched = fetch_subs_batch(need)
        for cid, sub in fetched.items():
            subs_cache[cid] = sub
        SUBS_CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
        SUBS_CACHE_PATH.write_text(json.dumps(subs_cache, ensure_ascii=False), encoding="utf-8")
        for v in store_items.values():
            cid = v.get("channel_id")
            if cid in fetched:
                v["subs"] = fetched[cid]
            elif cid in subs_cache and subs_cache[cid] is not None:
                v["subs"] = subs_cache[cid]
        now = datetime.now(KST)
        new_store = {"schema": SCHEMA, "updated": now.strftime("%Y-%m-%d"), "collected_at": hs.now_utc(), "items": store_items}
        lw.write_atomic(str(STORE_PATH), json.dumps(new_store, ensure_ascii=False, indent=1))
        n = export_js(new_store)
        ge15 = sum(1 for v in store_items.values() if (v.get("duration_sec") or 0) >= 900)
        lt15 = n - ge15
        lt200 = sum(1 for v in store_items.values() if isinstance(v.get("subs"), int) and v["subs"] < 200_000)
        ge200 = sum(1 for v in store_items.values() if isinstance(v.get("subs"), int) and v["subs"] >= 200_000)
        unk = n - lt200 - ge200
        out = sum(1 for v in store_items.values() if isinstance(v.get("subs"), int) and v["subs"] < 100_000 and (v.get("views") or 0) >= 5000 and (v.get("views") or 0) / max(v["subs"], 500) >= 2.0)
        print(f"[NK] FINAL={n} | 15m+={ge15} / 5~14m={lt15} | <200K={lt200} (outliers={out}) / 200K+={ge200} / unk={unk}", flush=True)
        for v in sorted(store_items.values(), key=lambda x: -(x.get("views") or 0))[:10]:
            st = f"{v['subs']/1000:7.1f}K" if isinstance(v.get("subs"), int) else "     ?  "
            print(f"  [TOP] {v['id']} | {v['duration_sec']//60:2d}m | subs={st} | views={v['views']:9,d} | {v['channel'][:22]:22s} | {v['title'][:48]}", flush=True)
        for v in sorted([x for x in store_items.values() if isinstance(x.get("subs"), int) and x["subs"] < 100_000 and (x.get("views") or 0) >= 5000], key=lambda x: -(x["views"] / max(x["subs"], 500)))[:8]:
            rt = v["views"] / max(v["subs"], 500)
            print(f"  [OUTLIER] {v['id']} | {v['duration_sec']//60:2d}m | subs={v['subs']/1000:5.1f}K | views={v['views']:9,d} ({rt:5.1f}x) | {v['channel'][:20]:20s} | {v['title'][:45]}", flush=True)
        return

    jobs = []
    for q in NK_QUERIES[: args.max_queries]:
        for sp in SORTS:
            jobs.append((q, sp))

    print(f"[NK] Starting {len(jobs)} zero-quota public searches ({min(args.max_queries, len(NK_QUERIES))} queries x {len(SORTS)} sorts)...", flush=True)

    def fetch_job(job):
        q, sp = job
        try:
            return q, ew.search(q, sp)
        except Exception:
            return q, []

    candidates = {}
    with ThreadPoolExecutor(6) as ex:
        for q, rows in ex.map(fetch_job, jobs):
            for v in rows:
                vid = v.get("id", "")
                if not hs.ID_RE.match(vid) or vid in store_items or vid in candidates:
                    continue
                sec = v.get("duration_sec")
                if not isinstance(sec, int) or sec < MIN_SEC or sec > MAX_SEC:
                    continue
                title = v.get("title", "")
                ch = v.get("channel", "")
                if not NK_RE.search(title):
                    continue
                if not TRAVEL_RE.search(title):
                    continue
                if NOISE_RE.search(title) or SK_DMZ_ONLY_RE.search(title) or BAD_CH_RE.search(ch):
                    continue
                if bl_re and (bl_re.search(ch) or bl_re.search(title)):
                    continue
                if ce.matched({"channel": ch, "channel_id": v.get("channel_id", ""), "title": title}, excl_cfg):
                    continue
                candidates[vid] = (q, v)

    print(f"[NK] Filtered new >=5m foreign North Korea travel candidates: {len(candidates)}", flush=True)

    need_cids = sorted({v["channel_id"] for _, v in candidates.values() if v.get("channel_id") and v["channel_id"] not in subs_cache})
    if need_cids:
        print(f"[NK] Fetching subscriber counts for {len(need_cids)} channels...", flush=True)
        for cid, sub in fetch_subs_batch(need_cids).items():
            subs_cache[cid] = sub
        SUBS_CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
        SUBS_CACHE_PATH.write_text(json.dumps(subs_cache, ensure_ascii=False), encoding="utf-8")

    now = datetime.now(KST)
    today = now.strftime("%Y-%m-%d")

    stats = {"lt15": 0, "ge15": 0, "sub_lt200k": 0, "sub_ge200k": 0, "sub_unk": 0, "outliers": 0}
    added_list = []

    for vid, (q, v) in candidates.items():
        cid = v.get("channel_id", "")
        subs = subs_cache.get(cid)
        views = int(v.get("views") or 0)
        sec = int(v["duration_sec"])

        if sec >= 900:
            stats["ge15"] += 1
        else:
            stats["lt15"] += 1

        if isinstance(subs, int) and subs > 0:
            if subs < 200_000:
                stats["sub_lt200k"] += 1
                ratio = views / max(subs, 500)
                if subs < 100_000 and ratio >= 2.0 and views >= 5000:
                    stats["outliers"] += 1
            else:
                stats["sub_ge200k"] += 1
        else:
            stats["sub_unk"] += 1

        pub_str = ""
        if isinstance(v.get("age_h"), (int, float)):
            pub_str = (now - timedelta(hours=v["age_h"])).strftime("%Y-%m-%d")

        rec = {
            "id": vid,
            "title": v["title"],
            "channel": v.get("channel", ""),
            "channel_id": cid,
            "subs": subs,
            "views": views,
            "country": "북한",
            "section": "nk_travel",
            "nk_travel": True,
            "length": v.get("length"),
            "duration_sec": sec,
            "published": pub_str,
            "first_seen": today,
            "nk_query": q,
        }
        store_items[vid] = rec
        added_list.append(rec)

    print(
        f"[NK] ACCEPTED: +{len(added_list)} | 15m+={stats['ge15']} / 5~14m={stats['lt15']} | "
        f"<200K={stats['sub_lt200k']} (outliers={stats['outliers']}) / 200K+={stats['sub_ge200k']} / unk_subs={stats['sub_unk']}",
        flush=True,
    )

    added_list.sort(key=lambda r: -(r.get("views") or 0))
    for r in added_list[:15]:
        s_txt = f"{r['subs']/1000:6.1f}K" if isinstance(r.get("subs"), int) else "    ?  "
        print(f"  [NK TOP] {r['id']} | {r['duration_sec']//60:2d}m | subs={s_txt} | views={r['views']:9,d} | {r['channel'][:22]:22s} | {r['title'][:52]}", flush=True)

    if args.dry:
        return

    new_store = {
        "schema": SCHEMA,
        "updated": today,
        "collected_at": hs.now_utc(),
        "items": store_items,
    }
    lw.write_atomic(str(STORE_PATH), json.dumps(new_store, ensure_ascii=False, indent=1))
    total = export_js(new_store)
    print(f"[NK] Saved {STORE_PATH.name} & web/nk_travel.js (total={total})", flush=True)


if __name__ == "__main__":
    main()
