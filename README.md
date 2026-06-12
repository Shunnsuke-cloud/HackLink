# HackLink

HackLinkは、ハッカソン参加者向けのチームマッチングWebアプリです。

エンジニア、デザイナー、企画職などの参加者が募集を投稿し、応募・承認・チャットを通じてチーム結成まで進められるサービスを目指しています。

## 公開URL

https://hacklink-1aaa3.web.app

## 開発背景

ハッカソン参加時に、次のような課題を感じたことが開発のきっかけです。

- 一緒に参加するメンバーを探しにくい
- 相手のスキルや役割が分かりにくい
- 連絡先交換やチーム結成までの流れが面倒

HackLinkでは、募集内容・必要スキル・プロフィール・応募状況を一元化することで、チーム作りをスムーズにすることを目的にしています。

## 主な機能

- Googleログイン
- ログイン状態の保持
- 初回ログイン時のユーザー情報保存
- 募集一覧の表示
- 募集詳細の表示
- 募集作成フォーム
- プロフィール表示
- プロフィール編集画面
- 応募一覧画面
- 募集管理画面
- 応募者一覧画面
- チャット一覧画面
- チャット画面

現在はUIとGoogleログイン、ユーザー情報のFirestore保存まで実装しています。募集投稿、応募、承認、チャットのFirestore連携は今後実装予定です。

## 技術スタック

### フロントエンド

- React
- TypeScript
- Vite
- Tailwind CSS
- lucide-react

### バックエンド・インフラ

- Firebase Authentication
- Cloud Firestore
- Firebase Hosting

### 開発・管理

- ESLint
- Firebase CLI
- Git / GitHub

## 画面構成

- トップページ
- ログイン画面
- ホーム画面
- 募集一覧画面
- 募集詳細画面
- 募集作成画面
- プロフィール画面
- プロフィール編集画面
- 応募一覧画面
- 募集管理画面
- 応募者一覧画面
- チャット一覧画面
- チャット画面

## Firestore設計

```txt
users
├─ uid
├─ name
├─ iconUrl
├─ bio
├─ skills
├─ githubUrl
├─ portfolioUrl
├─ createdAt
└─ updatedAt

recruitments
├─ id
├─ title
├─ hackathonName
├─ description
├─ requiredSkills
├─ capacity
├─ ownerId
├─ deadline
└─ createdAt

applications
├─ id
├─ recruitmentId
├─ applicantId
├─ status
└─ createdAt

chatRooms
├─ id
├─ recruitmentId
├─ members
└─ updatedAt

messages
├─ id
├─ roomId
├─ senderId
├─ text
└─ createdAt
```

## セットアップ

```bash
npm install
npm run dev
```

開発サーバー起動後、以下のURLで確認できます。

```txt
http://localhost:5173
```

## Firebase設定

`.env.example` を参考に、`.env.local` を作成してください。

```bash
cp .env.example .env.local
```

必要な環境変数は次の通りです。

```txt
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

Firebase Console側では、AuthenticationのGoogleログインを有効化してください。

```txt
Authentication → Sign-in method → Google
```

ローカル開発でGoogleログインを使う場合は、承認済みドメインに以下を追加します。

```txt
localhost
127.0.0.1
```

## よく使うコマンド

```bash
npm run dev
```

ローカル開発サーバーを起動します。

```bash
npm run lint
```

ESLintでコードを検査します。

```bash
npm run build
```

TypeScriptの型チェック後、Viteで本番ビルドを作成します。

```bash
npm run deploy
```

ビルド後、Firebase Hostingへデプロイします。

## Firebase Hosting

このアプリはFirebase Hostingで公開しています。

- HTTPS対応
- Firebaseデフォルトドメイン対応
- 独自ドメイン接続可能
- SPA用に全ルートを `index.html` へリライト

Hosting設定は `firebase.json` に定義しています。

```json
{
  "hosting": {
    "public": "dist",
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

## 今後の実装予定

- 募集作成データのFirestore保存
- 募集一覧のFirestore取得
- 募集検索・スキル絞り込みのFirestore連携
- 応募機能
- 応募承認・不承認機能
- チャットルーム作成
- リアルタイムチャット
- プロフィール編集のFirestore連携
- レスポンシブUIの改善

## アピールポイント

- ReactとTypeScriptによる型安全なUI開発
- Firebase Authenticationを使ったGoogleログイン
- Firestoreを想定したデータ設計
- Firebase HostingによるHTTPS公開
- Tailwind CSSによるレスポンシブ対応
- ハッカソン参加時の課題をもとにしたサービス設計
