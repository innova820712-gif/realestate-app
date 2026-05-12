# realestate-app

侍テラコヤ第8章で学ぶ「不動産管理アプリ」。
React + Vite + Supabase で作る、認証 + 物件 CRUD 付きの SPA です。

## 技術スタック
- React + Vite (フロントエンド)
- Supabase (認証 + データベース + RLS)
- Vercel (本番デプロイ)

## 機能
- メール + パスワードによる会員登録 / ログイン / ログアウト
- 物件情報の CRUD (登録・閲覧・編集・削除)
  - 物件名 / 家賃 / エリア / 間取り / 築年 / 最寄駅 / 徒歩分数
  - 専有面積 / 種別 (apartment / mansion / house)
  - 空室フラグ / 駐車場の有無 / 写真 URL / メモ
- RLS により「自分が登録した物件だけ」が一覧・編集できる

## セットアップ

### 1. 依存パッケージのインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.example` を `.env` にコピーして、Supabase のキーを設定してください。

```bash
cp .env.example .env
```

`.env` の中身:

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxx
```

> Vite では環境変数の頭に `VITE_` を付ける必要があります。

### 3. Supabase のテーブル + RLS を作成

このリポジトリの **`supabase/schema.sql`** を Supabase の SQL Editor で実行すると、
`properties` テーブルと RLS ポリシーが一発で作成されます。

手順:

1. Supabase ダッシュボード ( https://app.supabase.com ) で対象プロジェクトを開く
2. 左サイドバーの **SQL Editor** をクリック
3. 右上の **「+ New query」** で新しいクエリを作成
4. このリポジトリの `supabase/schema.sql` の中身を **すべてコピー**してエディタに貼り付け
5. 右下の **「Run」** ボタンを押す
6. 「Success. No rows returned」と表示されれば完了

> 何度実行しても安全になっています (`create table if not exists` / `drop policy if exists` を使用)。

確認のために、左サイドバーの **Table Editor** → `properties` テーブルを開き、
RLS が「Enabled」になっていることをチェックしてください。

### 4. 開発サーバーの起動

```bash
npm run dev
```

http://localhost:5173 にアクセスしてください。

## コマンド一覧

| コマンド             | 用途                          |
| -------------------- | ----------------------------- |
| `npm install`        | 依存パッケージのインストール  |
| `npm run dev`        | 開発サーバー起動 (`:5173`)    |
| `npm run build`      | 本番ビルド (`dist/` を生成)   |
| `npm run preview`    | 本番ビルドのローカル確認      |

## ディレクトリ構成 (抜粋)

```
.
├── supabase/
│   └── schema.sql              ← Supabase の SQL Editor で実行
├── src/
│   ├── App.jsx                 ← 認証状態で AuthForm / Dashboard を切替
│   ├── lib/
│   │   └── supabase.js         ← Supabase クライアント
│   └── components/
│       ├── AuthForm.jsx        ← ログイン / 会員登録
│       ├── Dashboard.jsx       ← 物件管理 UI のコンテナ
│       ├── PropertyForm.jsx    ← 物件の登録 / 編集フォーム
│       └── PropertyList.jsx    ← 物件カードの一覧表示
└── README.md
```

## 注意点
- `.env` は絶対に GitHub に push しないでください (`.gitignore` で除外済み)。
- Supabase のキーは Publishable key を使ってください。
- `supabase/schema.sql` を実行する前に物件を登録しようとすると、テーブルが無いためエラーになります。
