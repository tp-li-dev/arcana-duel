# ARCANA DUEL card API (4,163 cards)

New card files are standalone JS fragments concatenated after original 112 definitions. Register each with:
`N(name, icon, cost, type, shortDescription, (a,b)=>{...}, {theme,rarity,role,tags})`.
`a` user, `b` foe. Types constants A attack, D defense, B buff, S spell, X special (exhaust on use), U curse, R rule.
rarity `normal|rare|epic|legend`. role `setup|payoff|support`. Japanese descriptions <=80 characters preferred, precise integers/conditions/caps. Unique names, no numerical recolors. All new cards immediately usable in sandbox/trial, owned cards used for progression.

State: hp,max,shield,power,armor,poison,regen,weak,vuln,focus,reflect,boost,guard,forceGuard,debt,tax,freeze,bomb,loss,played,startHP,energy,cap,heat,frost,charge,omen,minions,rift,resist,sin,combo,healed,damageTaken,discarded,exiled,drawn,prevCost,lastType,last,hand,deck,discard,exile. `played` is cards already played this turn (current excluded); `combo` is number of consecutive same-type previous cards. `damageTaken`, `healed`, `discarded`, `exiled`, `drawn` are THIS TURN. `loss` is legacy cumulative ledger. `prevCost=-1` before first play. `lastType=''` before first play. Hand limit 9. Mana cap is 20 + permanent energy investment; only actors with an explicitly opened mana vault use 1000 + permanent energy investment (safe integer maximum). Cards arrays hold integer card IDs. hp integer capped max. Other status numbers clamp 0..999; power cap is 200 + permanent power investment; shield/armor cap includes permanent shield investment. HP and permanent growth use safe integers. New resources: heat at own start deals floor(heat/2) true damage to self then heat=floor(heat/2); frost at own start reduces mana by min(3,floor(frost/3)), then frost=max(0,frost-3); charge no innate effect; omen no innate effect; minions have per-race own turn END effects (see below); then one unit returns (total cap12); rift no innate effect. Enemies use same resources.

Helpers:
- `hit(a,b,n,pierce=false)` normal attack incl power/focus/weak/vuln and shield, guard/reflect. returns HP loss.
- `resist` (軽減%, cap 90) cuts every normal `hurt` by that percent (min 1 damage) after shield; `force` ignores it; halves at own turn start. `sin` (罪) has no innate effect; `smite(a,b,base,per=2,keep=false)` spends b.sin and deals base+sin*per via `force` (神罰).
- `growMax(a,n,fill=true)` raises max HP mid-battle (fills HP too by default; per-battle only, not saved to profile); `shrinkMax(a,n)`; `payLife(a,n,keep=1)` pays HP via `force` but never below `keep` (returns HP paid). Low-HP conditions use `a.hp<=a.max/k`.
- `force(target,n)` fixed true damage ignores shield/reflect/ordinary guard; forceGuard may prevent death. returns HP loss.
- `hurt(target,n)` direct non-attack damage, ordinary guard applies.
- `heal(a,n)` normal heal; legacy invertHeal sends full requested heal to foe as true damage; overheal converts overflow to shield. returns actual heal.
- `setHP(a,n)` clamp hp and fire HP loss hooks, no guard (HP rewrite). No resurrection once hp0 during a card except explicit rewind allowed if card says so; calls below handle.
- `draw(a,n)`: draw up to hand9, recycle discard only when deck empty, cannot draw resolving card.
- `mana(a,n)`: add/subtract clamp0..resourceLimit(actor, "energy").
- `gain(a,key,n)`: add resource/status clamp; can use direct += except hp,energy.
- `spend(a,key,n)`: remove min(current,n), return removed.
- `toss(a,n,exhaust=false)`: discard/exile LEFTMOST n hand cards, return count, triggers hooks. Current resolving card already removed.
- `mill(a,n,exhaust=false)`: discard/exile TOP n deck (array end), no reshuffle, return count, triggers hooks.
- `recover(a,n,from='discard')`: take last n from discard/exile to hand up to9. returns count.
- `peekCard(a)`: ID of next draw or null, does not reshuffle.
- `rule(a,event,effect,n,target='self')`: battle-long event rule; same event/effect/target refreshes to max n, never stacks. events start,end,hurt,heal,draw,discard,exile,attack,card. effect shield,power,poison,heat,frost,charge,omen,minions,rift,mana,heal,force. target self/enemy. A trigger activates once per primary event (hurt once per hit, discard/exile once per card). Trigger effects do NOT trigger further rules; prevents loops. No effect on HP rewrite increases except actual heal. Rules clear on 世界の再起動.
- `other(a)` get opponent. `log(text)` safe combat log. `rand()` seeded random [0,1) for effects. `cards` global catalog, each has id/name/cost/type/rarity/theme.

