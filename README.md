# MOKAMI

핸드메이드 양모펠트 브랜드 MOKAMI의 홈페이지입니다. 방향은 의뢰인 요청대로 **단아하게, 포근하게, 심플하게**입니다.

| 페이지 | 내용 |
|---|---|
| `index.html` | 컬렉션 (키링, 인형, 주문 방법) |
| `gallery.html` | 프리미엄 (초상화, 호랑이) |
| `season.html` | 시즌 (할로윈, 크리스마스). 주소 끝에 `#halloween`, `#christmas`를 붙이면 바로 열립니다 |

## 고치는 방법

HTML은 그대로 고치면 됩니다. 디자인은 `scss/`를 고친 뒤 CSS로 바꿉니다. `css/site.css`는 자동으로 만들어지니 직접 고치지 마세요.

```bash
npm install     # 처음 한 번
npm run css     # scss를 css로 변환
npm run watch   # 저장할 때마다 자동 변환
```

- `scss/_tokens.scss` 색, 글꼴, 좌우 끝선(`--edge`), 구역 간격(`--gap`). 시즌 색도 여기서 바꿉니다
- `scss/_base.scss` 공통, `_home.scss` 컬렉션, `_premium.scss` 프리미엄, `_season.scss` 시즌
- `js/site.js` 마우스와 스크롤 움직임

## 단색 자리에 사진 넣기

```html
<!-- 전 --> <div class="tile" style="--c:#eaf0e2"></div>
<!-- 후 --> <div class="tile photo"><img src="images/파일이름.webp" width="1080" height="1080" alt="작품 설명" loading="lazy"></div>
```

배경을 지운 사진은 `photo`를 빼고 넣으면 칸 안에 여백이 생깁니다.

## 정식 오픈 전에 할 일

- [ ] 단색 자리 사진 (개구리 강아지, 고양이 2종, 크리스마스)
- [ ] 로고 원본(SVG)으로 교체
- [ ] 가격 확인 (2026.12.23 스마트스토어 기준), "문의" 상품 가격
- [ ] 작품 이름, 소개 문구, 주문 순서 확인
- [ ] 사업자 정보 추가
- [ ] 도메인 연결 후 `og:image`를 전체 주소로 변경
- [ ] `<meta name="robots" content="noindex">` 삭제 (지우기 전까지 검색에 나오지 않습니다)
