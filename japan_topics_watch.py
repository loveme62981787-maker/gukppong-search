# -*- coding: utf-8 -*-
"""일본 영상 중 '아직 비어 있는데 터지는 주제' 4가지를 먼저 찾아 web/japan_topics.js 로 저장

    python japan_topics_watch.py            검색 → web/japan_topics.js
    python japan_topics_watch.py --dry      저장 없이 요약만 출력

주제 4가지 (기획 분석 기준, 중위 조회수와 평균 대비 배수):
  가족 첫 방일·서프라이즈 / 일식·첫입 리액션 / 이자카야·밤 술자리 / 접객·친절·배려
이미 포화된 주제(치안·심야, 철도·교통, 육아·아이, 제조업·자동차, 풍경·계절·온천, 편의점·가격)는 일부러 찾지 않는다.

TOPICS 가 주제 이름과 판별 규칙(정규식)의 기준이며, 사이트(web/index.html)도 japan_topics.js 안의 JP_TOPICS 를
그대로 써서 기존 영상까지 같은 기준으로 분류한다. 주제를 고치려면 여기만 고치면 된다.
experience_watch.py 의 검색·파싱 함수를 재사용한다. (API 키 불필요, 표준 라이브러리만 사용)
"""
import json
import os
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

import experience_watch as ew

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "web", "japan_topics.js")
STORE = os.path.join(BASE, "japan_topics_store.json")
KST = timezone(timedelta(hours=9))
MIN_SEC = 601
MAX_ITEMS = 900
EXCLUDE_JP_RE = re.compile(
    r"official (music )?video|lyrics|\[?(overseas|foreign) reactions?\]?|海外の反応|"
    r"danny\s*(&|and)\s*diggy|nicole\s*(&|and)\s*james\s*in\s*japan|"
    r"日本食冒険記|ブラボージャパン|訪日ありがとう|日本に涙した旅人たち",
    re.I,
)
KANA_RE = re.compile(r"[ぁ-んァ-ヶ]")

# 주제 이름 -> (판별 정규식(JS·파이썬 공통 문법만 사용, 대소문자 무시), 설명)
TOPICS = {
    "👶 아기·약자·가족 × 일본 대비": (
        r"\bbaby\b|\btoddler\b|stroller|wheelchair|elderly|pregnant|\bfamily\b(?!\s?mart)|\bparents?\b|\bmom\b|\bdad\b|\bmother\b|\bfather\b|"
        r"grandparents?|grandma|grandpa|\bsurprise|first visit|아기|유모차|휠체어|가족|부모님|엄마|아빠|서프라이즈|첫 방일|子連れ|赤ちゃん|家族|サプライズ",
        "API 395만 뷰급 1순위 · 아기·가족·불편조건 × 일본 현장 대비"),
    "🆚 타국 비교·서비스 충격·체류연장": (
        r"after (china|europe|america|usa|paris|london)|compared to (home|america|europe|us|uk)|making glasses|jins|zoff|optician|eye exam|"
        r"hospital.{0,20}japan|dentist.{0,20}japan|extend(ed|ing)? (my|our) stay|stay longer|don'?t want to leave|"
        r"안경|병원|체류 연장|延泊|眼鏡|メガネ|病院|比較",
        "API 213만~243만 뷰 · 타국 직후 비교 & 안경·병원·체류 연장 결심"),
    "🚄 1장면 즉각 반응·접객·친절": (
        r"shinkansen.{0,20}(passing|speed|fast|reaction)|omotenashi|hospitality|customer service|politeness|\bpolite\b|kindness|so kind|\bmanners\b|"
        r"considerate|courtesy|lost (wallet|phone)|lost and found|stranger helped|접객|친절|배려|오모테나시|신칸센|おもてなし|新幹線",
        "API 680만 쇼츠급 · 1장면 충격 반응 + 오모테나시·분실물"),
    "🏮 이자카야·밤 술자리": (
        r"izakaya|이자카야|\bsake\b|사케|nomihodai|bar hopping|yokocho|golden gai|nightlife|night out|highball|하이볼|술집|술자리|居酒屋|飲み会|"
        r"drinking in (japan|tokyo|osaka)",
        "중위 4.7만 · 평균의 1.16배"),
    "🍣 일식·첫입 리액션 (보조)": (
        r"sushi|ramen|wagyu|tempura|takoyaki|okonomiyaki|yakitori|udon|\bsoba\b|katsu|omakase|onigiri|japanese food|first bite|"
        r"first time (trying|eating|tasting)|try(ing)? japanese|taste test|일식|스시|초밥|라멘|와규|첫입|첫 입|먹방|寿司|ラーメン",
        "보조 갈래 · 단순 먹방 단독 금지, 반전·장인정신 동반 시만 채택"),
}
QUERIES = {
    "👶 아기·약자·가족 × 일본 대비": [
        "traveling Japan with baby toddler vlog", "Japan with a baby stroller vlog", "Tokyo with toddler family vlog",
        "wheelchair accessible Japan travel vlog", "first time in Japan with parents vlog", "bringing my parents to Japan first time",
        "taking my mom to Japan first time vlog", "taking my dad to Japan first time vlog",
        "family first time in Japan vlog", "surprising my parents Japan trip", "kids first time in Japan travel vlog",
        "외국인 아기 데리고 일본 여행", "일본 가족 여행 외국인 브이로그",
    ],
    "🆚 타국 비교·서비스 충격·체류연장": [
        "visiting Japan after China culture shock", "Japan after Europe travel vlog", "Japan vs America culture shock vlog",
        "making glasses in Japan JINS Zoff", "buying glasses in Japan 30 minutes", "Japan hospital emergency room foreigner vlog",
        "going to a doctor clinic in Japan foreigner", "we extended our stay in Japan", "extending my trip in Japan vlog",
        "why I don't want to leave Japan vlog", "living in Japan vs USA cost of living", "Japanese school culture foreigner",
        "일본 안경 맞추기 외국인", "일본 병원 외국인 체험",
    ],
    "🚄 1장면 즉각 반응·접객·친절": [
        "lost my wallet in Japan returned", "lost phone in Japan police koban", "Japanese kindness stranger helped me vlog",
        "Japanese hospitality blew our minds", "rural Japan kindness locals travel vlog", "Shinkansen first time reaction vlog",
        "Sunrise Izumo sleeper train Japan vlog", "Japanese highway rest stop service area vlog",
        "walking alone at night Tokyo solo female vlog", "cycling across Japan locals kindness vlog",
        "Japan customer service shocked tourist vlog", "omotenashi Japan first time vlog",
    ],
    "🏮 이자카야·밤 술자리": [
        "izakaya first time foreigner Japan vlog", "Japanese bar hopping first time vlog", "Golden Gai Omoide Yokocho vlog",
        "Kanazawa Takayama Japan travel vlog", "Kyushu road trip Japan travel vlog", "Hokkaido winter trip first time vlog",
        "staying in a traditional ryokan Japan first time", "Japanese convenience store 7-eleven first time vlog",
    ],
    "🍣 일식·첫입 리액션 (보조)": [
        "first time trying Japanese food Japan vlog", "wagyu first time Japan travel vlog", "Japanese chef craftsmanship vlog",
    ],
}
SORTS = ["EgIQAQ%3D%3D", "CAISBAgEEAE%3D", "CAMSAhAB"]  # 관련도순 / 이번 달 최신순 / 조회수순(전체 기간)
JP_WORDS = ["japan", "japanese", "tokyo", "osaka", "kyoto", "hokkaido", "fukuoka", "okinawa", "일본", "도쿄", "오사카", "교토", "日本", "東京", "大阪", "京都"]
KR_WORDS = ["korea", "seoul", "busan", "jeju", "k-pop", "kpop", "한국", "대한민국", "서울", "부산", "제주", "한류", "韓国"]
PATTERNS = {name: re.compile(rule, re.I) for name, (rule, _) in TOPICS.items()}


