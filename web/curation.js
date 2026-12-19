// 소재 등급 수동 검수 결과 (근거: docs/collab/2026-10-15-grade-criteria.md, Claude + Codex 교차 검토)
// 제목·조회수 기준의 잠정 판단이며 영상 내용과 출처를 직접 검증한 것이 아니다.
//  promote : S 로 올리되, 적합성 관문과 공식 기관 채널 상한(최대 A)을 우회하지 않는다
//  demote  : 최대 A 까지만 (사건·성과가 확인되면 S 재심사). status 'pending' = 사건 확인 대기
//  exclude : 등급을 주지 않는다 (역방향·단순 팬 반응·한국과 무관 등)
window.CURATION = {
  promote: ["lN58VScauho", "WeK6MYYkjIo", "7mCYhMQaIl8", "Gg2jgCmsKj8", "A52vP_u0dqU", "0H2ipX9FKSo", "vZIXSQlzJKA", "MnW8hTrQRyY", "Qu0cjHiZY7s", "pzs1NJD5Hi4", "O_x51xnRSYc", "WxjX6SL1bDs", "rFj7klft5K4", "VpP8xoqhJvA", "UV9i9Oemc8g", "_FzOz0dqIzg", "Q2UIwPyx9_0", "FIdcCKkyvjw", "ZBfm-ReCLhw", "KdX7safobfo", "3wqX1d3v7o0", "k6JZNwak9d8", "u7uD53Y4fYQ", "CFou0Hx-KSY", "eY9QEhL2ZtI", "yP8ukTxP35M", "tVJ_INoFrCA", "KZxxi0_aIV0", "AyuSeInHVIY", "bYItNqGI8O4", "OH6tiko8Bbw", "6bKiSdbtE1Y", "ix9q4OpCTAo", "Gj6FmNs7GfI", "9B5DyVKvjcE", "zconZ7c5GJQ", "4eo5RDhNfdw", "HK1ebCZsn7c", "kBE3UhVhsNI", "QXdOX3_jFhk", "TY5gDIFYSqM", "fv_HtRFJT7E", "EMkXUIevqE8", "9ifnXh0keuM", "beX5BkWriE0", "a77xo2ktcjw", "pMvF2F_UEWI", "ZJuaat_Gn5g", "rkFsKlUL7Xc", "lH0Ch6jH94g", "8u-_AUHQJh8", "Qx0mlUsin90", "UlsdY57CEU0", "eZIgiiGY5bE", "kIVFZYyxgOE", "bbm-A5Z0_Fw", "p9zYf4wYnIo", "fQdfr_jkInU", "04ayuOqvHvE", "nM1knQFYKy0", "t7-0XVs1Ln8", "Mw2o7bp5RO4", "qQjhGKvnhDo", "lY831BJYsqs", "MBsCaySnqO4", "KigehJyzH1Q", "RQIQ9_N0VOQ", "iM19MFoejOo", "EPCZnH5MVPo", "7gIimcGyMoU", "xsiFqs0DrRE", "a8lQ-bHU8us", "nLWQZP7oMGg", "l1U8DMnGWMg", "ksnZ2O8MfYU", "cQWiX022mNk", "P1I2xkSzsYU", "TvH_IJo2SLU", "gEapM9TWQKY", "Loc9qHy6lPA", "z78n-wWrqMQ", "CKEpv1gR9Qs", "p7Vr_kC0Tyg", "lr-cAWKdWxk", "XGFE-81-SO4", "Ui459Dx5KHU", "W-6eU1ABQiQ", "-_HWUaXy-yM", "2asS9efh5hM", "NMiOEF_L5oc", "9dhyc2k5seU", "F0MCU8k7a5U", "7Z6s0PjYx6c", "w2z-fJ_K0R0", "UefABfihO10", "jirQOGV0L3c", "1ewpOcU3j_A", "hci_15aqChA", "rRd_sv4Cx0s", "mriqS9skBaE", "qJxPdfuAz5w", "gOq3FIYPmdQ", "opo3DABJvqE", "9sW2GGq1gsk", "oGjM2ZprRb0", "BoenN24EjkI", "hCnl8bn6UIo", "eXaWSVweanw", "M2FJCxccmcU", "9pNgMSw2H58", "gWClQlcNQ_o", "dnZbDZM-LIg", "iH7HiFOa_Q0", "qNzP80F_Iak", "veFpVemf7hc", "4qx6nPqMlz0", "u4-eQvV95c0", "NF4MeMk8jbw", "w_GpSMpjAsY", "mjeg19WjjSQ", "m0Ay548VzOQ", "3uVXqHtfRDk", "ZyLpOoqQnWQ", "q2r0ck1Akps", "6d36LR0iHUQ", "uhlkcYTWNE0", "KKxhSdIpJGo", "xVxkRfM_xT4", "jT8ZROKaHuQ", "joK45LErPg8", "4Z21CU7DenQ", "6UV7DGux3o4", "TOJODcwyHpE", "S_7VSv_cr28", "0U15e_SzRdU", "lvMK7qZzVxY", "U9a4nfIFZyo", "y-34-bAKgU8", "wGqfg6yVQt4", "y6ibnjPKxFQ", "pLC1Eq5kez4", "SGGW71uT0JQ", "T9rSOtSSQQY", "Y9UcsIImp58", "GLoA_jJfBOc", "p1WHu-Vhjxk", "-SKS4ljQtTU", "umkczGp6Xwg", "Cg8uhV2yb4E", "gWEEr3AnVWw", "7XXAjeiSKUY", "ulqfECUKOPA", "Secodq9frV0", "b4FWzdEFI0c", "hgbNzDGgUjU", "9vVLNAdH4oQ", "FtmeYUApTsM", "Su4dkSxDKvw", "kx1_-202MHw", "u240yK8_fVM", "OiNOaoPDyAM", "LnlyLLFZKp0", "HSk85b99PIE", "mYBNRbDhO_o", "uQw1SwPo0UA", "2JzxXr_MhIA", "_uSknT8fCdc", "mstiPlTUcG8", "VHVZtf8vdeE", "ZXJ9gRBel5Y", "TBJVst1vZNc", "87pUKHHo9fU", "X-g0LvnsGJI", "v3K0x_ZshXk", "GLHm2NUjfYA", "LZ-h3d17Q-s", "B2qqUtGlBFs", "ByWdmBz3qdo", "5rupp1T2iQE", "_DVRII8yG7Q", "2xuhibZb5-s", "ZCrzg4vVE-Q", "4HvZJndiBlQ", "Jj3J9oM9ko4", "RCjHMFkuYE8", "Ax3ErSsiYoo", "0F_bBmnM78k", "ZPZrjxuOddE", "6ySFvELmPHA", "mBsNFJggtek", "SPHnDTLS7VM", "TKFOzNTrWwk", "JTLfML1jEis", "FhWbhTn0aB4", "pKDo7UDMNdA", "VYhCRPOfLUg", "MIatEzare2M", "4hbNwQQSTQ0", "BZFr5pav6rM", "lWGagxngnbc", "D5L_wKT3OSQ", "6ohEkdsfsWk", "yfjemJmKcpE", "zsarw4kr4OA", "CCfwevNjDVg", "vBHMiUpcDyw", "hsxceJXi-Wg", "hhze8X8VMhw", "S8JYRxzumts", "Gnym15ElJH0", "vi1TJc72Egc", "r-WW6M-V-yk", "_JANHUNwdVE", "_ljZeGZftWg", "LRCMcsg-gnY", "EC2rOFE5TCs", "uYNfleLjobs", "XDo9IGDVgsw", "RbMPgPmeSls", "lozUuoVeSfg", "tP2DL4F7Sak", "hHcXiceYBvA", "ukZXZhr9otg", "eV4HvBfbbUk", "Hpwfms-l_2o", "2UPkezZ4lcI", "w_CDZ28NW3o", "CMtuiRbZink", "MP3hAZ-w8LQ", "XgorkrtcsR4", "zoSe-7XL3Rs", "xPIEcYdivFI", "aPa7a6RZ6Jc", "ea6y6Vm3nwc", "Tvtkox3MgWg", "kHwCYdXXlto", "vdwvAdnSSfg", "549amskpMdc", "WOd3U5zu_us", "YJojQMS_uZo", "spuxnzzz0g0", "laKfU-fZ3fo", "UYXeWOt20Ss", "wvGkmY-HbHs", "Tw1aYo2Kdu0", "8RDBQFPlOw0", "rMyTjgToARs", "MZ2rSsYl-u8", "FnbuiHjzeLI", "9z_HmkRpkLc", "wyou78mthnI", "7UIa1YoAjxk", "hnTqgygwGvQ", "CyEoXiiZZgc", "eF71R8KzRCY", "yh67rIb03Gk", "USOt_8mPpgQ", "otPc0k0LwHs", "VX9Pd7pW3us", "FbHya-jsNg0", "Zooyj-rm8Gk", "Y1SE3jJQCeQ", "gGlxnA2AJHw", "PRI8-C6hA4A", "vpG9umLuqkg", "6ciMLC8-z8E", "kn5vyA9qONc", "qMiXgDVdU2w", "MPfHfPQmVlU", "gQW-yS74b8s", "h667SqrdEdE", "y_maOz6qpbY", "3n36zPJ9hpo", "4qsqNZ2mQT0", "4nb5XnKESTk", "Mu3RQYP7Heo", "Owdxt2Q29M0", "sflBrhqFL9Q", "Dh-MzWE8HCk", "YpQtjxz40kM", "WJqHTdcFsO4", "OF_WXCZ0fWQ", "inSTaJe0EKU", "jvBNisUPrpQ"],
  demote: {
    "x4k-f4J0rPY": "pending", "dw73VBUuKsY": "pending", "IbkYgEA5hGk": "pending",   // 국뽕 후킹은 강하지만 구체적 사건·성과 확인 필요
    "TuA67Mwqh94": "", "-2PBULqHSRs": "", "Ho8m7E3v96o": "", "pg3JEEOMsoc": "", "gcX4mY9f-10": "", "fhMW-iiWmOU": "", "CFou0Hx-KSY": "",
    "qXS5BbrjU5E": "", "B8LmPenTa3c": "", "fLQpKQaI0Sc": "", "JdxGtmECVZg": "", "Ir3Y0UBB3UI": "", "0KocmLSvd8Q": "", "62Ngc7djedI": "", "7vOkn4m-XCs": ""
  },
  exclude: ["kA2uKQqptIY", "FHoDHTKFzdc", "7bfyyYcPl9A", "OVQ4lkWHBzs", "ASCpSQDhFvg", "nz-afcB9EsI", "6qKxKpHzHAQ", "ZPC66cpiv-s"],
  // 영상 유형(외국인 원본 / 현지 편집·소개 / 기관·방송 / 미확인)의 공통 수동 분류. 근거: docs/collab/2026-10-15-uploader-kind.md
  //  - 채널 ID 기준(이름은 바뀔 수 있고 부분 일치는 오분류가 많아 쓰지 않는다). 영상 단위 예외는 videos 에 적는다.
  //  - note 는 확인한 근거(채널 공식 소개), reviewed 는 확인일. 개인 보정(브라우저 저장)이 이 값보다 우선한다.
  //  - kind: "foreign"=외국인 원본, "local"=현지 편집·소개(한국인·일본인 등 현지 운영 채널이 편집·번역한 소개 영상), "inst"=기관·방송, "unk"=미확인
  kind: {
    channels: {
      "UCzznO4xSV8BKnUBPyswtCUw": {kind: "inst", note: "Arirang News — 방송사 뉴스 채널(공식 소개)", reviewed: "2026-10-15"},
      "UCR-L8oZkHzgDh1ahJhH2WDQ": {kind: "inst", note: "KOREA NOW — 연합뉴스의 공식 영어 채널(공식 소개)", reviewed: "2026-10-15"},
      "UC6oRqb8L9Cv8yOu8hm4E__g": {kind: "inst", note: "Koreanet — Korea.net 공식 채널(공식 소개)", reviewed: "2026-10-15"},
      "UCtlz8pU3IiHf77V8s740-pQ": {kind: "inst", note: "VisitSeoul TV — 서울 공식 관광 채널(공식 소개)", reviewed: "2026-10-15"},
      "UCev47mZSefA6nM--tDxcxVA": {kind: "inst", note: "대한민국정부 — 정부 공식 채널(공식 소개)", reviewed: "2026-10-15"},
      "UC-VbFgagk6GJGDJgRQIMpZw": {kind: "inst", note: "MBC every1 — 방송 채널 공식 계정(공식 소개)", reviewed: "2026-10-15"},
      "UCcQTRi69dsVYHN3exePtZ1A": {kind: "inst", note: "KBS News — 방송사 뉴스 채널(공식 소개)", reviewed: "2026-10-15"},
      "UCsU-I-vHLiaMfV_ceaYz5rQ": {kind: "inst", note: "JTBC News — 방송사 뉴스 채널(공식 소개)", reviewed: "2026-10-15"},
      "UChlgI3UHCOnwUGzWzbJ3H5w": {kind: "inst", note: "YTN — 방송사 공식 채널(공식 소개)", reviewed: "2026-10-15"},
      "UCkinYTS9IHqOEwR1Sze2JTw": {kind: "inst", note: "SBS 뉴스 — 방송사 뉴스 채널(공식 소개)", reviewed: "2026-10-15"},
      "UC_Lnb8ZHqqgLbp-7hltuT9w": {kind: "inst", note: "CNA Insider — 싱가포르 방송사 CNA 산하 매체(채널 소개)", reviewed: "2026-10-15"},
      "UCJl_l4tC08dfI3oTGG9C5aA": {kind: "foreign", note: "김치귀신 마이 Kimchi Ghost Mai — 소개에 '최초 외국인 미스 춘향 김치귀신 마이'라고 적혀 있어 외국인 운영(채널명이 한글이어도 외국인 원본)", reviewed: "2026-10-15"},
      "UCg-p3lQIqmhh7gHpyaOmOiQ": {kind: "foreign", note: "영국남자 Korean Englishman — 소개에 '저는 영국남자 조쉬이고 한국어와 영어로 영상을 만든다'고 적혀 있어 외국인 운영(한국어 제목이 많아도 외국인 원본으로 분류)", reviewed: "2026-10-15"}
    },
    videos: {}
  }
};
