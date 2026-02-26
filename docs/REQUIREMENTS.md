# Device Syncro — 要件定義・設計ドキュメント

Firebase ベースのマルチデバイス同期 To-Do アプリ

---

## 1. アプリ概要

### 目的
複数のデバイス（PC・スマホ・タブレット）からログインし、タスクをリアルタイムに同期・共有できる To-Do アプリケーション。どのデバイスからでも同じタスクリストにアクセスでき、変更が即座に全デバイスに反映される。

### ターゲットユーザー
- 複数デバイスを日常的に使い分けている個人ユーザー
- PCで作業しながらスマホでタスク確認したい人
- シンプルで高速なタスク管理ツールを求める人

### コンセプト
「開いた瞬間、すべてのデバイスで同じ状態」— 余計な機能を持たず、同期の速さとシンプルさに特化する。

---

## 2. 機能要件

### 2.1 ユーザー認証

| 項目 | 仕様 |
|:-----|:-----|
| 認証方式 | Firebase Authentication |
| ログイン方法 | Google ログイン（OAuth 2.0） |
| セッション管理 | Firebase SDK のセッション永続化（`browserLocalPersistence`） |
| ログアウト | ヘッダーのユーザーアイコンからログアウト可能 |
| 未認証時 | ログイン画面にリダイレクト |

**フロー:**
1. ユーザーがアプリにアクセス
2. 未認証 → ログイン画面を表示
3. 「Google でログイン」ボタンをクリック
4. Google OAuth ポップアップで認証
5. 認証成功 → タスク一覧画面にリダイレクト
6. 認証失敗 → エラーメッセージを表示

### 2.2 タスクの CRUD

#### 追加（Create）
- 画面上部の入力フィールドにタスク名を入力
- Enter キーまたは追加ボタンで登録
- 空文字は登録不可（バリデーション）
- 登録時に自動でタイムスタンプを付与

#### 表示（Read）
- ログインユーザーのタスクのみを表示
- 未完了タスクを上部、完了タスクを下部に分離表示
- 作成日時の降順（新しいものが上）で表示
- リアルタイムリスナー（`onSnapshot`）で自動更新

#### 完了トグル（Update）
- タスク左のチェックボックスをクリックで完了/未完了を切り替え
- 完了タスクには取り消し線を表示
- トグル操作は即座に Firestore に反映

#### 削除（Delete）
- タスク右の削除ボタン（ゴミ箱アイコン）で削除
- 確認ダイアログは表示しない（即時削除でシンプルさを優先）
- 完了済みタスクの一括削除ボタンを設置

### 2.3 リアルタイム同期

- Firestore の `onSnapshot` リスナーを使用
- デバイス A でタスクを追加 → デバイス B に即座に反映
- ネットワーク復帰時に自動でサーバーと同期
- オプティミスティック UI 更新（操作直後にローカル状態を即反映し、サーバー応答を待たない）

### 2.4 ユーザーごとのデータ分離

- Firestore のコレクション構造でユーザー単位にデータを分離
- セキュリティルールで他ユーザーのデータへのアクセスを完全にブロック
- ログインユーザーの `uid` をドキュメントのフィールドとして保持し、クエリフィルタに使用

---

## 3. 非機能要件

### 3.1 レスポンシブデザイン

- モバイルファースト設計
- ブレークポイント: 768px（モバイル / デスクトップ）
- タッチ操作に対応したボタンサイズ（最小 44x44px）
- CSS は Tailwind CSS を使用し、ユーティリティクラスでレスポンシブ対応

### 3.2 オフライン対応

- Firestore のオフライン永続化を**有効化**する（`enablePersistence()` 相当の設定）
- オフライン時もタスクの閲覧・追加・編集が可能
- オンライン復帰時に自動同期
- オフライン状態を UI 上に表示（例: ヘッダーに「オフライン」バッジ）

### 3.3 セキュリティ

- Firestore セキュリティルールで認証必須を強制
- 自分のデータのみ読み書き可能
- Firebase API キーはクライアントサイドに露出するが、セキュリティルールで保護（これは Firebase の設計上正常）
- 環境変数で Firebase 設定値を管理

### 3.4 パフォーマンス

- 初回表示: 2秒以内（Lighthouse 目標スコア 90+）
- Firestore クエリにインデックスが必要な場合は事前作成
- バンドルサイズの最小化（Firebase の tree-shaking 対応 modular SDK を使用）

---

## 4. 技術スタック

