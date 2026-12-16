---
title: 이 사이트를 만든 방법
slug: colophon
description: 기술 스택, 디렉터리 구조, 빌드 과정
order: 2
nav: false
---

**이 결과물 자체**에 대한 설명입니다.

## 기술 스택

| 계층 | 선택 |
| --- | --- |
| 프레임워크 | Next.js App Router (`output: 'export'`) |
| 스타일 | Tailwind CSS v4 + Yohaku 디자인 토큰 |
| 내용 | Markdown + YAML frontmatter |
| 렌더링 | 빌드 시점의 unified / remark / rehype |
| 코드 하이라이트 | Shiki (빌드 시점, 듀얼 테마) |
| 배포 | 임의의 정적 호스팅 (`out/` 디렉터리) |

## 빌드

```bash
git submodule update --init --recursive
pnpm install
pnpm build
```

출력 구조:

```text
out/
  index.html            # 기본 언어로 이동
  zh/ en/ ja/ ko/ zh-TW/
  feed.xml
  sitemap.xml
  robots.txt
  llms.txt
  _next/static/...      # 자체 호스팅 JS / CSS / 폰트
```

## 없는 것

- `middleware.ts` 없음
- `/api/*` 라우트 없음
- 서버 액션 없음
- 런타임 OG 이미지 생성 없음

이 기능들은 빌드 시점으로 옮기거나 삭제했습니다.
