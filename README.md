# 探索者の手帳

クトゥルフ神話TRPG 6版向けの、スマートフォン優先コンパニオンWebアプリです。

## できること

- プレイ中の HP / MP / SAN 管理と SANチェック
- 技能判定、アイデア・幸運・知識、任意ダイス
- 探索者シートの作成・複数スロット管理
- 所持品、NPC、手がかりメモ
- ブラウザの localStorage への自動保存
- JSON の書き出し / 読み込み
- ボットキーパーへ貼り付けやすい日本語ログのコピー

初回起動時はサンプル探索者「霧島 玲奈 / 私立探偵」が入っています。

## 開発

```bash
npm install
npm run dev
```

静的ホスティング向けに `base: "./"` を設定しています。

```bash
npm run build
npm run preview
```

iPhone では Safari で開き、「ホーム画面に追加」するとアプリのように使えます。

## GitHub Pages

公開URL: https://dobisuten.github.io/coc6-notebook/

`main` への push で GitHub Actions がビルドし、GitHub Pages にデプロイします。