Avoid changing max HP, deck identity, global state or UI directly. Avoid new fields beyond this contract, unless coordinate with root. Explicitly state if spending resource; state threshold timing '支払い後' for energy. End of card determines winner including simultaneous death. Multi-hit loops stop when either fighter dead. Builtin summon hit also must stop if actor died.

Architecture modules: legacy-cards.js (root), cards-a.js (agent A IDs112..255), cards-b.js (agent B IDs256..399), engine.js, persistence.js, app.js, shell.html and styles.css. No external dependencies, offline single HTML build.


## Expansion and retained hands

The original card IDs remain 0–399. `cards-expansion.js` appends IDs 400–3999 in core order, then aspect order. Both orders are persistence contracts. Cards expose `aspect`, `aspectLabel`, `coreKey`, `coreName`, `baseDescription`, `comboHint`, and `triggerNote`.

`HOLD_LIMIT = 2`. `toggleHold(a, index)`, `isHeld(a, index)`, and `heldCount(a)` manage individual card occurrences. `isCarried(a, index)` identifies a card carried from the previous turn. Inside a card effect, `wasRetained(a, id?)` checks that exact occurrence. Removal remaps marks; recovered or duplicated cards start fresh.

At turn end, keep chosen cards and discard the others in order. At turn start, clear selections, mark carried cards as mature, and refill to five minus freeze. Forced discard and exile ignore holds. `finish(e)` chooses CPU holds automatically. `chooseAIHolds` does not mutate live state or random numbers.

## Tactical actions

Load order: legacy-cards, engine, summons, cards-a, cards-b, cards-expansion, persistence, strategy-ui, app.

`tacticalDrawCost(a)` returns 1, 2, 3, then null. `canTacticalDraw(a)` checks phase, energy, hand space, and draw sources. `tacticalDraw(a)` spends the cost and draws one card, up to three times per own turn. It does not count as playing a card.

`canMulligan()` and `mulligan(indices)` allow one exchange of one or two cards on the initial player turn, before playing a card or using tactical draw. Draw replacements before returning the selected cards to the bottom of the deck.

`predictEnemyIntent()` simulates turn end, enemy turn start, and the first AI action on a copy. It returns `{kind: 'card'|'draw'|'end'|'terminal', id?, name, icon, desc}`. Predictions must preserve live state, references, logs, and RNG.

## Five summon races

`SUMMON_RACES` contains spirit, beast, undead, machine, and dragon, each with name/icon/description. Fighter `tribes` counts sum to `minions`, capped at 12. Unspecified minions are beasts. Use `summon`, `summonCount`, `sacrifice`, `setSacrificePriority`, and `syncSummons`.

Generic `gain(a, 'minions', n)` summons beasts. Generic `spend` sacrifices the preferred race first. For race-only costs, cap n at that race's count before `sacrifice(a, n, race)`, because a preference otherwise falls back to other races.

End effects per creature: spirit heals 1 and grants omen 1; beast attacks for 2; undead attacks for 1; machine grants shield 3; dragon attacks for 4 and adds heat 1 to itself. Resolve in that order, stopping on defeat. Then one creature returns. Return is not sacrifice. Sacrificing an undead grants rift 2 and shield 2. Unit attacks do not inherit power/focus. Spirit healing is one aggregated event.

## Saves and acquisition

`SAVE_KEY = 'arcana-nexus-4000-v5'` stores format `arcana4000`, version 5. The v4, v3 and v2 keys remain migration sources; v2, v3, v4 and v5 JSON imports are accepted. Keep the old keys intact, so an old cached app cannot overwrite v5's new IDs. Preserve originVersion and all compensation/claim records; apology eligibility remains originVersion < 4. Import older saves without removing their existing localStorage keys. Preserve original ownership and deck card IDs.

