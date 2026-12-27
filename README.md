# Obsidian plugin template

Obsidian のコミュニティプラグインを作るためのテンプレート。設定が 1 つ、コマンドが 1 つの動くプラグインが入っている。

## 新しいプラグインを作る

1. テンプレートからリポジトリを作る

   ```bash
   gh repo create yut0takagi/obsidian-<id> --public --template yut0takagi/obsidian-plugin-template --clone
   cd obsidian-<id>
   npm install
   ```

2. 名前を入れる。manifest・package.json・クラス名・README が書き換わり、テンプレート用のファイルは消える

   ```bash
   npm run init -- --id <id> --name "<表示名>" --description "<英語の1文。ピリオドで終える>"
   ```

   Node.js や Electron を使うなら `--desktop-only` を付ける。リポジトリ名が `yut0takagi/obsidian-<id>` でなければ `--repo owner/name` で渡す。

3. `npm run check` と `npm run smoke` が通ることを確かめ、commit して main に push する
4. CI が通ったら、main にルールセットを付ける。テンプレートからは引き継がれない

   ```bash
   gh api -X POST "repos/{owner}/{repo}/rulesets" --input .github/ruleset.json
   ```

   付けたあとは main に直接 push できず、CI が通った PR だけをマージできる。

## 入っているもの

| 場所 | 内容 |
|---|---|
| `npm run check` | 審査で使われる ESLint の規則、型、テスト、ビルド、manifest・版番号・モバイル対応の検査 |
| `npm run smoke` | 使い捨ての vault で本物の Obsidian を動かす。手順は `tests/smoke/steps.mjs` に書く |
| `ci.yml` | 上の 2 つを PR と main で回す。smoke は対応する最も古い版と最新版の両方 |
| `release.yml` | 版番号のタグを push すると、検査してからリリースを作る。ビルドの証明も付く |
| `stats.yml` | 毎日、ダウンロード数のバッジを `stats` ブランチに作る。ストアに載るまでは何もしない |
| `dependabot.yml` | 依存と Actions の更新を月 1 回、まとめて PR にする |
| `CLAUDE.md` | Claude Code に守らせる決まり |
| `.claude/skills/plugin-dev` | 機能を足す・直すときの手順と、これまでに踏んだ落とし穴 |
| `.claude/skills/plugin-release` | 版上げからリリース、ストア申請、審査の指摘への対応まで |

## テンプレートを直す

`tests/init.test.ts` が、`npm run init` のあとにテンプレートの名前が残らないことを確かめている。作成済みのプラグインには、テンプレートの変更は届かない。