| カテゴリ | 技術 | 理由 |
|:---------|:-----|:-----|
| フレームワーク | **Next.js 14+（App Router）** | React ベースで学習コストが低く、SSR/SSG 対応。Vercel との親和性が高くデプロイが容易 |
| 言語 | **TypeScript** | 型安全性によるバグ防止。Firestore のデータモデルを型定義できる |
| スタイリング | **Tailwind CSS** | ユーティリティファーストで高速にレスポンシブ UI を構築可能 |
| 認証 | **Firebase Authentication** | Google ログインが数行で実装可能。セッション管理も Firebase 側で処理 |
| データベース | **Cloud Firestore** | リアルタイム同期がネイティブ機能。オフライン対応も組み込み済み |
| ホスティング | **Vercel** | Next.js との統合が最も成熟。GitHub 連携で自動デプロイ |
| パッケージ管理 | **npm** | Node.js 標準。安定性重視 |

### Firebase SDK バージョン
- `firebase` v10 系（modular SDK）を使用
- `firebase/app`, `firebase/auth`, `firebase/firestore` のみインポート（tree-shaking のため）

---

## 5. データモデル

### Firestore コレクション構造

```
/todos/{todoId}
```

フラットなトップレベルコレクションを採用し、`userId` フィールドでフィルタリングする設計。

### `todos` ドキュメント構造

| フィールド | 型 | 説明 |
|:-----------|:---|:-----|
| `id` | `string` | ドキュメント ID（Firestore 自動生成） |
| `userId` | `string` | 作成したユーザーの Firebase UID |
| `title` | `string` | タスクのタイトル（1〜200文字） |
| `completed` | `boolean` | 完了状態（デフォルト: `false`） |
| `createdAt` | `Timestamp` | 作成日時（Firestore サーバータイムスタンプ） |
| `updatedAt` | `Timestamp` | 更新日時（Firestore サーバータイムスタンプ） |

### TypeScript 型定義

```typescript
import { Timestamp } from 'firebase/firestore';

export interface Todo {
  id: string;
  userId: string;
  title: string;
  completed: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type CreateTodoInput = Pick<Todo, 'title'>;
```

### Firestore インデックス

以下の複合インデックスを作成する：

| コレクション | フィールド1 | フィールド2 | 順序 |
|:-------------|:-----------|:-----------|:-----|
| `todos` | `userId` (Ascending) | `createdAt` (Descending) | — |

---

## 6. 画面設計

### 6.1 ログイン画面 (`/login`)

```
┌─────────────────────────────┐
│                             │
│        Device Syncro        │  ← アプリ名
│                             │
│   どこからでも、同じリスト     │  ← キャッチコピー
│                             │
│   ┌───────────────────┐     │
│   │  G  Google でログイン │     │  ← Google ログインボタン
│   └───────────────────┘     │
│                             │
└─────────────────────────────┘
```

**UI 要素:**
- アプリ名（h1）
- サブタイトル/キャッチコピー
- Google ログインボタン（Firebase Auth ポップアップを起動）
- エラーメッセージ表示エリア

### 6.2 タスク一覧画面 (`/`)

```
┌─────────────────────────────┐
│ Device Syncro    [user] [↪] │  ← ヘッダー（ユーザーアバター + ログアウト）
├─────────────────────────────┤
│ ┌─────────────────────┐ [+] │  ← タスク入力エリア
│ └─────────────────────┘     │
├─────────────────────────────┤
│ 未完了 (3)                   │  ← セクションヘッダー
│ ☐ 牛乳を買う           [🗑] │
│ ☐ レポートを書く        [🗑] │
│ ☐ メール返信           [🗑] │
├─────────────────────────────┤
│ 完了済み (2)     [一括削除]  │  ← セクションヘッダー + 一括削除
│ ☑ 部屋を掃除する        [🗑] │  ← 取り消し線
│ ☑ 資料を印刷            [🗑] │
└─────────────────────────────┘
```

**UI 要素:**
- ヘッダー: アプリ名、ユーザーアバター（Google アカウントの画像）、ログアウトボタン
- オフラインインジケーター: ネットワーク切断時に「オフライン」バッジ表示
- タスク入力: テキストフィールド + 追加ボタン
- 未完了タスクリスト: チェックボックス + タスク名 + 削除ボタン
- 完了済みタスクリスト: チェックボックス（チェック済み） + タスク名（取り消し線） + 削除ボタン
- 完了済み一括削除ボタン
- 空状態: タスクがない場合は「タスクがありません。上のフィールドから追加しましょう！」と表示

### 6.3 画面遷移

```
[ログイン画面] --認証成功--> [タスク一覧]
[タスク一覧]   --ログアウト--> [ログイン画面]
[任意の画面]   --未認証アクセス--> [ログイン画面にリダイレクト]
```

---