Economic values live in `ECONOMY`. `gachaDraw(count, banner, random, set)` accepts counts 1/10/100 and sets all/original/expansion/confluence/mana. Use `gachaPrice(count)` for current live pricing; 100 costs ten times the current ten-pull cost. Every ten-card block guarantees SR+; 20-pull UR pity spans the whole batch. Results, cost and a 200-entry history commit atomically. `latestPullCount` restores the last batch. `gachaSetOptions()` supplies current labels/counts. `starterKitPresets()` returns the 21 existing, 6 confluence and 6 mana kits. Pity is shared across sets. Use `getPendingReward` and `claimBattleCard` for the saved victory choice. Unclaimed rewards block the next reward battle, but not a trial.

Construction kits use `preset.id || preset.theme` as the unique claim key. Five race presets share `theme = 'summon'`, so do not use theme alone for their identity.

## Journey progression

Load `journey.js` after persistence, and `journey-ui.js` before app. Optional `profile.journey.version = 1` stores normalized lifetime counters, JST day/week/month counters, cumulative login claims, achievement claims and one title/blessing selection. `getJourneyView(now)` supplies the UI. Claim functions persist reward + claim state together; failure rolls back. `claimAllJourney` includes the daily login and milestones it unlocks. Date rollback never opens an older period.

`createBattle` snapshots `upgrades.loadout = getJourneyLoadout()` into `battle.loadout`. Supported starting modifiers are maxHp, shield, energy, focus, omen, power, heat, summonRace and summonCount. Effects apply once; maxHP/power adjust the fighter base. The opening summon is not mission progress.

`battle.progress = {cardsPlayed,summoned,sacrificed,retainedPlayed,tacticalDraws}` counts successful player actions only. `recordJourneyBattle` commits these at the end of a non-trial battle via `awardBattle`, once per battle. AI simulations never affect real progress, normal returns are not sacrifices, and all match metrics belong to the calendar period in which the match ends. Lifetime wins, stage, pulls and ownership use existing profile fields, preserving old progress.

## Confluence and UI contracts

`cards-confluence.js` appends IDs 4000–4047, after cards-expansion and before deck-building. `CONFLUENCE_PRESETS` has six entries (`id`, `theme`, `core` of six names, reviewed `support`, `focus`, `note`); `CONFLUENCE_COMBOS` has twelve. Existing IDs remain fixed.
`cards-mana.js` (魔力解放篇) appends IDs 4048–4095 after cards-confluence and before deck-building, with the same shape (`MANA_PRESETS` six entries, `MANA_COMBOS` twelve, `MANA_CARD_COUNT` 48). `CONFLUENCE_END = 4048` is derived in persistence.js; gacha set `mana` is id >= 4048. Mana cards read remaining mana **after** the card's own cost was paid (`a.energy`), pay with `spend(a,'energy',n)` (never `a.energy-=`), and read the turn's cap from `a.cap` (already includes permanent energy investment). Use the documented mana-vault helpers below; do not invent additional fighter fields.

`turnTypes` and `resonated` reset at own turn start. After a card and card-event rules resolve, three distinct played types trigger mana +1 and draw 1 once, provided both actors remain alive. Applies to both actors.

`predictCardOutcome(index)` returns null for an invalid selection, or `{playable,reason,player:{before,after,delta},enemy:{before,after,delta},drawn,handDelta,resonanceTriggered,playerDied,enemyDied,winner,terminal,randomEffect}`. It must restore live actor/battle references, RNG, logs, hook state and progress.

`profile.favorites` stores valid card IDs. Settings include `handLayout: fan|grid`, `confirmEndTurn: boolean`, and `collectionLayout: cards|compact`. Changes use `profileTransaction` for rollback and concurrent-save protection. Battle UI calls `renderTacticsUI`, `bindTacticsUI`, `tacticsClick`; end-turn buttons call `requestEndPlayerTurn`. Build order and artifacts are authoritative in `build.py`.

## Draw assist and the swap action

