// 국뽕 점수 기준과 '간이 채점기' (브라우저·node 공용)
// 정밀한 점수는 사람(또는 Claude 스킬)이 스크립트를 읽고 매기고, 이 파일의 estimate() 는 키워드 규칙으로 계산한 '참고용 예비 점수'다.
// 기준 설명(RUBRIC·GRADES)은 사이트의 '점수 기준' 화면이 그대로 읽어 쓴다. 기준을 바꾸면 사이트 설명도 같이 바뀐다.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.GukScore = api;
})(typeof self !== "undefined" ? self : this, function () {
  // ---- 1) 점수 기준 (100점 — 2026-12-08 API 286편 + Claude 4대 보완 반영) ----
  const RUBRIC = [
    {key: "density", label: "포인트 밀도", max: 20, desc: "사건·대비·시스템 체험 포인트가 10분당 몇 개 나오는가 (단순 먹방 반복은 0.5 상한, 한입 반전·비교 동반 시 1.0 인정)",
      hi: "10분에 6개 이상 (반전·비교·교통·인정미가 고르게 등장)", lo: "사건·반전 없이 '맛있다' 반복·준비 잡담 위주"},
    {key: "reaction", label: "반응 강도", max: 15, desc: "말문 막힘·눈물·체류 연장 결심 같은 강한 감정 변화가 있는가 ('맛있다·예쁘다'는 중반응으로 하향)",
      hi: "'절대 2박 더 연장할래', '할 말을 잃었다', '눈물이 났다'", lo: "'맛있어요, 예뻐요'만 반복"},
    {key: "twist", label: "반전·낙차·위기해소", max: 25, desc: "생각 뒤집힘·자국 비교 충격(최대 18점) + 돌발 위기→현지 도움 추가 보너스(최대 7점). ※ 응급실·파출소·아기 장면은 얼굴·신상을 가려도 이야기가 성립할 때만 가점",
      hi: "'기대 뒤집힘+가격/속도 비교(18점)' + '타이어 펑크 도움·파출소 환대(+7점)'", lo: "갈등·비교·위기 없이 코스만 순서대로 소개"},
    {key: "rarity", label: "소재 희소성", max: 15, desc: "흔한 서울·도쿄 코스가 아닌 지방·신선한 체험인가. 사건·비교·반전 없이 먹기만 하면 희소성 최대 6점 상한 (스린 야시장도 좋은 사건이 있으면 감점 면제)",
      hi: "울릉도·시코쿠·타이난/가오슝·닝샤/라오허제·안경/의료 체험", lo: "사건·반전 없이 먹기만 반복(상한 6점), 경복궁→명동 코스"},
    {key: "thumb", label: "썸네일·쇼츠화", max: 15, desc: "롱폼 썸네일과 파생 쇼츠로 바로 뽑히는 짧은 직접 인용구·충격 장면·숫자 대비가 있는가",
      hi: "10단어 이내 강렬 인용구 + 반전/비교/위기 1장면", lo: "설명 위주 가이드, 쇼츠로 자를 결정적 순간 없음"},
    {key: "favor", label: "호의 일관성", max: 10, desc: "영상 전체 흐름이 호의적인가. 불평·논란·광고 구간은 감점",
      hi: "불평이 거의 없고 '고마워요'·재방문 의사로 끝남", lo: "숙소 혹평·바가지·비하 발언·스폰서 구간"}
  ];
  const GRADES = [
    {g: "S", min: 82, label: "바로 쓸 만한 소재 (롱폼+쇼츠 동시 폭발권)"},
    {g: "A", min: 68, label: "좋은 소재 (구간 편집으로 더 좋아짐)"},
    {g: "B", min: 54, label: "참고할 만한 소재 (손질 필요)"},
    {g: "C", min: 0, label: "단독으로는 약함 (단순 먹방·장면만 컷으로)"}
  ];
  const gradeOf = n => (GRADES.find(x => n >= x.min) || GRADES[GRADES.length - 1]).g;
  // 포인트 1개 = 외국인이 (a) 한국·일본·대만의 구체적 장면을 직접 겪고 (b) 놀람·감탄·비교·반전·위기해소 반응을 보인 것. 단순 먹방 반복·약반응은 0.5개
  const POINT_RULE = "외국인이 한국·일본·대만의 구체적 장면을 직접 겪고 놀람·비교·반전·위기해소를 보인 것이 1개예요. 먹방도 한입에 생각이 뒤집히면 1개, 반전 없이 '맛있다'만 반복하면 0.5개예요.";

  // ---- 2) 국뽕 포인트 갈래 (한국 12갈래 / 일본 12갈래 / 대만 12갈래) ----
  const FOOD_ONLY_CAT_IDS = new Set(["food", "cafe", "nightmarket_tw", "breakfast_tw", "tea_fruit_tw"]);
  const CATS = {
    kr: [
      {id: "safety", name: "안전·치안", words: ["safe", "safety", "cctv", "walk alone", "walking alone", "at night", "nothing will happen", "lost wallet", "lost phone", "returned", "안전", "치안", "분실물"]},
      {id: "transport", name: "대중교통·이동", words: ["subway", "metro", "ktx", "express train", "airport railroad", "arex", "t-money", "tmoney", "climate card", "bus ", "taxi", "stroller", "지하철", "버스", "택시", "교통"]},
      {id: "convenience", name: "편의·속도", words: ["convenience store", " cu ", "gs25", "7-eleven", "seven eleven", "delivery", "kiosk", "24 hours", "24-hour", "wifi", "wi-fi", "internet speed", "same day", "15 minutes", "glasses", "self-service", "편의점", "배달", "키오스크", "안경"]},
      {id: "food", name: "음식·식문화", words: ["bbq", "barbecue", "kimchi", "tteokbokki", "chicken", "bibimbap", "samgyeopsal", "pork belly", "side dish", "stew", "soup", "noodle", "market food", "street food", "restaurant", "삼겹살", "치킨", "떡볶이", "비빔밥", "반찬", "맛집"]},
      {id: "cafe", name: "카페·디저트", words: ["cafe", "café", "coffee", "dessert", "bakery", "salt bread", "latte", "matcha", "bingsu", "cake", "카페", "디저트", "빙수"]},
      {id: "night", name: "밤·놀거리", words: ["night market", "nightlife", "karaoke", "noraebang", "arcade", "pc bang", "photo booth", "claw machine", "night view", "han river", "야경", "노래방", "포토부스", "한강"]},
      {id: "beauty", name: "뷰티·쇼핑", words: ["olive young", "skincare", "skin care", "sheet mask", "cosmetic", "daiso", "k-beauty", "makeup", "hair salon", "shopping", "fashion", "올리브영", "다이소", "화장품", "쇼핑"]},
      {id: "nature", name: "도시·자연·풍경", words: ["view", "scenery", "mountain", "river", "sunset", "sunrise", "island", "beach", "nature", "hike", "hiking", "lake", "landscape", "cable car", "풍경", "산", "바다", "섬"]},
      {id: "tradition", name: "전통·문화유산", words: ["palace", "hanok", "hanbok", "temple", "tradition", "heritage", "unesco", "museum", "folk village", "궁", "한옥", "한복", "사찰", "문화유산"]},
      {id: "society", name: "사회 시스템·교육", words: ["immigration", "tax refund", "tax free", "tax-free", "public toilet", "recycling", "healthcare", "hospital", "emergency room", "clinic", "school", "system", "free entry", "응급실", "병원", "학교", "입국", "택스리펀", "면세"]},
      {id: "people", name: "사람·예의·정서", words: ["kind", "friendly", "helpful", "polite", "locals", "staff", "welcoming", "warm", "generous", "gave me", "helped us", "stranger", "baby", "친절", "배려", "정", "도움"]},
      {id: "pop", name: "K팝·팬덤·콘텐츠", words: ["k-pop", "kpop", "idol", "k-drama", "kdrama", "filming location", "bts", "blackpink", "concert", "fan ", "드라마", "아이돌", "팬"]}
    ],
    jp: [
      {id: "hospitality", name: "접객·친절·배려", words: ["omotenashi", "hospitality", "staff", "friendly", "kind", "helpful", "polite", "helped", "stranger", "glasses", "jins", "zoff", "hospital", "접객", "친절", "배려", "안경"]},
      {id: "clean", name: "치안·청결", words: ["clean", "safe", "safety", "spotless", "trash", "no litter", "koban", "lost wallet", "returned", "청결", "치안", "깨끗"]},
      {id: "transport", name: "대중교통·정확성", words: ["shinkansen", "bullet train", "on time", "punctual", "suica", "pasmo", "subway", "train", "stroller", "wheelchair", "신칸센", "지하철", "교통"]},
      {id: "konbini", name: "편의점·자판기", words: ["konbini", "convenience store", "7-eleven", "seven eleven", "family mart", "familymart", "lawson", "vending machine", "편의점", "자판기"]},
      {id: "food", name: "일식·첫입", words: ["sushi", "ramen", "tempura", "udon", "soba", "wagyu", "yakitori", "tonkatsu", "onigiri", "matcha", "omelette", "curry", "초밥", "라멘", "우동"]},
      {id: "izakaya", name: "이자카야·밤 술자리", words: ["izakaya", "standing bar", "sake", "yokocho", "highball", "이자카야", "야키니쿠"]},
      {id: "family", name: "가족·약자·서프라이즈", words: ["my family", "kids", "baby", "toddler", "stroller", "wheelchair", "my daughter", "my son", "parents", "elderly", "surprise", "가족", "아이", "아기", "유모차"]},
      {id: "tradition", name: "전통·문화유산", words: ["shrine", "temple", "ryokan", "onsen", "kimono", "festival", "castle", "tea ceremony", "신사", "료칸", "온천", "축제"]},
      {id: "nature", name: "도시·자연·계절 풍경", words: ["fuji", "cherry blossom", "autumn leaves", "view", "island", "mountain", "beach", "deer", "sunset", "scenery", "후지", "벚꽃", "단풍", "풍경"]},
      {id: "otaku", name: "쇼핑·애니·게임", words: ["akihabara", "anime", "manga", "pokemon", "pokémon", "uniqlo", "don quijote", "donki", "figure", "gachapon", "arcade", "daiso", "애니", "포켓몬", "다이소"]},
      {id: "manners", name: "사람·예의·질서", words: ["queue", "line up", "orderly", "respectful", "manners", "no one crosses", "bow", "extend", "stay longer", "예의", "질서"]},
      {id: "price", name: "물가·가성비·타국비교", words: ["cheap", "affordable", "reasonable", "so cheap", "yen", "price", "compared to", "after china", "back home", "가성비", "저렴"]}
    ],
    tw: [
      {id: "people_tw", name: "사람·친절·인정미(人情味)", words: ["kind", "friendly", "helpful", "warm", "welcoming", "locals", "hospitality", "generous", "gave us", "helped", "stranger", "police station", "flat tire", "wheelchair", "친절", "인정미", "人情味", "파출소", "도움"]},
      {id: "safety_tw", name: "안전·치안·청결", words: ["safe", "safety", "clean", "spotless", "at night", "walk alone", "no trash", "baby", "stroller", "안전", "치안", "청결"]},
      {id: "transport_tw", name: "교통·이동·이지카드(悠遊卡)", words: ["mrt", "hsr", "high speed rail", "bullet train", "easycard", "easy card", "youbike", "ubike", "metro", "train", "bus", "rest stop", "교통", "이지카드", "고속철", "捷運", "悠遊卡"]},
      {id: "konbini_tw", name: "24시 편의점·생활시스템", words: ["7-eleven", "seven eleven", "familymart", "family mart", "convenience store", "3am", "midnight", "receipt lottery", "garbage truck", "hospital", "healthcare", "traditional chinese", "편의점", "영수증", "쓰레기차", "超商", "繁體字"]},
      {id: "nightmarket_tw", name: "야시장·길거리 미식", words: ["night market", "raohe", "shilin", "ningxia", "liuhe", "fengjia", "stinky tofu", "pepper bun", "street food", "oyster omelette", "fried chicken", "야시장", "취두부", "지파이", "夜市"]},
      {id: "breakfast_tw", name: "아침식사(早餐店)·로컬식당", words: ["breakfast", "danbing", "soy milk", "beef noodle", "luroufan", "braised pork", "xiao long bao", "dumpling", "hot pot", "hotpot", "우육면", "아침식사", "루로우판", "훠궈"]},
      {id: "tea_fruit_tw", name: "차·카페·디저트·열대과일", words: ["boba", "bubble tea", "milk tea", "oolong", "tea", "mango", "shaved ice", "pineapple cake", "guava", "fruit", "cafe", "버블티", "망고빙수", "우롱차", "과일"]},
      {id: "nature_tw", name: "해양·산악·자연풍경", words: ["taroko", "alishan", "sun moon lake", "kenting", "teapot mountain", "yehliu", "gorge", "ocean", "coast", "mountain", "sunrise", "hiking", "아리산", "타이루거", "컨딩", "바다"]},
      {id: "regional_tw", name: "지방 도시·환도(環島) 매력", words: ["tainan", "kaohsiung", "taitung", "hualien", "yilan", "taichung", "jiufen", "shifen", "cycling", "round island", "타이난", "가오슝", "타이둥", "화롄", "지우펀", "환도"]},
      {id: "culture_tw", name: "전통·종교·온천·문화유산", words: ["temple", "longshan", "palace museum", "hot spring", "beitou", "wulai", "jiaoxi", "lantern", "indigenous", "사원", "용산사", "온천", "고궁박물원", "천등"]},
      {id: "stay_tw", name: "숙소·환대·체류연장", words: ["hotel", "homestay", "minsu", "host", "extend", "stay longer", "don't want to leave", "never leaving", "숙소", "민박", "호스트"]},
      {id: "value_tw", name: "물가·가성비(高CP值)·타국 비교", words: ["cheap", "affordable", "value", "reasonable", "price", "underrated", "better than", "compared to", "vs japan", "vs korea", "one minute", "가성비", "저렴"]}
    ]
  };

  // ---- 3) 반응·반전·위기해소·자국비교·부정·주의 어휘 ----
  const STRONG = [
    "amazing", "incredible", "insane", "unbelievable", "best", "stunning", "breathtaking", "wow",
    "love it", "loved it", "obsessed", "perfect", "can't believe", "cannot believe", "never seen",
    "never had", "10 out of 10", "unreal", "magical", "heaven", "crazy cheap", "so cheap",
    "blown away", "speechless", "life-changing", "mind-blowing", "crying", "tears", "made me cry",
    "extend our stay", "extend my stay", "stay longer", "don't want to leave", "never leaving",
    "moving here", "faith in humanity", "restored my faith", "goosebumps",
    "dinguerie", "incroyable", "increíble", "espectacular",
    "대박", "최고", "감동", "미쳤", "놀라", "눈물", "울컥", "할 말을 잃", "연장"
  ];
  const MEDIUM = [
    "delicious", "so good", "tasty", "yummy", "fantastic", "awesome", "gorgeous", "buenísimo",
    "beautiful", "nice", "cute", "pretty", "impressive", "impressed", "cool", "lovely", "great",
    "so clean", "really good", "i like", "i love", "comfortable", "peaceful", "relaxing", "fresh",
    "surprised", "sweet", "맛있", "예쁘", "멋지", "깨끗", "친절", "chulo", "guay", "génial", "masarap", "ang ganda"
  ];
  const NEG = ["tired", "exhausted", "hate", "annoying", "annoyed", "disgusting", "terrible", "awful", "horrible", "expensive", "overpriced", "rude", "crowded", "packed", "scam", "dirty", "disappointed", "disappointing", "not good", "bad", "worst", "chaotic", "too hot", "too cold", "pissed", "stressful", "wasted", "refund", "불평", "별로", "실망", "비싸"];
  const TWIST = [
    /(didn'?t|did not|never|wasn'?t|was not) (really )?(expect|think)/,
    /not expecting/, /to my surprise/, /surprisingly/, /turned out/,
    /i thought .{0,60}\bbut\b/, /expected .{0,60}\b(but|and)\b/, /plot twist/,
    /actually .{0,30}\b(better|good|amazing|great)\b/, /unexpected/, /(shocked|stunned)/,
    /better than (i|we) (expected|thought)/, /changed my (mind|mind about)/, /i was wrong/,
    /thought i would hate/, /hated the smell.{0,40}(love|amazing|good|wow)/
  ];
  // 돌발 위기·약자·불편 상황 → 현지 도움·배려 해소 (추가 최대 7점 보너스)
  const CRISIS_HELP = [
    /(flat tire|puncture|broke down|broken|stuck|trapped|lost my|lost our|got lost|missed the|wrong train|wrong bus|emergency|hospital|clinic|sick|injured|fever|rainstorm|pouring).{0,90}(help|helped|kind|saved|fixed|gave|free|drive|drove|took us|police|station|staff|local|stranger)/i,
    /(help|helped|saved|fixed|rescued|gave us|invited us|paid for|refused to take money|wouldn'?t let us pay).{0,60}(stranger|local|police|driver|owner|grandma|grandpa|staff|cyclist|rider)/i,
    /(baby|toddler|stroller|wheelchair|disabled|elderly|pregnant|60-?year|70-?year|80-?year).{0,80}(subway|train|bus|mrt|help|seat|kind|easy|accessible|amazed|shocked|cried|tears)/i,
    /(위기|펑크|고장|길 ?잃|응급실|병원|파출소|휠체어|유모차|아기).{0,50}(도움|도와|친절|감동|눈물|배려|무료)/
  ];
  // 자국/타국 비교 + 구체 가격·속도·시간 숫자 충격 (생각 뒤집힘과 합쳐 최대 18점)
  const COMPARE_NUM = [
    /(compared to|back home|in (the )?(us|usa|uk|america|europe|canada|australia|france|germany|china|london|new york)|unlike (the )?(us|europe|home)|where i'?m from).{0,80}(\$\d+|\d+\s?(dollars?|bucks|euros?|pounds?|won|yen|ntd|minutes?|mins?|seconds?|hours?|times|%|percent)|free|cheap|fast|clean|safe)/i,
    /(\$\d+|\d+\s?(dollars?|bucks|euros?|pounds?|minutes?|mins?|seconds?|seconds? later|yen|won|ntd)).{0,60}(compared to|back home|in america|in the us|in europe|here it'?s|only cost|took only|within|less than)/i,
    /(under|less than|in just|only)\s+(\d+|one|two|three|five|ten|fifteen)\s+(minutes?|mins?|seconds?|dollars?|bucks)/i,
    /(미국|유럽|영국|호주|중국|본국).{0,40}(비교|달러|분 ?만|초 ?만|무료|공짜|배)/
  ];
  // 위기 가점 안전 조건: 응급실·파출소·아기 장면은 얼굴·신상·의료정보 보호 확인 경고
  const PRIVACY_CRISIS_RE = /\b(baby|toddler|stroller|emergency room|hospital|clinic|police station|police officer|koban)\b|응급실|병원|파출소|아기|유모차/i;

  const SPONSOR_RE = /sponsor|promo code|use my code|discount code|link in (the )?description|#ad\b|paid partnership|affiliate|klook|hotels\.com|\bdji\b|osmo|booking\.com|thanks to .{0,30} for (sponsoring|making)/i;
  const SENSITIVE_RE = /dokdo|takeshima|liancourt|comfort women|prostitut|north korea|racis[tm]|homeless|terrorist/i;
  const PROFANITY_RE = /\b(fuck\w*|shit\w*|bitch\w*|bastard\w*|asshole\w*|cunt\w*)\b/gi;
  // 흔한 코스(희소성 감점) — 스린 야시장은 사건·반전 없을 때만 조건부 감점
  const CLICHE = [
    "myeongdong", "gyeongbokgung", "namsan", "n seoul tower", "hongdae", "gangnam", "itaewon", "dongdaemun",
    "shibuya", "shinjuku", "akihabara", "asakusa", "harajuku", "tokyo tower", "starfield",
    "din tai fung", "bubble tea", "boba", "xiao long bao"
  ];
  const SHILIN_RE = /shilin|스린 ?야시장/i;
  const RARE_PLACES = [
    "jeonju", "gyeongju", "ulleung", "dokdo", "andong", "hahoe", "sokcho", "gangneung", "tongyeong", "yeosu", "jeju", "muju", "suwon", "daegu",
    "shikoku", "kyushu", "okinawa", "hokkaido", "kagoshima", "kumamoto", "hakuba", "shirakawa", "matsushima", "awaji", "takamatsu", "tokashiki", "nara", "miyajima", "hiroshima", "fuji",
    "tainan", "kaohsiung", "taitung", "hualien", "yilan", "lukang", "penghu", "alishan", "taroko", "kenting", "ningxia", "raohe", "qingshui"
  ];
  const EN_STOP = ["the", "and", "is", "it", "to", "we", "of", "in", "that", "this", "you", "so", "was", "for", "on", "are", "with", "have", "but", "my"];

  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const norm = s => ` ${s.toLowerCase()} `;
  const has = (t, words) => words.some(w => t.includes(w));
  const count = (t, words) => words.filter(w => t.includes(w)).length;

  function prepare(text) {
    const raw = String(text == null ? "" : text);
    let maxSec = 0;
    raw.replace(/\((\d{1,2}):(\d{2})(?::(\d{2}))?\)|\b(\d{1,2}):([0-5]\d)(?::([0-5]\d))?\b/g, (m, a, b, c, d, e, f) => {
      const h = a !== undefined ? [a, b, c] : [d, e, f];
      const sec = h[2] !== undefined ? +h[0] * 3600 + +h[1] * 60 + +h[2] : +h[0] * 60 + +h[1];
      if (sec < 6 * 3600 && sec > maxSec) maxSec = sec;
      return m;
    });
    const musicTags = (raw.match(/\[(music|musica|musique|musika|applause|laughter|singing|sighs|snorts)[^\]]*\]/gi) || []).length;
    const clean = raw
      .replace(/\[[^\]]{0,40}\]/g, " ")
      .replace(/\((\d{1,2}):(\d{2})(?::(\d{2}))?\)/g, " ")
      .replace(/\b\d{1,2}:[0-5]\d(?::[0-5]\d)?\b/g, " ")
      .replace(/https?:\/\/\S+/g, " ")
      .replace(/\s+/g, " ").trim();
    const sentences = clean.split(/(?<=[.!?。！？])\s+|\n+/).map(s => s.trim()).filter(s => s.length > 2);
    const words = clean ? clean.split(/\s+/).length : 0;
    return {clean, sentences, words, musicTags, maxSec};
  }

  function languageHint(clean, words) {
    if (words < 30) return "unknown";
    if (/[가-힣]/.test(clean) && (clean.match(/[가-힣]/g) || []).length > clean.length * 0.2) return "ko";
    const tokens = clean.toLowerCase().split(/\s+/);
    const hit = tokens.filter(w => EN_STOP.includes(w.replace(/[^a-z]/g, ""))).length;
    return hit / tokens.length > 0.18 ? "en" : "other";
  }

  // 포인트 찾기: 먹방도 한입에 생각이 뒤집히는 반전(TWIST)·비교(COMPARE_NUM)·위기(CRISIS_HELP)가 붙으면 1.0점 인정, 단순 '맛있다' 반복만 0.5점 상한
  function findPoints(sentences, cats) {
    const found = [];
    sentences.forEach((s, i) => {
      const t = norm(s);
      cats.forEach(c => {
        if (!has(t, c.words)) return;
        const near = [sentences[i - 1], s, sentences[i + 1]].filter(Boolean).map(norm).join(" ");
        const strong = has(t, STRONG) || has(near, STRONG);
        const mid = has(t, MEDIUM);
        const hasTwistOrEvent = TWIST.some(re => re.test(near)) || CRISIS_HELP.some(re => re.test(near)) || COMPARE_NUM.some(re => re.test(near));
        let value = strong ? 1 : mid ? 0.5 : 0;
        if (FOOD_ONLY_CAT_IDS.has(c.id) && !hasTwistOrEvent && value > 0.5) value = 0.5;
        if (value) found.push({cat: c, idx: i, value, text: s});
      });
    });
    const merged = [];
    cats.forEach(c => {
      let last = null;
      found.filter(f => f.cat === c).forEach(f => {
        if (last && f.idx - last.idx <= 4) { if (f.value > last.value) { last.value = f.value; last.text = f.text; } last.idx = f.idx; }
        else { last = {cat: c, idx: f.idx, value: f.value, text: f.text}; merged.push(last); }
      });
    });
    return merged;
  }

  // 간이 채점: 반환값의 모든 항목은 키워드 규칙으로 센 값이라 사람이 읽고 매긴 점수와 다를 수 있다 (참고용)
  function estimate(text, opts) {
    const o = Object.assign({ver: "kr", minutes: null}, opts || {});
    const cats = CATS[o.ver === "jp" ? "jp" : o.ver === "tw" ? "tw" : "kr"];
    const p = prepare(text);
    const flags = [];
    const lang = languageHint(p.clean, p.words);
    if (p.words < 250) flags.push("스크립트가 짧아요(250단어 미만). 점수가 불안정해요.");
    if (p.musicTags / Math.max(1, p.sentences.length) > 0.3 || p.words < 120 && p.musicTags > 5) flags.push("음악·효과음 표시가 많고 대사가 적어요. 점수를 내기 어려운 영상일 수 있어요.");
    if (lang === "other") flags.push("영어·한국어가 아닌 스크립트로 보여요. 이 채점기는 영어·한국어 위주라 정확도가 많이 낮아요.");
    if (lang === "ko") flags.push("한국어 스크립트는 감탄어·갈래 어휘가 적어서 정확도가 낮아요.");

    const lower = norm(p.clean);
    if (SPONSOR_RE.test(p.clean)) flags.push("광고·협찬 문구가 있어요. 해당 구간은 편집에서 빼거나 표기를 확인하세요.");
    const sens = p.clean.match(SENSITIVE_RE);
    if (sens) flags.push("민감 주제 단어가 있어요(" + [...new Set(sens.map(x => x.toLowerCase()))].join(", ") + "). 인용·썸네일에 쓰기 전에 맥락을 확인하세요.");
    const prof = (p.clean.match(PROFANITY_RE) || []).length;
    if (prof >= 5) flags.push("욕설이 " + prof + "번 이상 있어요. 그대로 쓰기 어려워요.");

    const found = findPoints(p.sentences, cats);
    const points = found.reduce((a, f) => a + f.value, 0);
    const perCat = cats.map(c => ({id: c.id, name: c.name, points: found.filter(f => f.cat === c).reduce((a, f) => a + f.value, 0)})).filter(c => c.points > 0).sort((a, b) => b.points - a.points);

    const minutes = o.minutes > 0 ? o.minutes : p.maxSec > 120 ? p.maxSec / 60 : Math.max(1, p.words / 140);
    const per10 = points / minutes * 10;

    const n = Math.max(1, p.sentences.length);
    const strongN = p.sentences.filter(s => has(norm(s), STRONG)).length;
    const midN = p.sentences.filter(s => has(norm(s), MEDIUM)).length;
    const r = (2 * strongN + midN) / n * 100;
    const twistN = p.sentences.filter(s => TWIST.some(re => re.test(s.toLowerCase()))).length;
    const crisisN = p.sentences.filter(s => CRISIS_HELP.some(re => re.test(s))).length;
    const compareN = p.sentences.filter(s => COMPARE_NUM.some(re => re.test(s))).length;
    const negN = p.sentences.filter(s => has(norm(s), NEG)).length;
    const negRate = negN / n * 100;
    const catN = perCat.length;
    const shilinPenalty = SHILIN_RE.test(p.clean) && crisisN === 0 && twistN === 0 ? 1 : 0;
    const cliche = count(lower, CLICHE) + shilinPenalty, rare = count(lower, RARE_PLACES);
    const shortStrong = p.sentences.filter(s => has(norm(s), STRONG) && s.split(/\s+/).length <= 10).length;

    // 위기 가점 안전 조건 경고 (응급실·파출소·아기 장면: 얼굴·신상·의료정보 보호 확인)
    const privacyCrisis = crisisN > 0 && PRIVACY_CRISIS_RE.test(p.clean);
    if (privacyCrisis) flags.push("응급실·파출소·아기 장면이 있어요. 아이 얼굴·타인 신상·의료정보를 가려도 이야기가 성립할 때만 위기 가점을 인정하세요.");

    // 단순 먹방 상한 판별: 사건·비교·반전 없이 음식/카페 비중 >= 85%일 때만 희소성 최대 6점 상한 (고정 감점 폐지)
    const foodPts = perCat.filter(c => FOOD_ONLY_CAT_IDS.has(c.id)).reduce((a, c) => a + c.points, 0);
    const foodOnly = points > 0 && (foodPts / points >= 0.85) && twistN === 0 && crisisN === 0 && compareN === 0;
    if (foodOnly) flags.push("사건·비교·반전 없이 먹기만 하는 비중이 높아 희소성 최대 6점으로 제한했어요. 한입 반전이나 가격·인정미 장면이 있는지 확인하세요.");

    // 반전·낙차·위기해소(25점) = 생각 뒤집힘·비교 충격(최대 18점) + 위기→도움 보너스(최대 7점)
    const twistCore = clamp(twistN * 4 + compareN * 4, 0, 18);
    const crisisBonus = clamp(crisisN * 4, 0, 7);
    const rawRarity = clamp(Math.round(4 + catN * 1 + Math.min(rare, 3) * 2 - Math.min(cliche, 4) * 1.2), 0, 15);

    const parts = {
      density: points < 3 ? clamp(Math.round(3 + points * 2), 0, 9) : clamp(Math.round(4 + 2.6 * per10), 0, 20),
      reaction: Math.round(15 * Math.min(1, r / 40)),
      twist: twistCore + crisisBonus,
      rarity: foodOnly ? Math.min(rawRarity, 6) : rawRarity,
      thumb: clamp(Math.round(2 + shortStrong * 1.5 + Math.min(twistN + compareN, 3) * 1.5 + Math.min(crisisN, 2) * 1.5), 0, 15),
      favor: clamp(Math.round(10 - negRate * 0.8 - (SPONSOR_RE.test(p.clean) ? 1 : 0)), 1, 10)
    };
    const total = Object.values(parts).reduce((a, b) => a + b, 0);
    const seen = new Set();
    const quotes = found.filter(f => f.value >= 0.5 && !seen.has(f.text) && seen.add(f.text))
      .sort((a, b) => (b.value - a.value) || (b.text.length - a.text.length))
      .slice(0, 6)
      .map(f => ({cat: f.cat.name, text: f.text.length > 160 ? f.text.slice(0, 157) + "…" : f.text}));
    return {
      total, grade: gradeOf(total), points: Math.round(points * 2) / 2, parts, perCat, quotes, flags,
      minutes: Math.round(minutes * 10) / 10, per10: Math.round(per10 * 10) / 10, words: p.words, sentences: p.sentences.length, lang,
      detail: {strongN, midN, twistN, crisisN, compareN, twistCore, crisisBonus, foodOnly, privacyCrisis, negN, cliche, rare}
    };
  }

  return {RUBRIC, GRADES, CATS, POINT_RULE, gradeOf, estimate, _prepare: prepare};
});
