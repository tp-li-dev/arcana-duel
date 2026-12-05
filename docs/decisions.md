# 設計判断ログ

新しい決定は末尾に追記する（決定・理由・影響）。

## 受信箱ヘッダーボタンの潰れ
- **根本原因:** 汎用クラス `.icon-button { width:44px; height:44px }` が `#inbox-open`（`.icon-button.inbox-button`）にも適用され、アイコン＋「受信箱」ラベルが 44px に押し込まれて縦折り返しになっていた。`.inbox-button` は `min-width` しか指定しておらず幅を上書きしていなかった。
- **決定:** `.inbox-button { width:auto; white-space:nowrap }`、ラベルも nowrap。760px 以下は従来どおり 44px＋ラベル非表示（既存のモバイル規則）。
- **教訓:** 汎用コンポーネントクラスの固定幅は、ラベル付き派生ボタンで必ず上書きする。

## HP 増減フィードバック（−12 / +5 の浮遊数字とヒット揺れ）
- **決定:** `app.js` の `hpFeedback()` で表示専用に実装。`battle` が入れ替わった最初の描画は基準値の記録のみで増減を表示しない。
- **`simulation` 中は出さない:** 予測・AI 候補評価は戦闘状態を複製して走るため、演出を出すと偽の数字が出る。
- 戦闘状態・乱数・保存には触れない。`prefers-reduced-motion` では既存規則でアニメーションが無効。専用の演出オフ設定は未実装（roadmap 参照）。

## 運用: UI を変えたら生成物を再生成する
`index.html` は `src/` から `build.py` で生成される。`src/` のみ編集し、`python3 build.py` で生成物（`index.html`, `sw.js`, `manifest.webmanifest`）も同じコミットに含める。`python3 build.py --check` が通らない PR はマージしない。`sw.js` のビルドハッシュはこの生成で更新され、PWA の更新検知に使われる。

## 運用: 共通ルール文書
`AGENTS.md` と `CLAUDE.md` は同一内容に保つ。差分が出たら統合して揃える。

## 運用: 全カードスモーク
`test/all-cards-smoke.test.cjs` は 4,048 枚を両席・低／高投資（HP+100000, 攻撃+5000, 盾+50000, 魔力+200）で 1 回ずつ実行し、例外・NaN・Infinity・小数・負数・死亡未決着・`hookDepth` リークを検出する。カードを追加したら自動的に対象になる（枚数 4048 の固定アサートは追加時に更新する）。