Load order: ... persistence, battle-save, enemies, `draw-assist-data.js` (generated), `draw-assist.js`, journey, ... strategy-ui, ... app.

`draw(a,n)` calls `drawAssistReorder(a)` before each card for the PLAYER only (`drawAssistActive(a)`): among the top `DRAW_ASSIST.look` (3) deck cards it brings the one that helps the current hand most to the top, with probability `chance` (0.7; 1 for the opening hand). It swaps cards inside the top of the deck only (the deck keeps its contents), spends exactly one `rand()` when there is a choice, and never touches the enemy. `DRAW_ASSIST.enabled=false` restores plain draws.

`src/draw-assist-data.js` is GENERATED: `node scripts/draw-analysis.cjs --table`. It lists per card the kinds it `need`s (does nothing without any one of them), and the kinds it `give`s. Add cards → regenerate (the test samples ~210 cards and fails when stale; `--check` verifies all). `drawProfile(id)`, `drawKindSatisfied(kind,a,b)`, `drawCardStatus(a,b,index)` expose the classification (`dead` = needs a kind that is absent, not creatable from an affordable hand card, and not a timing kind).

`canCycle(a,index)` / `cycleCard(a,index)`: pay `tacticalDrawCost` (1→2→3, shared with refills, 3 per own turn), remove the hand card, draw 1, put the card on the discard pile. Works with a full hand. New card effects must not add fields to the fighter for this; `refills` is the only counter.

## 起点補完篇 (IDs 4096–4136, `src/cards-enabler.js`)
41 cheap (cost 0–2) starter cards that create prerequisites (heat/frost/charge/omen/rift/minion races/debt/poison/pile/hp) from an empty board. Delivered once through the built-in inbox message `builtin:enabler-pack` (missing cards only); not a gacha set (the 10-pull guarantee needs SR+ candidates).

## 起点補完篇II (IDs 4137–4162, `src/cards-enabler2.js`)
26 cheap (cost 0–2) cards, `edition:'enabler2'`, delivered once through `builtin:enabler-pack-2` (missing cards only; not a gacha set). 4137–4148 summon machine/dragon/undead with a different second effect (discard, recover, heat, debt, self-damage, exile, poison...). 4149–4162 are early-mana supply (theme `energy`): mana now (`mana`), next turn (`boost`) or every turn (`rule start mana`), each paid with a different resource; none nets more than +3 mana, so the early-turn cap of round+2 is relieved without an unbounded loop. `ENABLER_END=4137` and `CATALOG_SIZE=4163` are derived in persistence.js; the collection filter `enabler` is bounded to 4096–4136 and `enabler2` to 4137–4162.

### Per-kit revision
`starterKitRevision(id)` is 3 for every kit except the ids in `STARTER_KIT_REVISION_4` (kits redesigned with the 起点補完篇II cards), which are 4. `profile.kitRevisions[id]` is kept only when it equals the kit's current revision, so only the revised kits show as outdated and are compensated by `builtin:kit-revision-4`; the other kits' recipes and receipts are untouched.

## Optional mana vault and variable expenditure (LR revision)
- `openManaVault(a)` opens the battle-local vault. At the end of the actor's turn `bankRemainingMana(a)` transfers unused mana into `manaStored`, then the next `begin(a)` restores it once, subject to the ordinary taxes, frost and new mana cap. World reset removes both fields. Neither field is required on legacy fighters.
- A card with `variableMana:true` may implement `fx(a,b,extraMana)`. `use(a,b,index,extraMana)` validates a safe integer 0..remaining mana after the effective base cost before mutating state; the effect then calls `chosenMana(a,extraMana)` once to consume that amount. Omitted amount preserves all-mana behavior for automatic play and older callers. Do not subtract the same amount twice. `predictCardOutcome(index,extraMana)` uses the same resolution in an isolated clone.
- Large damage uses `force` or `hit`, growth uses `growMax`, shield uses `gain`. Existing numeric representation and resource caps still apply.
- PvP sends only validated action data; a variable spend is `{kind:'play',index,extraMana}` and both peers run the same engine. No remote executable state. Vault battles use snapshot version 3; ordinary and divine snapshots remain readable.
