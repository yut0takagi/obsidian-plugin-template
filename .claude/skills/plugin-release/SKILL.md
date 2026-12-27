---
name: plugin-release
description: この Obsidian プラグインの版上げ、GitHub リリース、ストアへの申請、審査の指摘への対応。Use when 「リリースして」「バージョンを上げて」「ストアに申請」「公開して」「審査の指摘を直して」。
---

# リリース

commit・push・マージ・タグの push は、それぞれ利用者の承認を得てから行う。タグを push するとリリースが公開される。

## 版を上げて出す

1. `git tag -l <版>` と `git ls-remote --tags origin <版>` で、同じ名前のタグが残っていないか確かめる
2. ブランチを切り、版を上げる。`package.json`・`package-lock.json`・`manifest.json`・`versions.json` がそろって変わる

   ```bash
   npm version <patch|minor|major> --no-git-tag-version
   ```

3. `minAppVersion` を変えるときは、この前に `manifest.json` を直しておく
4. `npm run check` と `npm run smoke` を通し、commit して PR を出す。CI が通ったらマージする
5. main の最新の commit に、`v` を付けない版番号のタグを付けて push する

   ```bash
   git switch main && git pull
   git tag <版> && git push origin <版>
   ```

6. Release のワークフローが終わったら、`gh release view <版>` で `main.js`・`manifest.json`・`styles.css` の 3 つがあることを確かめる

リリースのない版を main の `manifest.json` に長く置かない。ストアは main の版を見る。

commit の本文に CI を止める印（`skip ci` を角括弧で囲んだもの）を書かない。説明のつもりでも CI が走らなくなる。

## 初めてストアに出す

1. リポジトリが public で、README・LICENSE・最初のリリースがあることを確かめる
2. README に、通信の有無・vault の外のファイルの扱い・課金やアカウントの要否が書いてあることを確かめる
3. 利用者が https://community.obsidian.md にログインして申請する。`obsidianmd/obsidian-releases` への PR は使わない

## 審査の指摘に対応する

- 結果は `https://community.obsidian.md/plugins/<id>` の Scorecard に出る。版番号が先に変わり、指摘は数分遅れて入れ替わる
- 審査は新しい版を出すたびに自動で行われ、通らないと検索から外れる。重大（high）の指摘は必ず直す
- 審査は、手元より古い版の `eslint-plugin-obsidianmd` で行われることがある。手元で 0 件でも指摘が出たら、その版で確かめる
- README を大きく変えたら、掲載ページの About も古くなっていないか見る。直すのは `https://community.obsidian.md/account/plugins/<id>`（ログインが要る）

## ダウンロード数のバッジ

`stats` ブランチができてから README に足す。先に足すと画像が 404 になる。

```markdown
![Downloads](https://raw.githubusercontent.com/<owner>/<repo>/stats/.github/stats/badge.svg)
```
