# 開発の決まり

Obsidian のコミュニティプラグイン。`main.ts` が入口で、機能は `src/` に分ける。

## コマンド

- `npm run dev`: 変更を見張ってビルドする
- `npm run check`: lint・型・テスト・ビルド・ストアの決まりの検査
- `npm run smoke`: 使い捨ての vault で本物の Obsidian を動かす（自分の vault には触れない）

コードを変えたら `check` を、画面や Obsidian の API に関わる変更なら `smoke` も通してから終える。

## 決まり

- Obsidian に依存しない処理は、`obsidian` を import しない関数に分けて `tests/` でテストする
- `manifest.json` の `isDesktopOnly` が `false` の間は、Node.js と Electron を使わない
- 画面の文言は `src/i18n.ts` に英語と日本語の両方を書く
- 通信や、vault の外のファイルの読み書きを足したら、README の「Privacy and security」も直す
- lint は警告でも失敗にしている。残す理由がある指摘だけ、理由を添えて `eslint-disable-next-line` で外す
- `eslint` は版を固定したままにする（`^` を付けると、新版が出たときに `npm ci` が落ちる）
- CI のジョブ名を変えたら、`.github/ruleset.json` とリポジトリのルールセットも変える
- 版上げ・タグ・リリースは `plugin-release` スキルの手順で行う
