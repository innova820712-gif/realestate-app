# realestate-app

## プロジェクトの概要
侍テラコヤ第8章で学ぶ「不動産管理アプリ」。
ログイン機能(Supabase認証)とデータベース(Supabase DB)を導入し、
Vercelで本番公開する。

## 技術スタック
- React + Vite(フロントエンド)
- Supabase(認証 + データベース)
- Vercel(本番デプロイ)

## 機能
- ユーザー認証(メール + パスワード)
- 物件情報のCRUD(登録・閲覧・編集・削除)
  - 物件名
  - 家賃
  - エリア
  - 間取り
- 自分のデータのみ閲覧可能(RLS)

## 重要な注意点
- .env ファイルは絶対にGitHubにpushしない
- Supabaseのキーは Publishable key を使う
- Vite では環境変数の頭に `VITE_` を付ける必要がある