def topics_of(text):
    return [n for n, p in PATTERNS.items() if p.search(text)]


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    dry = "--dry" in sys.argv
    now = datetime.now(KST)
    today = now.strftime("%Y-%m-%d")
    store = {}
    if os.path.exists(STORE):
        try:
            with open(STORE, encoding="utf-8") as f:
                store = json.load(f)
        except (OSError, json.JSONDecodeError):
            store = {}
    found = {}
    for topic, queries in QUERIES.items():  # 주제 순서대로 먼저 찾는다
        n0 = len(found)
        for q in queries:
            for sp in SORTS:
                for v in ew.search(q, sp):
                    title = v["title"]
                    text = title + " " + v["channel"]
                    topics = topics_of(title)  # 주제는 제목만 보고 판별 (채널 이름의 Family/Dad 같은 단어로 오분류 방지)
                    if v["age_h"] is None or not topics or not any(w in text.lower() for w in JP_WORDS):
                        continue
                    if any(w in title.lower() for w in KR_WORDS):
                        continue  # 한국이 함께 나오는 영상은 일본 주제가 아니므로 제외
                    if v["duration_sec"] is not None and v["duration_sec"] < MIN_SEC:
                        continue  # 쇼츠 제외 (길이를 모르면 유지)
                    if EXCLUDE_JP_RE.search(text) or KANA_RE.search(v["channel"]):
                        continue
                    v.update(country="일본", topics=topics)
                    found.setdefault(v["id"], v)
                time.sleep(0.4)
        print(f"[{topic}] 누적 {len(found)}개 (+{len(found) - n0})")
    ids = sorted({v["channel_id"] for v in found.values()})
    with ThreadPoolExecutor(6) as ex:
        subs = dict(zip(ids, ex.map(ew.channel_subs, ids)))
    items = [{"id": v["id"], "title": v["title"], "channel": v["channel"], "channel_id": v["channel_id"], "subs": subs.get(v["channel_id"]),
              "views": v["views"], "country": "일본", "section": "jp_topic", "jp_topics": v["topics"],
              "age_text": v["age_text"], "length": v["length"], "duration_sec": v["duration_sec"],
              "published": (now - timedelta(hours=v["age_h"])).strftime("%Y-%m-%d"), "first_seen": store.get(v["id"], today)}
             for v in found.values()]
    items.sort(key=lambda x: (x["first_seen"], x["views"]), reverse=True)
    items = items[:MAX_ITEMS]
    by_topic = {t: sum(t in i["jp_topics"] for i in items) for t in TOPICS}
    print(f"일본 주제 영상 {len(items)}개 {by_topic}")
    if dry:
        for i in items[:20]:
            print(f"  {','.join(i['jp_topics'])[:18]:18} {i['length'] or '-':>8} 조회 {i['views']:>9,} {i['channel']} | {i['title'][:45]}")
        return
    with open(STORE, "w", encoding="utf-8") as f:
        json.dump({i["id"]: i["first_seen"] for i in items}, f, ensure_ascii=False)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    topics_js = {n: {"rule": rule, "info": info} for n, (rule, info) in TOPICS.items()}
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("window.JP_TOPICS=%s;\nwindow.JP_TOPIC_ITEMS=%s;\n" % (json.dumps(topics_js, ensure_ascii=False), json.dumps(items, ensure_ascii=False)))
    print("저장: web/japan_topics.js")


if __name__ == "__main__":
    main()
