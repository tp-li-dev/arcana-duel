# ARCANA DUEL — 共同開発ルール（AGENTS.md / CLAUDE.md 共通）

> このファイルと `CLAUDE.md` は同一内容です。片方を直したら必ずもう片方も同じ内容に揃えること（`diff AGENTS.md CLAUDE.md` が空であること）。

HTML/CSS/JavaScript の単一ファイル PWA。カード収集・永続育成・戦略的 CPU 対戦。外部依存・バックエンドなし。複数の開発者（人間・ChatGPT・Claude）が共同で開発する。

## 設計思想（必ず尊重する）
- **デメリットは戦略的な資源。** 毒・借金・自傷・凍結・熱・手札破棄・除外は単なるペナルティではなく、強制ダメージへの変換、敵への押し付け、攻撃力化などコンボの燃料にする。
- **強いコンボを否定しない。** 競技性より発見の爽快感。強すぎるという理由だけでカードを弱体化・禁止しない。強化したい場合はプレイヤーを弱くせず、敵や挑戦モードを多様化する。ただし無限ループ／フリーズは「強いコンボ」と区別して防ぐ（再帰・連鎖は `hookDepth` 等で必ず打ち切る）。
- **長期成長を妨げない。** 永続強化に不要な上限を設けない。強化値は高レベルでも戦闘へ正しく反映する。数値が大きくなっても表示・計算・保存が壊れないこと。技術的上限が必要なら理由を docs に記録する。
- 独創性・戦略性・爽快感・やり込み重視。カード枚数を増やすこと自体を目的にしない（新しい戦略が生まれるかで判断）。
- 既存の上品で落ち着いたファンタジー調デザインを維持。演出は操作を妨げず、無効化・高速化できること。

## 絶対ルール
**互換性**
- 既存カードを削除しない。**既存カード ID を変更しない**（ID は 0–399 原作、400–3999 拡張、以降共鳴篇。順序自体が永続化契約）。既存カード効果を理由なく変更しない。
- 既存セーブを壊さない。所持・育成・通貨・デッキ・称号・実績・ミッション・受信箱の受取履歴を維持する。セーブ形式を変えるなら **移行処理と復旧手段** を実装し、移行テストを追加する。初期化で済ませない。
- 既存プレイヤーに不利益が出る変更には、メッセージ付き受信箱で補填を出す。

**報酬・ガチャ・受信箱**
- ガチャ保証（10 連 SR 以上・UR 天井）は 1/10/100 連すべてで維持。
- 保存失敗で通貨・報酬を消失させない。**二重受取を防ぐ**。ミッション・実績は 未受取 → 進行中 → 受取済み の順、受取済みは末尾。
- GitHub 経由の配信（`live/updates.json`）は維持。**配信データから任意の JS を実行する仕組みは作らない**（プレーンデータのみ・検証必須）。

**PWA・技術**
- オフライン動作、Service Worker／キャッシュ管理を維持。対戦中に予告なくリロードしない。古いタブ／旧版が新しいセーブを上書きしない。
- 大規模フレームワークや新規外部サービスを無断で導入しない。NaN／Infinity／オーバーフローを適切に処理。外部入力は検証。秘密情報をコミットしない。
- 数千枚のカードを前提に、全カードの DOM を一度に生成しない。不要な全画面再描画を避け、モバイルの CPU／電池を考慮する。

**Git**
- **main へ直接 push しない。PR 経由。強制 push しない。** 他者の変更を無断で取り消さない。ユーザーの許可なく公開・マージしない。作業開始前に最新 main を取得し、独立ブランチで作業する。

## ビルドと生成物
ソースは `src/`。`index.html` / `sw.js` / `manifest.webmanifest` は **`build.py` が src から生成するので手で編集しない**。
```bash
python3 build.py            # 生成物を再生成（src を変えたら必ず実行してコミット）
python3 build.py --check    # コミット済み生成物が src と一致するか検証
python3 build.py --package  # デプロイ用 zip を dist/ に作成
```
JS の読み込み順（`build.py` の `scripts`、1 本のスクリプトに連結される）:
`legacy-cards → engine → summons → cards-a → cards-b → cards-expansion → cards-confluence → cards-mana → cards-enabler → cards-enabler2 → cards-apex → cards-allinone → cards-lr → cards-w-*（百花繚乱篇 64 本、build.py の scripts 参照）→ faction-kits → starter-kit-recipes → deck-building → persistence → battle-save → enemies → challenge → journey → inbox → strategy-ui → journey-ui → inbox-ui → tactics-ui → piles-ui → summon-ui → collection-ui → fx → challenge-ui → app`
CSS は `styles.css` → `tactics.css`、HTML は `shell.html`、PWA は `pwa.js` / `sw-template.js`。すべて同一グローバルスコープなので、トップレベル識別子（カード種別定数 `A` `D` `B` `S` `X` `U` `R` を含む）の重複に注意。
**カードを追加したら** `node scripts/draw-analysis.cjs --table` で前提表 `src/draw-assist-data.js`（引きの補正が使う生成物）を再生成してコミットする（古いと `test/draw-assist.test.cjs` が落ちる。詳細は `docs/draw-design.md`）。
カード API と状態フィールドは `CONTRACT.md`、共鳴篇は `docs/confluence-design.md`、配信は `docs/live-updates.md`。

## テスト
```bash
for t in test/*.test.cjs; do node "$t" > /dev/null || echo "FAIL $t"; done
node scripts/run-tests.cjs            # 並列実行版（CPU コア数ぶん同時。失敗だけ表示、遅いテスト上位も出す）。`node scripts/run-tests.cjs wave` で名前絞り込み
```
Node 標準のみ（`node:test` / `vm`）。ブラウザ確認は同梱の Playwright（`require('playwright')`）で、320/360/390/430/768/1024/1440/1920px、ダーク／ホワイト両方を見る。
- 新機能には自動テストを追加。カード効果は `test/engine-cards.test.cjs`（全カード×6シナリオ）と `test/all-cards-smoke.test.cjs`（全カード×両席×低／高投資）で NaN/Infinity/例外を検出。
- **確認していない項目を「成功」と報告しない。**

## 作業の流れ
1. `git fetch` で最新 main と未マージ PR を確認。README・CONTRACT・docs・テストを読み、ベースラインのテストを回す。
2. `claude/<topic>` など独立ブランチで作業。担当範囲を明確にし、競合時は双方の意図を統合する。
3. 変更 → `python3 build.py` → 全テスト → 画面確認。
4. 設計上の重要な決定は `docs/decisions.md`、進捗は `docs/roadmap.md` に記録（次の担当が引き継げるように）。
5. PR には「変更理由／変更内容／影響範囲／検証結果」を書く。

## 完了時の報告フォーマット
実装した機能 / 修正した不具合 / 追加したカード・効果・コンボ / ゲームバランスへの影響 / UI・UX の変更点 / テスト件数と結果 / 性能測定結果 / セーブ互換性への影響 / 未確認事項・既知の問題 / ブランチと PR の URL / 次の開発者への引き継ぎ情報。実施していない項目は「未実施」と明記する。
