---
name: plugin-dev
description: この Obsidian プラグインに機能を足す・直すときの手順と落とし穴。Use when 「機能を追加」「コマンドを足して」「設定を足して」「ビューを作って」「不具合を直して」「smoke が落ちる」、main.ts や src/ を変更するとき。
---

# プラグインの開発

## 手順

1. Obsidian に依存しない処理を `src/` の関数にし、先に `tests/` へテストを書いて、落ちることを確かめる
2. 実装してテストを通す
3. `main.ts` でコマンド・イベント・ビューにつなぐ
4. 画面で起きることを `tests/smoke/steps.mjs` に足す
5. `npm run check` と `npm run smoke` を通す。見た目を変えたら `SMOKE_SCREENSHOTS=screenshots npm run smoke` の画像を見る

## 書き方

- イベント・タイマー・DOM のリスナーは `registerEvent`・`registerInterval`・`registerDomEvent` で登録し、無効にしたときに残さない
- タイマーは `window.setTimeout` のように書く。別ウィンドウでも動かすため
- 要素は `createEl`・`createDiv` で作る。`innerHTML` は使わない
- `app` はグローバルではなく `this.app` を使う
- 設定は `getSettingDefinitions()` に書く。Obsidian 1.13 以降の設定検索に出る。1.12 以前のために `display()` も残す
- ファイルの書き換えは `vault.process`、frontmatter は `fileManager.processFrontMatter` を使う
- コマンドの id と名前に、プラグインの id や名前を入れない。Obsidian が自動で付ける
- 新しい API を使うときは、`node_modules/obsidian/obsidian.d.ts` の `@since` を見る。`minAppVersion` より新しければ、`minAppVersion` を上げるか、有無を確かめてから呼ぶ

## 落とし穴

| 症状 | 原因と対処 |
|---|---|
| 新版を出したらストアの検索から消えた | `minAppVersion` より新しい API を使っていると、審査で重大な指摘になる。`minAppVersion` を上げる |
| `obsidianmd/no-unsupported-api` の指摘が出ない | `obsidian.d.ts` が型の対象に入っていないと、黙って 0 件になる。わざと違反を書いて、出ることを確かめる |
| `npm ci` が EUSAGE で落ちる | `eslint` の版が固定されていない |
| TypeScript を 7 に上げたら `npm ci` が落ちる | typescript-eslint が 7 に未対応 |
| smoke で、見えたら読み込む処理が動かない | ウィンドウが隠れると IntersectionObserver が止まる。起動の引数で止まらないようにしてあるので消さない |
| 手元では通り、CI の smoke だけ落ちる | Linux はフォントと行間が違う。CI の成果物 `smoke-screens-*` の画像を見る |
| `nock` が効かない | Node.js の fetch には効かない。通信する関数を引数で渡せるようにして差し替える |
| トークンが平文で保存される | `data.json` は平文で、同期もされる。`app.secretStorage`（1.11.4 以降）を使う |

## 自分の vault で試す

`main.js`・`manifest.json`・`styles.css` を `<vault>/.obsidian/plugins/<id>/` に写し、プラグインを入れ直す。`data.json` は利用者の設定なので上書きしない。