## 7. Firestore セキュリティルール

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // すべてのドキュメントへのデフォルトアクセスを拒否
    match /{document=**} {
      allow read, write: if false;
    }

    // todos コレクション
    match /todos/{todoId} {

      // 読み取り: 認証済みユーザーが自分のデータのみ
      allow read: if request.auth != null
                  && resource.data.userId == request.auth.uid;

      // 作成: 認証済みユーザーが自分の userId で作成
      allow create: if request.auth != null
                    && request.resource.data.userId == request.auth.uid
                    && request.resource.data.title is string
                    && request.resource.data.title.size() > 0
                    && request.resource.data.title.size() <= 200
                    && request.resource.data.completed is bool;

      // 更新: 認証済みユーザーが自分のデータのみ、userId の変更は不可
      allow update: if request.auth != null
                    && resource.data.userId == request.auth.uid
                    && request.resource.data.userId == request.auth.uid;

      // 削除: 認証済みユーザーが自分のデータのみ
      allow delete: if request.auth != null
                    && resource.data.userId == request.auth.uid;
    }
  }
}
```

### ルール設計のポイント
- デフォルト拒否パターン: 明示的に許可しない限り全てのアクセスを拒否
- userId の一致を全操作で検証
- 作成時にデータの型とバリデーションを実施
- 更新時に `userId` フィールドの変更を防止

---

## 8. ディレクトリ構成

```
device-syncro/
├── docs/
│   └── REQUIREMENTS.md          # 本ドキュメント
├── src/
│   ├── app/
│   │   ├── layout.tsx           # ルートレイアウト（AuthProvider ラップ）
│   │   ├── page.tsx             # タスク一覧画面（ / ）
│   │   ├── login/
│   │   │   └── page.tsx         # ログイン画面
│   │   └── globals.css          # グローバルスタイル（Tailwind ディレクティブ）
│   ├── components/
│   │   ├── Header.tsx           # ヘッダー（ユーザー情報 + ログアウト）
│   │   ├── TodoForm.tsx         # タスク入力フォーム
│   │   ├── TodoList.tsx         # タスクリスト（未完了 / 完了セクション）
│   │   ├── TodoItem.tsx         # 個別タスク行
│   │   ├── LoginButton.tsx      # Google ログインボタン
│   │   ├── AuthGuard.tsx        # 認証ガード（未認証時リダイレクト）
│   │   └── OfflineBadge.tsx     # オフラインインジケーター
│   ├── hooks/
│   │   ├── useAuth.ts           # 認証状態管理カスタムフック
│   │   └── useTodos.ts          # タスク CRUD + リアルタイムリスナー
│   ├── lib/
│   │   ├── firebase.ts          # Firebase 初期化（app, auth, db）
│   │   └── todo-service.ts      # Firestore CRUD 関数群
│   ├── types/
│   │   └── todo.ts              # Todo 型定義
│   └── contexts/
│       └── AuthContext.tsx       # 認証コンテキスト（Provider + useContext）
├── public/
│   └── favicon.ico
├── firestore.rules              # Firestore セキュリティルール
├── firestore.indexes.json       # Firestore インデックス定義
├── .env.local                   # Firebase 設定（環境変数）
├── .env.local.example           # 環境変数テンプレート
├── .gitignore
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

---

## 9. Firebase セットアップ手順

### 9.1 Firebase プロジェクト作成

