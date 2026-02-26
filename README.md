# Device Syncro

Firebase を使ったリアルタイム同期 To-Do アプリです。Next.js 14 (App Router) / TypeScript / Tailwind CSS で構築しています。

## 技術スタック

- Next.js 14+
- TypeScript
- Tailwind CSS
- Firebase v10 modular SDK (`firebase/app`, `firebase/auth`, `firebase/firestore`)

## セットアップ

1. 依存関係をインストール

```bash
npm install
```

2. 環境変数ファイルを作成

```bash
cp .env.local.example .env.local
```

3. `.env.local` に Firebase Web アプリ設定を入力

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

4. 開発サーバー起動

```bash
npm run dev
```

## Firebase 側設定

1. Firebase Authentication で Google プロバイダを有効化
2. Cloud Firestore を作成
3. `firestore.rules` を適用
4. `firestore.indexes.json` のインデックスを作成
5. 本番時は Firebase Authentication の承認済みドメインにデプロイ先を追加

## 実装内容

- Google ログイン / ログアウト
- ユーザー単位の To-Do CRUD
- `onSnapshot` によるリアルタイム同期
- Firestore オフライン永続化
- 完了済みタスクの一括削除
- オフラインバッジ表示
- モバイルファーストのレスポンシブ UI
