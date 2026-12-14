# 소식통

회사별 최신 기사를 모아 보는 팀 내부용 화면입니다. 첫 화면은 LG전자입니다.

'소식통'은 임시로 붙인 이름입니다. 바꾸려면 `src/lib/news/companies.ts`의 `PRODUCT_NAME`을 고칩니다.

## 하는 일

- 구글 뉴스에서 회사마다 기사를 따로 받아옵니다.
- 같은 소식을 여러 언론사가 쓴 기사는 한 줄로 묶습니다.
- 최근 24시간 치는 '새로 올라온 기사'에 둡니다.
- 그보다 앞선 7일치는 '지난 기사'에 날짜별로 둡니다.
- 지난번 방문 때 없던 소식에는 형광펜 표시가 붙습니다.

## 내 컴퓨터에서 실행

```bash
cp .env.example .env.local   # SITE_PASSWORD 값을 넣습니다
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다.

## 회사 추가

`src/lib/news/companies.ts`의 `COMPANIES`에 한 줄을 넣습니다.

```ts
{ id: "lg-energy", name: "LG에너지솔루션", query: "LG에너지솔루션 OR LG엔솔", aliases: ["LG에너지솔루션", "LG엔솔"], isMain: false },
```

`query`는 구글 뉴스 검색어입니다. `aliases`는 제목을 비교할 때 빼는 회사 표기입니다.

## Vercel 배포

1. GitHub 레포의 main 브랜치를 Vercel 프로젝트에 연결합니다.
2. Project Settings의 Environment Variables에 `SITE_PASSWORD`를 넣습니다. 12자 이상이어야 합니다.
3. 배포한 주소에서 갱신 버튼을 눌러 기사가 들어오는지 확인합니다.

`SITE_PASSWORD`가 없거나 12자보다 짧으면 아무도 들어올 수 없습니다.

`SESSION_SECRET`은 넣지 않아도 동작합니다. 넣어 두면 로그인 쿠키가 새더라도 비밀번호를 짐작할 수 없습니다. 값은 `openssl rand -hex 32`로 만듭니다.

로그인 시도는 10분에 8번으로 제한합니다. 이 제한은 서버 인스턴스마다 따로 셉니다. 더 단단히 막으려면 Vercel Firewall에서 `/login` 요청 수 제한 규칙을 겁니다.

## 알아 둘 것

- 구글 뉴스는 검색 한 번에 기사 100건 안팎만 줍니다. 회사마다 하루치와 7일치를 한 번씩 요청합니다.
- 구글 뉴스가 요청을 막으면 화면에 그 사실이 나옵니다. 잠시 뒤 갱신을 누르면 됩니다.
- 갱신은 회사마다 1분에 한 번만 새로 받습니다. 이 제한은 서버 인스턴스마다 따로 셉니다.
- 화면을 열 때는 서버가 받아 둔 목록을 먼저 보여 줍니다. 그 목록이 5분보다 오래됐으면 열자마자 한 번 새로 받습니다.
- 링크는 구글 뉴스 주소입니다. 누르면 언론사 원문으로 넘어갑니다.
- '새 소식' 표시는 브라우저마다 따로 기억합니다.
- 기사 본문은 받아오지 않습니다.

## 명령

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 배포용 빌드 |
| `npm test` | 테스트 실행 |
| `npm run test:coverage` | 테스트와 커버리지 |
| `npm run lint` | 린트 |
| `npm run typecheck` | 타입 검사 |

## 폴더

| 위치 | 내용 |
| --- | --- |
| `src/lib/news` | 기사 받아오기, 묶기, 최신·지난 구분, 시각 표시 |
| `src/lib/auth` | 비밀번호 잠금 |
| `src/components/board` | 기사 목록 화면 |
| `src/app` | 주소별 화면과 갱신 API |
| `src/proxy.ts` | 비밀번호를 넣지 않은 요청을 잠금 화면으로 보냄 |
