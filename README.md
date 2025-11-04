# QROrder モバイル注文フロントエンド

Next.js (App Router)・TypeScript・Tailwind CSS を利用した、QR コード経由のテーブルオーダー体験を提供するモバイル向けフロントエンドです。テーブル QR を読み取ってメニュー表示、カート操作、注文送信、注文ステータス確認までを一連で実装しています。

## セットアップ

```bash
npm install
npm run dev
```

- 開発サーバー: <http://localhost:3000>
- カメラを利用するため、本番環境では HTTPS が必須です。

### Docker での実行

```bash
docker build -t qroder-app .
docker run -p 3000:3000 qroder-app
```

- ホスト側でポート `3000` を使用中の場合は `-p 3030:3000` のようにポート番号を変更してください。
- コンテナ起動後は <http://localhost:3000>（またはマップしたポート）にアクセスするとアプリを確認できます。

### 利用可能な npm スクリプト

| Script | 説明 |
| --- | --- |
| `npm run dev` | Next.js 開発サーバーを起動 |
| `npm run build` | 本番ビルドを生成 |
| `npm run start` | 本番ビルドを起動 |
| `npm run lint` | ESLint を実行 |
| `npm run test` | Jest + Testing Library によるユニットテスト |

## ディレクトリ構成

```
.
├── app
│   ├── api
│   │   ├── menu
│   │   │   └── route.ts          # GET /api/menu モック
│   │   └── orders
│   │       ├── [orderId]
│   │       │   └── status
│   │       │       └── route.ts   # GET /api/orders/:id/status モック
│   │       └── route.ts           # POST /api/orders モック
│   ├── order
│   │   ├── cart
│   │   │   └── page.tsx           # カート画面
│   │   ├── checkout
│   │   │   └── page.tsx           # 注文確認・送信
│   │   ├── menu
│   │   │   ├── [id]
│   │   │   │   └── page.tsx       # メニュー詳細
│   │   │   └── page.tsx           # メニュー一覧
│   │   └── status
│   │       └── [orderId]
│   │           └── page.tsx       # 注文ステータス
│   ├── layout.tsx                 # 共通レイアウト（Header, Footer, CartDrawer）
│   └── page.tsx                   # QR スキャン/手入力トップ画面
├── components
│   ├── CartDrawer.tsx
│   ├── Header.tsx / Footer.tsx
│   ├── MenuCard.tsx / QrScanner.tsx / QuantityStepper.tsx
│   └── pages
│       ├── MenuItemPageClient.tsx
│       └── MenuPageClient.tsx
├── context
│   └── CartContext.tsx            # useReducer + Context でカートと tableId を管理
├── hooks
│   └── usePollOrderStatus.ts      # 注文ステータスのポーリング
├── lib
│   ├── mockMenu.ts / orderStore.ts
│   ├── types.ts / utils.ts
│   └── ...
├── public
│   ├── images/menu/*.svg          # ダミー画像
│   └── qr-scanner-worker.min.js   # qr-scanner 用ワーカー
└── __tests__
    ├── CartContext.test.tsx
    ├── Checkout.test.tsx
    └── QrScanner.test.tsx
```

## モック API 仕様

| エンドポイント | メソッド | 概要 |
| --- | --- | --- |
| `/api/menu?table={tableId}` | GET | テーブル別メニュー一覧（3カテゴリ、各 2〜3 アイテムを返却） |
| `/api/orders` | POST | 注文作成。ボディ: `{ tableId, items: [{ id, name, price, qty, options }], total, customer? }` |
| `/api/orders/{orderId}/status` | GET | 注文ステータスを返却（pending → accepted → preparing → ready → served → completed と擬似的に進行） |

レスポンス例:
```json
// GET /api/menu?table=12
{ "categories": [{ "id": "drinks", "name": "Drinks", "items": [...] }] }
```
```json
// POST /api/orders
{ "orderId": "ORD-abc123", "status": "pending" }
```
```json
// GET /api/orders/ORD-abc123/status
{ "orderId": "ORD-abc123", "status": "preparing", "estimatedMinutes": 6 }
```

## フロントエンドフロー概要

1. `/` で QR スキャンまたは手入力により `tableId` を取得。
   - スキャンに `qr-scanner` を使用。カメラ権限拒否時は手入力フォームを案内。
2. `/order/menu?table={tableId}` でカテゴリ別メニューを表示。詳細ページからオプション選択。
3. カートは `CartContext` が管理し、localStorage に永続化。
4. `/order/cart` で数量変更・削除。`/order/checkout` で POST `/api/orders` を呼び出し。
5. 注文完了後 `/order/status/{orderId}` で 5 秒間隔ポーリング (`usePollOrderStatus`)。

## テスト

Jest + React Testing Library で主要コンポーネントの動作例を検証しています。

```bash
npm run test
```

- `QrScanner.test.tsx`: 手入力フォールバックの挙動
- `CartContext.test.tsx`: カート追加・集計・クリア
- `Checkout.test.tsx`: 注文送信時の fetch リクエストとリダイレクト

## ダミーデータと QR サンプル

- テーブル ID: `TABLE:12` を読み取るとサンプルメニューが読み込まれます。
- カテゴリ: Drinks / Foods / Desserts（それぞれ 2〜3 アイテム）。サイズ選択やトッピングなどのオプションを含みます。

## セキュリティに関する注意

- ブラウザのカメラアクセスは HTTPS が必須です（開発時は `localhost` で許可されます）。
- コメントにも記載していますが、ユーザー入力のサニタイズ・検証は必ずバックエンド側で行ってください。

---

このリポジトリを起点に、バックエンド（注文管理や決済、在庫連携など）と接続することで、QR オーダー体験を迅速に構築できます。
