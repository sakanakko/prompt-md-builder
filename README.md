# Prompt MD Builder v1.2

Prompt MD Builder は、目的に合わせて入力フォームと Markdown 構成が変わる、プロンプト制作支援ツールです。

OS設計、note記事、画像生成、監査、アパレル企画書などの用途に合わせて、再利用しやすい md群を自動生成できます。

公開URL：

https://prompt-md-builder.vercel.app

---

## これは何？

Prompt MD Builder は、曖昧なアイデアをそのまま完成プロンプトにしようとするのではなく、まず構造化された md群 に分解するためのツールです。

たとえば、次のような作業に使えます。

- 自分専用のAI実行OSを作る
- note記事の設計書を作る
- 画像生成プロンプトを整理する
- 文章や企画の監査プロンプトを作る
- アパレル企画書の構成を作る

---

## できること

- テンプレ種類を選べる
- テンプレごとに入力欄が変わる
- 専用入力欄の内容を md群 に反映できる
- 生成された md を画面上で編集できる
- 各 md をコピーできる
- 全 md をまとめてコピーできる
- 各 md を `.md` ファイルとしてダウンロードできる
- 全 md をまとめてダウンロードできる
- 入力内容と編集済み md をブラウザに自動保存できる

---

## 対応テンプレ

### 1. OS設計用

曖昧なアイデアを、再利用できるAI実行OSに変換します。

主な出力：

- Index.md
- Core.md
- Input.md
- Generate.md
- Output.md
- Run Prompt.md

---

### 2. note記事設計用

記事テーマを、読者に届くnote記事構成に変換します。

主な出力：

- Index.md
- Reader.md
- Title.md
- Structure.md
- Free Part.md
- Paid Part.md
- CTA.md
- Run Prompt.md

---

### 3. 画像生成プロンプト用

作りたい画像の曖昧なイメージを、再現性の高い画像生成プロンプトに変換します。

主な出力：

- Index.md
- Visual Core.md
- Subject.md
- Style.md
- Composition.md
- Negative.md
- Final Prompt.md
- Run Prompt.md

---

### 4. 監査プロンプト用

文章・企画・画像・プロンプトを、基準に沿って採点し改善点を出す監査OSに変換します。

主な出力：

- Index.md
- Criteria.md
- Score.md
- Risk.md
- Minimal Fix.md
- Final Judgment.md
- Run Prompt.md

---

### 5. アパレル企画書用

商品アイデアを、バイヤーや社内に伝わるアパレル企画書構成に変換します。

主な出力：

- Index.md
- Concept.md
- Target.md
- Product.md
- Material.md
- Sales Point.md
- Buyer Talk.md
- Run Prompt.md

---

## 使い方

1. テンプレ種類を選ぶ
2. 作りたいもの・目的・使う人を入力する
3. 専用入力欄に必要な情報を入れる
4. 「md群を作る」を押す
5. 生成された md を必要に応じて編集する
6. コピーまたはダウンロードして使う

---

## 自動保存について

入力内容と編集済み md は、ブラウザの localStorage に保存されます。

そのため、画面を更新しても内容は残ります。

ただし、保存されるのは自分のブラウザ内だけです。
他のユーザーに入力内容が共有されることはありません。

---

## 技術構成

- React
- Vite
- JavaScript
- Tailwind CSS CDN
- Vercel

---

## ローカルで動かす方法

```bash
npm install
npm run dev
```
