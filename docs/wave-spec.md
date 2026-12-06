# 百花繚乱篇（wave）カード作成仕様 — 担当者向け

各担当は **新規ファイル1つだけ** `src/cards-w-<名前>.js` に **ちょうど100枚** を書く。他のファイル（build.py・persistence.js・テスト等）は変更しない。統合は PM が行う。

## 書式
`src/cards-allinone.js` と `src/cards-apex.js`、担当テーマの既存カード（`grep -n "theme:'<テーマ>'\|add('<テーマ>'" src/cards-*.js`）を先に読んで書式・数値感を掴む。

```js
/* 百花繚乱篇 <ファイル名>: 100 cards ... 説明 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };
 add('poison','カード名','🧪',2,A,'説明文',(a,b)=>{...},'rare','payoff',['poison']);
 ...
 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
```
- **ファイル先頭に `const XXX_COUNT` のような新しいトップレベル識別子は作らない**（全ファイルが同じグローバルスコープで連結される。ブロック `{ }` の中に閉じること）。
- 種別定数 `A`(攻撃) `D`(防御) `B` `S`(技) `X` `R`。`U` は呪いなので使わない。
- 使える関数は CONTRACT.md と既存カードにあるものだけ（gain, spend, hit, force, heal, smite, summon, payLife, growMax, draw 系, 状態 poison/debt/blood/bomb/shield/heat/frost/charge/omen/rift/minions/sin/resist/power/armor など）。**新ヘルパー・新状態フィールド・再帰呼び出し・無限ループ禁止。**
- 可変値（資源量に比例する効果）は必ず `Math.min(...)` で上限を設け、説明文に上限を書く。結果は有限整数。
- カード名は日本語で独創的に。既存全カードと重複しない（`grep -rn "'名前'" src/`）。同じ語尾・同じ型の機械的な量産（「〜の一撃 +1」「〜の一撃 +2」…）は禁止。**100枚それぞれが別の効果の組み合わせ**を持つこと。

## 設計思想（必ず守る）
- デメリット（自傷・借金・毒・凍結・熱・手札破棄・除外）は戦略的な資源。強制ダメージへの変換・敵への押し付け・攻撃力化などコンボの燃料にする。
- **回りくどくしない**。1枚で完結する「一体型」を多く含め（半数以上）、残りが他カードとコンボする形でもよい。
- 強いコンボを否定しない。数値は「神級」に強め（同コスト・同レアリティの既存カードの1.3〜2倍が目安）。ただし1枚で即勝利になる固定ダメージは禁止（固定ダメージ最大150、通常攻撃は上限を明記）。
- 数字が大きくなっても壊れないこと（NaN/Infinity/オーバーフローなし）。

## 100枚の構成
- レアリティ: `normal` 28 / `rare` 27 / `epic` 22 / `legend`(UR) 18 / `mythic`(LR) 5。
- コスト: normal 0–3、rare 0–4、epic 1–6、legend(UR) 3–9、mythic(LR) 7–12。
- LR は「そのデッキの切り札・降臨」：大量召喚＋追撃、資源を全消費して爆発、最大HPを大きく伸ばす、など派手な一撃の物語を持つこと。
- role は `setup` / `payoff` / `engine` / `defense` 等、既存で使われている値から選ぶ。tags は既存に倣う。
- 担当の「焦点」（プロンプトで指定）に沿った効果を中心にする。指定テーマの資源を使うカードが主だが、一部は他テーマの資源と橋渡しして新しいコンボを生んでよい（`theme` は主に使う資源のテーマ）。

## 検証（必ず実行して結果を報告）
```bash
node scripts/verify-wave.cjs src/cards-w-<名前>.js
```
登録数・名前重複・全カード×両席×罪0/12/999×HP満タン/低での例外/NaN/Infinity/負値が 0 件になるまで直す。分布（レアリティ/コスト）が上の構成になっていることも確認。

## 完了時
`git add src/cards-w-<名前>.js && git commit` して、**最終メッセージは5行以内**（ブランチ名、枚数、verify の結果、懸念点）。長い一覧や説明は書かない。
