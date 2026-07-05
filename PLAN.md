# json-json 개발 계획

"Beautiful JSON" 스타일의 JSON 포맷터/뷰어 웹 서비스. 브라우저에서 JSON을 붙여넣으면 즉시 포맷팅·검증·시각화해주는 도구.

## 1. 컨셉 & 목표

- **한 줄 정의**: 빠르고 예쁜 온라인 JSON 포맷터 (jsonformatter.org, JSON Crack 벤치마킹)
- **핵심 가치**
  - 모든 처리는 **클라이언트 사이드**에서 수행 → 데이터가 서버로 전송되지 않음 (개인정보/보안 어필 포인트)
  - 회원가입 없이 즉시 사용
  - 대용량 JSON도 버벅임 없이 처리
- **타겟**: 개발자, QA, API 디버깅하는 모든 사람

## 2. 기술 스택

| 영역 | 선택 | 이유 |
|------|------|------|
| 프레임워크 | Next.js 15 (App Router) + TypeScript | SEO(도구 사이트는 검색 유입이 생명), 정적 생성 |
| 스타일링 | Tailwind CSS v4 | 빠른 UI 개발, 다크모드 대응 용이 |
| 에디터 | CodeMirror 6 (`@uiw/react-codemirror`) | 경량, JSON 문법 하이라이트, 에러 라인 표시, Monaco보다 번들이 훨씬 작음 |
| 상태 관리 | Zustand | 에디터 내용/옵션 공유 정도의 가벼운 용도 |
| 테마 | next-themes | 다크/라이트 모드 |
| JSON 파싱 | 네이티브 `JSON.parse` + `jsonc-parser`(에러 위치 추출) | 정확한 에러 리포팅 |
| 대용량 처리 | Web Worker | 수 MB JSON 포맷팅 시 메인 스레드 블로킹 방지 |
| 배포 | Vercel | Next.js 최적 궁합, 무료 티어 |
| 테스트 | Vitest + Testing Library | 포맷팅/변환 로직 단위 테스트 |

## 3. 기능 명세

### Phase 1 — MVP (핵심 포맷터) ✅ 완료
- [x] 좌/우 분할 레이아웃: 입력 에디터 ↔ 출력 에디터
- [x] **Beautify**: 들여쓰기 옵션 (2칸 / 4칸 / 탭)
- [x] **Minify** (압축)
- [x] **Validate**: 문법 에러 시 라인/컬럼 + 에러 메시지 (상태바 표시)
- [x] 복사, 파일 다운로드(.json), 파일 업로드(드래그 앤 드롭 포함)
- [x] 자동 포맷팅 (붙여넣기 즉시 처리 토글, 300ms 디바운스)
- [x] 다크/라이트 모드 (next-themes)
- [x] 반응형 (모바일: 상하 분할)
- [x] 입력 내용 localStorage 자동 저장 (새로고침해도 유지)
- [x] JSON 키 정렬 (Sort keys) — Phase 2에서 앞당겨 구현
- [x] 단위 테스트 (Vitest, 10 케이스 통과)

> 남은 개선: 에러 라인 에디터 내 하이라이트(현재는 상태바에만 표시), Web Worker 대용량 처리

### Phase 2 — 뷰어 & 변환
- [ ] **트리 뷰**: 접기/펼치기, 노드별 타입 표시, 경로 복사 (`$.data[0].name`)
- [ ] **변환**: JSON → YAML / XML / CSV / TypeScript interface
- [ ] Escape / Unescape (문자열로 감싸진 JSON 처리)
- [ ] JSON 정렬 (키 알파벳순 sort)
- [ ] URL에서 JSON 불러오기 (fetch)

### Phase 3 — 차별화 기능
- [ ] **JSON Diff**: 두 JSON 비교, 변경점 하이라이트
- [ ] **JSONPath / 검색**: 키·값 검색, JSONPath 쿼리 실행
- [ ] 공유 링크 (JSON을 압축해 URL 해시에 인코딩 — 서버 저장 없음)
- [ ] JSON Schema 검증
- [ ] PWA (오프라인 지원)
- [ ] i18n (한국어/영어)

## 4. 페이지 구조 & SEO

도구별로 URL을 분리해 검색 유입 극대화 (jsonformatter.org 전략):

```
/                → 메인 포맷터 (beautify/minify/validate)
/viewer          → 트리 뷰어
/converter/yaml  → JSON to YAML
/converter/csv   → JSON to CSV
/converter/ts    → JSON to TypeScript
/diff            → JSON 비교
```

- 각 페이지마다 고유 title/description/OG 태그, 하단에 도구 설명 텍스트(SEO 콘텐츠)
- sitemap.xml, robots.txt 자동 생성 (`next-sitemap` 또는 App Router metadata)

## 5. 프로젝트 구조

```
src/
├── app/
│   ├── layout.tsx            # 공통 레이아웃, 테마 프로바이더
│   ├── page.tsx              # 메인 포맷터
│   ├── viewer/page.tsx
│   ├── converter/[format]/page.tsx
│   └── diff/page.tsx
├── components/
│   ├── editor/               # CodeMirror 래퍼, 툴바
│   ├── tree-view/
│   └── ui/                   # 버튼, 토글 등 공통 컴포넌트
├── lib/
│   ├── json/                 # 포맷/검증/변환 순수 함수 (테스트 대상)
│   └── workers/              # Web Worker 스크립트
├── hooks/
└── stores/                   # Zustand 스토어
```

핵심 원칙: **포맷팅/변환 로직은 React와 분리된 순수 함수**로 `lib/json/`에 두고 단위 테스트. UI는 이를 호출만 한다.

## 6. 마일스톤

| 단계 | 내용 | 예상 |
|------|------|------|
| M0 | 프로젝트 셋업 (Next.js + Tailwind + CodeMirror + 다크모드 뼈대) | 0.5일 |
| M1 | Phase 1 MVP 완성 + 배포 (Vercel) | 2~3일 |
| M2 | 트리 뷰 + 변환기 (Phase 2) | 2~3일 |
| M3 | SEO 정비 (페이지 분리, 메타데이터, sitemap) | 1일 |
| M4 | Diff / 검색 / 공유 링크 (Phase 3) | 2~3일 |

## 7. 품질 기준

- 5MB JSON 붙여넣어도 UI 프리징 없음 (Worker 처리)
- Lighthouse 성능/접근성/SEO 90점 이상
- 잘못된 JSON 입력 시 정확한 에러 위치 안내
- 키보드 단축키: `Cmd+Enter` 포맷, `Cmd+Shift+M` 압축