1. [Firebase Console](https://console.firebase.google.com/) にアクセス
2. 「プロジェクトを追加」をクリック
3. プロジェクト名: `device-syncro`（任意）
4. Google Analytics: 無効で OK（シンプルさ優先）
5. プロジェクトを作成

### 9.2 Firebase Authentication 設定

1. Firebase Console → Authentication → 「始める」
2. Sign-in method タブ → 「Google」を有効化
3. プロジェクトのサポートメール: 自分のメールアドレスを設定
4. 保存

### 9.3 Cloud Firestore 設定

1. Firebase Console → Firestore Database → 「データベースを作成」
2. ロケーション: `asia-northeast1`（東京）を選択
3. セキュリティルール: 「テストモードで開始」→ 後からルールを適用
4. 作成完了後、ルールタブでセクション 7 のセキュリティルールを貼り付け

### 9.4 Firebase Web アプリ登録

1. Firebase Console → プロジェクト設定（歯車アイコン）
2. 「アプリを追加」→ Web（`</>`アイコン）を選択
3. アプリのニックネーム: `device-syncro-web`
4. Firebase Hosting は使用しない（Vercel でホスティングするため）
5. 表示される設定値をコピー

### 9.5 環境変数の設定

`.env.local.example` を `.env.local` にコピーし、Firebase の設定値を記入:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

### 9.6 Firestore インデックス作成

Firebase Console → Firestore → インデックス タブ:
- コレクション: `todos`
- フィールド: `userId` (Ascending), `createdAt` (Descending)

または `firestore.indexes.json` をデプロイ:

```json
{
  "indexes": [
    {
      "collectionGroup": "todos",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    }
  ]
}
```

### 9.7 デプロイ（Vercel）

1. GitHub にリポジトリをプッシュ
2. [Vercel](https://vercel.com/) でプロジェクトをインポート
3. 環境変数を Vercel のダッシュボードに設定（`.env.local` の内容を全て登録）
4. デプロイ

### 9.8 本番環境での追加設定

- Firebase Console → Authentication → 設定 → 承認済みドメイン に Vercel のデプロイ URL を追加
- これを行わないと本番環境で Google ログインが失敗する

---

## 10. 実装ステップ（Codex 向け）

以下の順序で実装すること。各ステップは前のステップに依存する。

### Step 1: プロジェクト初期化

```
npx create-next-app@latest device-syncro --typescript --tailwind --app --src-dir
cd device-syncro
npm install firebase
```

- Next.js + TypeScript + Tailwind CSS + App Router でプロジェクト作成
- Firebase SDK をインストール
- `.env.local.example` を作成
- `.gitignore` に `.env.local` が含まれていることを確認

### Step 2: Firebase 初期化

- `src/lib/firebase.ts` を作成
- Firebase app, auth, firestore を初期化
- 環境変数から設定値を読み込み
- Firestore のオフライン永続化を有効化

### Step 3: 型定義

- `src/types/todo.ts` を作成
- `Todo` インターフェース、`CreateTodoInput` 型を定義

### Step 4: 認証機能

- `src/contexts/AuthContext.tsx` を作成（AuthProvider + useAuthContext）
- `src/hooks/useAuth.ts` を作成（signInWithGoogle, signOut, authState）
- `src/components/AuthGuard.tsx` を作成（未認証時リダイレクト）
- `src/components/LoginButton.tsx` を作成
- `src/app/login/page.tsx` を作成
- `src/app/layout.tsx` に AuthProvider をラップ

### Step 5: タスク CRUD サービス

- `src/lib/todo-service.ts` を作成
  - `addTodo(userId, title)` — タスク追加
  - `toggleTodo(todoId, completed)` — 完了トグル
  - `deleteTodo(todoId)` — 単体削除
  - `deleteCompletedTodos(userId)` — 完了済み一括削除

### Step 6: タスク リアルタイムフック

- `src/hooks/useTodos.ts` を作成
- `onSnapshot` でリアルタイムリスナーを設定
- `userId` でフィルタリングし、`createdAt` 降順で取得
- 未完了/完了を分離して返す

### Step 7: UI コンポーネント

- `src/components/Header.tsx` — ユーザー情報表示 + ログアウト
- `src/components/OfflineBadge.tsx` — オフライン状態表示
- `src/components/TodoForm.tsx` — タスク入力フォーム
- `src/components/TodoItem.tsx` — 個別タスク行（チェックボックス + 削除）
- `src/components/TodoList.tsx` — タスクリスト（未完了/完了セクション）

### Step 8: 画面組み立て

- `src/app/page.tsx` にタスク一覧画面を実装
- AuthGuard でラップ
- Header, TodoForm, TodoList を配置

### Step 9: セキュリティルールとインデックス

- `firestore.rules` を作成（セクション 7 の内容）
- `firestore.indexes.json` を作成
- Firebase Console で適用、またはデプロイ

### Step 10: 仕上げ

- レスポンシブデザインの確認と調整
- 空状態の UI 表示
- ローディング状態の表示（スピナー等）
- エラーハンドリング（ネットワークエラー等）
- `README.md` にセットアップ手順を記載

---

## 補足: 設計判断の根拠

### フラットコレクション vs サブコレクション

サブコレクション（`/users/{userId}/todos/{todoId}`）ではなくフラットコレクション（`/todos/{todoId}` + `userId` フィールド）を採用した理由:

- 将来的にタスクの共有機能（他ユーザーとリスト共有）を追加する場合、フラットコレクションの方が拡張しやすい
- セキュリティルールで同等の保護が可能
- クエリの柔軟性が高い

### 確認ダイアログを省略する理由

- タスクの削除は低コスト操作（再度追加すればよい）
- 操作のスピード感を優先
- 将来的に Undo 機能で対応可能（スコープ外）

### Next.js を選択する理由

- React のみ（Vite + React）でも実現可能だが、Next.js を採用することで:
  - ルーティングが組み込み（App Router）
  - Vercel デプロイが最も容易
  - 将来的な SSR/API Route 拡張に対応可能
