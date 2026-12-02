# 쇼츠 채널 발굴 (2026-12-02)

기준 브랜치 `codex/shorts-discovery-20261117`(85aaa57). 코드 변경 없음, 시드 1개만 추가. 키·비밀 미출력, 유료 API 미사용, 429 없음.

## API 상태
- 이 셸에는 `YOUTUBE_API_KEY`/`GOOGLE_API_KEY` 환경변수가 없었다. 키를 찾지 않았고, 검색(`--discover`)과 신규 수집은 하지 않았다. 캐시만 사용했다.
- `shorts-task-private/discovery_retry.json`은 11-30/12-01 Claude 인증 만료 기록(`blocked_claude_auth`)이다. 인증은 복구됐지만 이 파일은 수정하지 않았다.

## 확인
- 11-17에 등록한 TW6은 store에 실제 공개 데이터(checked 2026-12-02)로 반영돼 있다.
  - @andy_in_taiwan: 쇼츠 20/20
  - @milaintaiwan: 20/20
  - @krtw: 13/20, 터진 쇼츠 1
  - @koreanfriendhoony: 10/20
  - @yomanajxlil: 20/20, 터진 쇼츠 7
  - @rifat: 3/20
- 제외 유지: `channel_exclusions.json`의 Danny & Diggy(`UC_fXEzS3aZ4Xy1aL--tWO0A`)는 store와 시드 모두에 없다.

## 신규 검토 (캐시 `private/tw_candidates_more.json` 38개 중 미등록 대상, 최대 10개 한도)
- 시드 추가 1개 (TW, kind=unverified): @langgedaddy 韓國女婿 小朗哥爸爸(한국인 사위 샤오랑거 아빠, 구독자 11.2만). 대만 거주 한국인이 대만 문화를 말하는 제목 2개(`住在台灣的韓國人羨慕的台灣文化`, `韓國人羨慕的台灣早餐店!?`)만 근거다. 시청은 확인하지 않았으니 출연자 국적·원본 여부는 단정하지 않는다. 재사용 금지.
- 보류 유지: @celinezlll, @unfollowadrian, @leosapplemint3791(현지 연출 의심·쇼츠 비율 낮음). @jaychentaiwan, @peggyfoshow(거리인터뷰형으로 개별 확인 필요).
- 제외 유지: 중국/정치 소재, 현지인 연출, AI 내레이션 의심(@斯琴途説, @清茶評局 등), 제목 근거 2개 미만인 채널.
- KR/JP: 11-17 검토 이후 새 캐시 근거가 없고 API도 없어 추가하지 않았다. 11-17 기록의 미등록 사유가 그대로 유효하다.

## 검증
- `python -m unittest tests.test_hot_shorts`: 50개 통과.
- `hot_shorts_watch.py --export-only`: 채널 90개, 터진 쇼츠 9749개. store와 web 산출물에는 변경이 없었다.
- 변경 파일은 `hot_shorts_seeds.json`(+11줄, 기존 CRLF 서식 유지)과 이 문서뿐이다. 원본 `../gukppong-telegram` 미수정, 커밋/push 없음.

## 다음
- 다음 Actions 수집(키가 있는 환경)이 @langgedaddy 영상을 읽고 Shorts·조회 1만 기준을 확인한다.
