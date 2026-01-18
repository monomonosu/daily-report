# 営業日報システム

営業担当者が日々の活動を報告・管理するためのシステム。

## プロジェクト概要

- 営業は今日回った顧客とその訪問内容を報告する（1日につき複数行追加可能）
- 課題・相談(Problem)、今日やること(Plan)を記載し、上長がコメントできる
- 顧客マスタ、営業マスタが存在する

## 使用技術
**言語** TypeScript
**フレームワーク** Next.js(AppRouter)
**UIコンポーネント** shadcn/ui + Tailwind CSS
**APIスキーマ定義** OpenAPI(Zodによる検証)
**DBスキーマ定義** Prisma.js
**テスト** Vitest
**デプロイ** Google Cloud Run

## ドキュメント

### ER図
@doc/design.md

## 画面設計
@doc/screens.md

## API仕様書
@doc/api.md

##　テスト仕様書
@doc/test.md
