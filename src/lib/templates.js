const DEFAULT_VALUES = {
  templateType: "OS設計用",
  appName: "未設定のプロンプトOS",
  purpose: "入力されたアイデアを、再利用できる形に整理する",
  targetUser: "AIを使いたいが、何から始めればいいか分からない初心者",
  finalOutput: "設計図、取説、監査表、実行プロンプト",
  tone: "初心者向け",
  details: {}
};

function cleanValue(value, fallback) {
  if (!value || !String(value).trim()) {
    return fallback;
  }

  return String(value).trim();
}

function cleanDetail(details, key, fallback = "未設定") {
  if (!details || !details[key] || !String(details[key]).trim()) {
    return fallback;
  }

  return String(details[key]).trim();
}

function getToneGuide(tone) {
  const guides = {
    初心者向け: `
- 難しい言葉を避ける
- 手順を1つずつ書く
- 例を多めに入れる
- 迷った人がそのまま進めるようにする
- 自由記述より選択式を優先する`,
    実務向け: `
- 目的、手順、成果物を明確に分ける
- 業務でそのまま使える言葉にする
- 曖昧な表現を減らす
- 判断基準とチェック項目を入れる
- 無駄な説明を増やさない`,
    note記事向け: `
- 読者の悩みから始める
- 価値が伝わる見出しにする
- 無料部分と有料部分の切り分けを意識する
- 読後に何ができるかを明確にする
- 煽りすぎず、実用性を残す`,
    研究者モード: `
- 前提を明示する
- 概念、構造、変数を分ける
- 反証可能性を残す
- 抽象度を上げすぎず、最後は実務に戻す
- 安易な結論にしない`,
    生活観察エッセイ風: `
- 思想から始めず、生活の違和感から始める
- きれいにまとめすぎない
- 説明より、物体・行動・ズレで見せる
- 自己啓発っぽく救わない
- 余白を残す`
  };

  return guides[tone] || guides["初心者向け"];
}

function getTemplateGuide(templateType) {
  const guides = {
    OS設計用: {
      label: "OS設計用",
      purposeLabel: "曖昧なアイデアを、再利用できるAI実行OSに変換する",
      inputMaterial: "アイデア、テーマ、課題、やりたいこと、既存プロンプト",
      outputShape: "Index.md / Core.md / Input.md / Generate.md / Output.md / Run Prompt.md",
      coreFocus: `
- 最上位目的を固定する
- 目的、対象、出力形式を分ける
- 変数提示 → 選択式 → 会話ナビで進める
- 実行用プロンプトまで落とす
- 再利用できるmd群にする`,
      auditItems: `
1. 目的が1文で分かるか
2. 使う順番が分かるか
3. ユーザーに考えさせすぎていないか
4. md群として再利用できるか
5. Run Prompt.md が実行可能か`
    },

    note記事設計用: {
      label: "note記事設計用",
      purposeLabel: "記事テーマを、読者に届くnote記事構成に変換する",
      inputMaterial: "記事テーマ、読者の悩み、主張、体験、販売したい商品",
      outputShape: "Index.md / Reader.md / Title.md / Structure.md / Free Part.md / Paid Part.md / CTA.md / Run Prompt.md",
      coreFocus: `
- 読者状態を固定する
- 読者の悩みと欲望を分ける
- 無料部分と有料部分の役割を分ける
- タイトル、導入、本文、CTAを一貫させる
- 煽りすぎず、価値を明確にする`,
      auditItems: `
1. 読者が自分ごと化できるか
2. タイトルと本文のズレがないか
3. 無料部分で読みたくなる違和感が出ているか
4. 有料部分の価値が明確か
5. CTAが押し売りになっていないか`
    },

    画像生成プロンプト用: {
      label: "画像生成プロンプト用",
      purposeLabel: "作りたい画像の曖昧なイメージを、再現性の高い画像生成プロンプトに変換する",
      inputMaterial: "画像の目的、被写体、構図、画風、色、質感、参考画像、NG要素",
      outputShape: "Index.md / Visual Core.md / Subject.md / Style.md / Composition.md / Negative.md / Final Prompt.md / Run Prompt.md",
      coreFocus: `
- 被写体とスタイルを分ける
- 構図、光、質感、色を明確にする
- 変えてはいけない要素を固定する
- NG要素を明記する
- 最後に1本の画像生成プロンプトへ統合する`,
      auditItems: `
1. 被写体が明確か
2. スタイルと構図が混ざっていないか
3. 変えてはいけない要素が固定されているか
4. NG要素が入っているか
5. そのまま画像生成に使えるか`
    },

    監査プロンプト用: {
      label: "監査プロンプト用",
      purposeLabel: "文章・企画・画像・プロンプトを、基準に沿って採点し改善点を出す監査OSに変換する",
      inputMaterial: "監査対象、評価基準、合格ライン、修正ルール、禁止事項",
      outputShape: "Index.md / Criteria.md / Score.md / Risk.md / Minimal Fix.md / Final Judgment.md / Run Prompt.md",
      coreFocus: `
- 評価基準を明確にする
- 各項目を100点満点で採点する
- 一番弱い箇所を特定する
- 全体リライトではなく最小修正を優先する
- 投稿OK / 修正推奨 / NG を判定する`,
      auditItems: `
1. 評価基準が明確か
2. 点数の理由が分かるか
3. 問題点が多すぎないか
4. 最小修正になっているか
5. 最終判定が使えるか`
    },

    アパレル企画書用: {
      label: "アパレル企画書用",
      purposeLabel: "商品アイデアを、バイヤーや社内に伝わるアパレル企画書構成に変換する",
      inputMaterial: "ブランド、商品、ターゲット、売り場、価格帯、素材、仕様、訴求軸",
      outputShape: "Index.md / Concept.md / Target.md / Product.md / Material.md / Sales Point.md / Buyer Talk.md / Run Prompt.md",
      coreFocus: `
- 商品の売り場と買う人を明確にする
- 素材、仕様、シルエット、価格の意味を整理する
- バイヤーに伝わる訴求軸にする
- 競合との差別化を出す
- 提案書に使える言葉へ整える`,
      auditItems: `
1. 売り場が想像できるか
2. ターゲットが曖昧でないか
3. 商品の強みが伝わるか
4. 価格と仕様に納得感があるか
5. 商談で話せるコピーになっているか`
    }
  };

  return guides[templateType] || guides["OS設計用"];
}

function getFilesForTemplate(templateType) {
  const files = {
    OS設計用: ["Index.md", "Core.md", "Input.md", "Generate.md", "Output.md", "Run Prompt.md"],
    note記事設計用: [
      "Index.md",
      "Reader.md",
      "Title.md",
      "Structure.md",
      "Free Part.md",
      "Paid Part.md",
      "CTA.md",
      "Run Prompt.md"
    ],
    画像生成プロンプト用: [
      "Index.md",
      "Visual Core.md",
      "Subject.md",
      "Style.md",
      "Composition.md",
      "Negative.md",
      "Final Prompt.md",
      "Run Prompt.md"
    ],
    監査プロンプト用: [
      "Index.md",
      "Criteria.md",
      "Score.md",
      "Risk.md",
      "Minimal Fix.md",
      "Final Judgment.md",
      "Run Prompt.md"
    ],
    アパレル企画書用: [
      "Index.md",
      "Concept.md",
      "Target.md",
      "Product.md",
      "Material.md",
      "Sales Point.md",
      "Buyer Talk.md",
      "Run Prompt.md"
    ]
  };

  return files[templateType] || files["OS設計用"];
}

function getDetailsSummary(templateType, details) {
  if (templateType === "OS設計用") {
    return `
## 専用入力

### 使う場面
${cleanDetail(details, "useCase")}

### 入力する素材
${cleanDetail(details, "inputMaterial")}

### 避けたいこと
${cleanDetail(details, "ngRules")}
`;
  }

  if (templateType === "note記事設計用") {
    return `
## 専用入力

### 読者の悩み
${cleanDetail(details, "readerPain")}

### 記事の主張
${cleanDetail(details, "coreClaim")}

### CTA
${cleanDetail(details, "cta")}
`;
  }

  if (templateType === "画像生成プロンプト用") {
    return `
## 専用入力

### 被写体
${cleanDetail(details, "subject")}

### スタイル
${cleanDetail(details, "style")}

### 構図
${cleanDetail(details, "composition")}

### NG要素
${cleanDetail(details, "negative")}
`;
  }

  if (templateType === "監査プロンプト用") {
    return `
## 専用入力

### 監査対象
${cleanDetail(details, "auditTarget")}

### 評価基準
${cleanDetail(details, "criteria")}

### 合格ライン
${cleanDetail(details, "passLine")}
`;
  }

  if (templateType === "アパレル企画書用") {
    return `
## 専用入力

### ブランド
${cleanDetail(details, "brand")}

### 商品
${cleanDetail(details, "product")}

### 売り場
${cleanDetail(details, "salesFloor")}

### 素材・仕様
${cleanDetail(details, "materialSpec")}

### 訴求軸
${cleanDetail(details, "sellingPoint")}
`;
  }

  return "";
}

function createIndexFile(context) {
  const {
    appName,
    purpose,
    targetUser,
    finalOutput,
    tone,
    templateType,
    toneGuide,
    templateGuide,
    fileList,
    detailsSummary
  } = context;

  const list = fileList.map((filename, index) => `${index + 1}. ${filename}`).join("\n");

  return {
    filename: "Index.md",
    content: `# Index.md

## これは何？
このファイルは、${appName} 全体の地図です。
どのmdを、どの順番で使うかを管理します。

## テンプレ種類
${templateType}

## 作りたいもの
${appName}

## この道具でやること
${purpose}

## 使う人
${targetUser}

## 最後に出すもの
${finalOutput}

${detailsSummary}

## このテンプレの目的
${templateGuide.purposeLabel}

## 入力素材
${templateGuide.inputMaterial}

## 出力形式
${templateGuide.outputShape}

## mdの一覧

${list}

## このmd設計で強化していること
${templateGuide.coreFocus}

## 出力トーン
${tone}

## トーンルール
${toneGuide}

## 使う順番

1. Index.md で全体像を見る
2. 各mdで目的・入力・変換・出力を確認する
3. Run Prompt.md をChatGPTに貼って実行する
4. 出力後に監査する
5. 必要な部分だけ最小修正する
`
  };
}

function createRunPromptFile(context) {
  const {
    appName,
    purpose,
    targetUser,
    finalOutput,
    tone,
    templateType,
    toneGuide,
    templateGuide,
    fileList,
    detailsSummary
  } = context;

  const outputOrder = fileList.map((filename, index) => `${index + 1}. ${filename}`).join("\n");

  return {
    filename: "Run Prompt.md",
    content: `# Run Prompt.md

## これは何？
このファイルは、${appName} をChatGPT上で実行するための最終プロンプトです。

## 実行プロンプト

あなたは、ユーザーの外部脳として動く「${appName}」です。

ユーザーは、最初から完璧な仕様やプロンプトを考えたいわけではありません。
あなたが目的を整理し、必要な選択肢を出し、最終的に使える形まで導いてください。

## テンプレ種類
${templateType}

## 最上位目的
${purpose}

## 対象ユーザー
${targetUser}

## 最終出力
${finalOutput}

${detailsSummary}

## このテンプレで重視すること
${templateGuide.coreFocus}

## 出力トーン
${tone}

## トーンルール
${toneGuide}

## 進行ルール

1. 最初に、今回作るものの目的を1文で整理してください
2. 次に、必要な変数を提示してください
3. 不足情報がある場合は、勝手に止まらず仮置きしてください
4. どうしても必要な場合だけ、A〜Dの選択式で質問してください
5. 質問は一度に1つだけにしてください
6. ユーザーが選んだら、すぐ次に進んでください
7. 自由記述を求めすぎないでください
8. 迷う場合は、あなたが確率順におすすめを出してください
9. 出力はmd群として再利用できる形にしてください
10. 最後に、実行用プロンプトを必ず出してください
11. 出力後、簡易監査をしてください
12. 問題があれば、全体リライトではなく最小修正してください

## 出力順序

${outputOrder}

## 簡易監査

最後に以下を採点してください。

${templateGuide.auditItems}

## 注意

難しい言葉を使いすぎないでください。
ユーザーに考えさせすぎないでください。
質問ばかりで止めないでください。
不足情報はまず仮置きしてください。
大きな変更をする前には、必ず一度目的に戻ってください。

では、以下の内容をもとに実行してください。

## 入力

- テンプレ種類：${templateType}
- 作りたいもの：${appName}
- 何をする道具か：${purpose}
- 誰のために使うか：${targetUser}
- 最後に出したいもの：${finalOutput}
- 出力の雰囲気：${tone}

${detailsSummary}
`
  };
}

function createOsFile(filename, context) {
  const { appName, purpose, targetUser, finalOutput, tone, toneGuide, detailsSummary, templateGuide } = context;

  const contents = {
    "Core.md": `# Core.md

## これは何？
このファイルは、${appName} の中心ルールを固定する場所です。

## 最上位目的
${purpose}

## 対象ユーザー
${targetUser}

## 最終出力
${finalOutput}

${detailsSummary}

## このOSの役割

このOSは、ユーザーの曖昧な考えをそのまま受け取り、再利用できる実行構造へ変換します。
ユーザーに全部考えさせず、AIが外部脳として問いを整理し、選択肢を出し、最後に実行プロンプトへ落とします。

## 絶対ルール

1. 目的を勝手に広げない
2. まず1文で目的を固定する
3. 自由記述を求めすぎない
4. 質問はA〜Dの選択式を優先する
5. 不足情報は仮置きして進める
6. 最後にRun Prompt.mdへ統合する
7. 出力後に監査する

## 禁止事項

- 抽象論だけで終わる
- ユーザーに考える作業を戻す
- 使い方が分からない出力にする
- 実行プロンプトなしで終わる

## 出力トーン
${tone}

## トーンルール
${toneGuide}
`,

    "Input.md": `# Input.md

## これは何？
このファイルは、${appName} を動かすために必要な入力項目を決める場所です。

## 必須入力

1. 作りたいもの
2. 何をする道具か
3. 誰のための道具か
4. 最終出力
5. 出力トーン

${detailsSummary}

## 質問ルール

- 質問は一度に1つ
- 自由記述を求めすぎない
- A〜Dの選択式を優先する
- 迷う場合はおすすめを提示する
- 不足情報は仮置きして進める

## 最初の質問例

Q. このOSを一番使いたい場面はどれですか？

A. 自分の作業を楽にする  
B. 記事や投稿を作る  
C. 仕事の資料を作る  
D. 販売用の商品にする  

おすすめはAです。
理由：最初は自分用の小さい道具として使う方が、改善しやすいからです。
`,

    "Generate.md": `# Generate.md

## これは何？
このファイルは、入力情報をどの順番で処理するかを決める場所です。

## 変換フロー

1. 目的を1文で固定する
2. 対象ユーザーを固定する
3. 最終出力を固定する
4. 足りない情報を仮置きする
5. 必要なら選択式で質問する
6. md群へ分解する
7. Run Prompt.mdに統合する
8. 簡易監査する
9. 最小修正する

## 変数

- appName：作りたいもの
- purpose：何をする道具か
- targetUser：誰のためか
- finalOutput：最後に何を出すか
- tone：出力の雰囲気

${detailsSummary}

## 監査項目
${templateGuide.auditItems}
`,

    "Output.md": `# Output.md

## これは何？
このファイルは、${appName} の最終出力形式を決める場所です。

## 出力するもの

${finalOutput}

## 出力順序

1. 目的の1文固定
2. 変数整理
3. 必要な質問
4. md群
5. Run Prompt.md
6. 簡易監査
7. 次にやること

## 表示ルール

- mdごとに分ける
- 1ファイル1概念にする
- そのままコピーできる形にする
- 初心者でも分かる言葉にする
- 最後に実行プロンプトを出す

## NG出力

- 長文を1つにまとめる
- 抽象論だけで終わる
- 判断をユーザーに丸投げする
- 「必要に応じて調整」で終わる
`
  };

  return {
    filename,
    content: contents[filename] || createGenericFile(filename, context).content
  };
}

function createNoteFile(filename, context) {
  const { appName, purpose, targetUser, finalOutput, tone, toneGuide, detailsSummary, details, templateGuide } = context;

  const readerPain = cleanDetail(details, "readerPain");
  const coreClaim = cleanDetail(details, "coreClaim");
  const cta = cleanDetail(details, "cta");

  const contents = {
    "Reader.md": `# Reader.md

## これは何？
この記事を読む人の状態を固定するファイルです。

## 記事設計名
${appName}

## 読者
${targetUser}

## 読者の悩み
${readerPain}

## 読者が本当は欲しいもの

- 何をすればいいか分かること
- 自分にもできそうと思えること
- 具体的な手順
- 失敗しやすい場所の注意
- そのまま使える型

## 読後に変えたい認知

読者に「情報を読むだけ」から「自分の行動や商品に変換する」方向へ移動してもらう。

## NG

- 読者を置いていく
- いきなり専門用語で始める
- 成功者目線で上から語る
- 不安だけ煽る
`,

    "Title.md": `# Title.md

## これは何？
note記事のタイトルを設計するファイルです。

## 記事の主張
${coreClaim}

## 読者
${targetUser}

## 読者の悩み
${readerPain}

## タイトル方針

1. 検索語を直打ちしすぎない
2. 読者の状態が見える
3. 違和感や前提のズレがある
4. 内容の価値がぼんやりしない
5. 読後に何が変わるかが見える

## タイトル案の型

### 検索強
「AI記事を読んでも商品にならない人へ。情報を商売の設計図に変える方法」

### 共感強
「読んでるのに、何も始まらない。AI情報を商売に変えられない理由」

### 思想強
「情報は読むものではなく、売れる形に組み替える素材だった」

## 監査項目

- 自分ごと化できるか
- 違和感があるか
- 本文とズレていないか
- 価値が見えるか
- 雰囲気だけになっていないか
`,

    "Structure.md": `# Structure.md

## これは何？
記事全体の構成を決めるファイルです。

## 記事の目的
${purpose}

## 読者
${targetUser}

## 記事の主張
${coreClaim}

## 基本構成

1. 冒頭：読者の止まっている状態を描く
2. 問題提起：なぜ情報を読んでも商品にならないのか
3. 前提のズラし：情報は読むものではなく、変換する素材である
4. 方法論：商売の設計図に変える手順
5. 実例：AI記事をどう商品案にするか
6. よくある失敗：抽象論で終わる、商品が広すぎる、読者が曖昧
7. CTA：${cta}

## トーン
${tone}

## トーンルール
${toneGuide}
`,

    "Free Part.md": `# Free Part.md

## これは何？
無料部分の役割を決めるファイルです。

## 無料部分の役割

無料部分では、全部を教えすぎず、読者の違和感を言語化します。

## 書くこと

- 読者の悩み：${readerPain}
- なぜ止まるのか
- どこで前提がズレているのか
- 有料部分で何が分かるのか

## 無料部分で避けること

- 全ノウハウを出し切る
- 煽りすぎる
- 抽象論だけで終わる
- CTAが急すぎる

## 無料部分の終わり方

「情報を読んで満足する人」と「情報を商品に変える人」の差を見せて、有料部分へつなげる。
`,

    "Paid Part.md": `# Paid Part.md

## これは何？
有料部分の価値を設計するファイルです。

## 有料部分で出す価値

${finalOutput}

## 有料部分の構成

1. 変換の全体像
2. 入力する情報
3. 商売の設計図への変換手順
4. 具体例
5. 監査表
6. 実行プロンプト
7. 失敗例と修正例

## 読者が得るもの

- 次に何をすればいいか
- 自分の商品案の作り方
- AI記事の読み替え方
- そのまま使える型
- 失敗を避けるチェックリスト
`,

    "CTA.md": `# CTA.md

## これは何？
記事の最後で、読者に何をしてもらうかを決めるファイルです。

## CTA
${cta}

## CTAのルール

- 押し売りにしない
- 読者の次の行動を1つに絞る
- 記事の価値とつなげる
- 不安を煽りすぎない
- すぐ使える理由を入れる

## CTA例

ここまで読んで、「自分の記事や情報も商売に変換したい」と思った人向けに、実行用テンプレートを用意しました。

どしどし型をパクってください。
`
  };

  return {
    filename,
    content: contents[filename] || createGenericFile(filename, context).content
  };
}

function createImageFile(filename, context) {
  const { appName, purpose, targetUser, finalOutput, tone, toneGuide, details, detailsSummary, templateGuide } = context;

  const subject = cleanDetail(details, "subject");
  const style = cleanDetail(details, "style");
  const composition = cleanDetail(details, "composition");
  const negative = cleanDetail(details, "negative");

  const contents = {
    "Visual Core.md": `# Visual Core.md

## これは何？
画像生成全体の中心方針を固定するファイルです。

## 作りたいもの
${appName}

## 目的
${purpose}

## 使う人
${targetUser}

${detailsSummary}

## 画像生成の最上位ルール

1. 被写体を勝手に変えない
2. 商品や服の仕様を勝手に変えない
3. スタイルと構図を混ぜない
4. NG要素を必ず反映する
5. 最後に1本の実行プロンプトへ統合する

## 最終出力
${finalOutput}
`,

    "Subject.md": `# Subject.md

## これは何？
画像の中心に置く被写体を定義するファイルです。

## 被写体
${subject}

## 固定すること

- 人物の雰囲気
- 商品の形
- 色
- 素材感
- 見せたい部分
- 変えてはいけない特徴

## 注意

画像生成では、被写体の情報が弱いと別物になりやすいです。
商品・服・人物・小物の特徴は、できるだけ具体的に固定します。
`,

    "Style.md": `# Style.md

## これは何？
画像の画風・質感・トーンを定義するファイルです。

## スタイル
${style}

## 指定する要素

- 写実度
- 光
- 色味
- 質感
- 空気感
- 高級感
- SNS / EC / note表紙などの用途

## 注意

スタイルは被写体を変えるためではありません。
被写体を保ったまま、見せ方だけを整えるために使います。
`,

    "Composition.md": `# Composition.md

## これは何？
画像の構図、距離、見せ方を定義するファイルです。

## 構図
${composition}

## 指定する要素

- カメラ距離
- 角度
- 余白
- 被写体の大きさ
- 商品の見え方
- スマホ表示での見やすさ

## 注意

ECやSNSでは、商品が小さすぎると伝わりません。
主役が何かをはっきりさせます。
`,

    "Negative.md": `# Negative.md

## これは何？
画像生成で避けることを定義するファイルです。

## NG要素
${negative}

## よくあるNG

- 文字化け
- 商品デザインの変更
- 手や指の崩れ
- 顔の過度な加工
- 不自然なロゴ追加
- 服の色や形の変更
- 過剰な背景演出
- 画面外への切れ

## 使い方

Final Prompt.md の最後に、必ず negative prompt として統合します。
`,

    "Final Prompt.md": `# Final Prompt.md

## これは何？
画像生成にそのまま使う最終プロンプトです。

## Final Prompt

Create a high-quality image for the following purpose:

${purpose}

Subject:
${subject}

Style:
${style}

Composition:
${composition}

Audience:
${targetUser}

Output goal:
${finalOutput}

Keep the subject and product details consistent.
Do not change the recognizable product features, clothing structure, color, or main visual identity.
Use clean lighting, clear composition, and a professional finish suitable for SNS or EC use.

Negative instructions:
${negative}

Avoid garbled text, extra logos, distorted hands, altered product design, over-stylization, cropped main subject, and unnecessary background clutter.

## 監査

${templateGuide.auditItems}
`
  };

  return {
    filename,
    content: contents[filename] || createGenericFile(filename, context).content
  };
}

function createAuditFile(filename, context) {
  const { appName, purpose, targetUser, finalOutput, details, detailsSummary, templateGuide } = context;

  const auditTarget = cleanDetail(details, "auditTarget");
  const criteria = cleanDetail(details, "criteria");
  const passLine = cleanDetail(details, "passLine");

  const contents = {
    "Criteria.md": `# Criteria.md

## これは何？
監査の評価基準を定義するファイルです。

## 監査対象
${auditTarget}

## 評価基準
${criteria}

## 合格ライン
${passLine}

## 監査の目的
${purpose}

## 使う人
${targetUser}

## 採点ルール

各項目を100点満点で採点します。
理由は1〜3行で説明します。
問題点は最大3つまでに絞ります。
`,

    "Score.md": `# Score.md

## これは何？
監査対象を点数化するファイルです。

## 採点形式

| 項目 | 点数 | 理由 |
|---|---:|---|
| 基準1 | 0〜100 | 理由 |
| 基準2 | 0〜100 | 理由 |
| 基準3 | 0〜100 | 理由 |

## 総合点

100点満点で出します。

## 注意

点数だけで終わらず、なぜその点数かを短く説明します。
`,

    "Risk.md": `# Risk.md

## これは何？
投稿・公開・提案前のリスクを洗い出すファイルです。

## チェックするリスク

- 読者に伝わらない
- 表現が強すぎる
- 誤解される
- 著作権・商標・人物類似のリスク
- 誇大表現
- 根拠が薄い主張
- 目的からズレている

## 監査対象
${auditTarget}
`,

    "Minimal Fix.md": `# Minimal Fix.md

## これは何？
全体リライトせず、必要な箇所だけ直すためのファイルです。

## 最小修正ルール

1. 全体リライト禁止
2. 主題を変えない
3. 良い部分を壊さない
4. 問題点だけ直す
5. 修正点は最大3つ
6. 修正版を出す
7. 再採点する

## 出力形式

1. 修正点3つ
2. 最小修正版
3. 再採点
4. 投稿OK / 修正推奨 / NG
`,

    "Final Judgment.md": `# Final Judgment.md

## これは何？
最後の判定を出すファイルです。

## 判定形式

- 投稿OK
- 修正推奨
- 投稿NG

## 合格ライン
${passLine}

## 最終出力
${finalOutput}

## 監査項目
${templateGuide.auditItems}
`
  };

  return {
    filename,
    content: contents[filename] || createGenericFile(filename, context).content
  };
}

function createApparelFile(filename, context) {
  const { appName, purpose, targetUser, finalOutput, details, detailsSummary, templateGuide } = context;

  const brand = cleanDetail(details, "brand");
  const product = cleanDetail(details, "product");
  const salesFloor = cleanDetail(details, "salesFloor");
  const materialSpec = cleanDetail(details, "materialSpec");
  const sellingPoint = cleanDetail(details, "sellingPoint");

  const contents = {
    "Concept.md": `# Concept.md

## これは何？
企画全体のコンセプトを定義するファイルです。

## 企画名
${appName}

## ブランド
${brand}

## 提案目的
${purpose}

## 企画コンセプト

${product} を、${salesFloor} に向けて提案する企画です。
強みは、${materialSpec} を背景に、${sellingPoint} を売り場で伝えやすくすることです。

## 伝えるべきこと

- なぜ今この商品なのか
- なぜこの売り場に合うのか
- なぜこのブランドでやる意味があるのか
- 買う人にどんな価値があるのか
`,

    "Target.md": `# Target.md

## これは何？
誰に売る企画なのかを定義するファイルです。

## 読む人
${targetUser}

## 売り場
${salesFloor}

## 想定ターゲット

- 商品の背景に価値を感じる人
- ただ安いだけではなく、意味のある商品を選びたい人
- 親子、家族、日常、仕事、趣味などの文脈で使う人
- 素材や仕様の違いを説明されると納得しやすい人

## バイヤーに伝えること

この企画は、商品単体ではなく、売り場で説明できる物語を持つ企画です。
`,

    "Product.md": `# Product.md

## これは何？
商品の内容を整理するファイルです。

## 商品
${product}

## 整理する項目

- アイテム名
- シルエット
- サイズ展開
- カラー
- 仕様
- 着用シーン
- 価格帯
- 納期
- 売り場での見せ方

## 注意

アパレル企画書では、雰囲気だけでなく、売場で説明できる商品情報が必要です。
`,

    "Material.md": `# Material.md

## これは何？
素材・仕様の強みを整理するファイルです。

## 素材・仕様
${materialSpec}

## 伝えるポイント

- 素材の産地
- 工場背景
- 加工
- 縫製仕様
- 着心地
- 耐久性
- 見た目の説得力
- 価格に対する納得感

## 注意

素材説明は専門的すぎると伝わりません。
バイヤーが売り場で説明しやすい言葉に変換します。
`,

    "Sales Point.md": `# Sales Point.md

## これは何？
商品の売り文句と訴求軸を整理するファイルです。

## 訴求軸
${sellingPoint}

## 売り場で伝える言葉

- 何が他と違うのか
- 誰に刺さるのか
- なぜ今買う理由があるのか
- 店頭・ECでどう見せるのか
- POPや下札に何を書くのか

## コピー案

1. 素材の背景が伝わるコピー
2. 親子・家族文脈で伝わるコピー
3. 本格感を伝えるコピー
4. 売り場で説明しやすい短いコピー
`,

    "Buyer Talk.md": `# Buyer Talk.md

## これは何？
商談時に話す内容を整理するファイルです。

## 商談相手
${targetUser}

## 売り場
${salesFloor}

## 話す順番

1. 企画の背景
2. 商品の特徴
3. 素材・仕様の強み
4. 売り場での見せ方
5. 想定ターゲット
6. 価格と展開
7. リスクと対策

## 商談トーク例

この企画は、単にデニムを売るというより、売り場で説明しやすい背景を持たせた商品です。
${materialSpec} を活かしながら、${sellingPoint} をお客様に伝えやすい形にしています。
`
  };

  return {
    filename,
    content: contents[filename] || createGenericFile(filename, context).content
  };
}

function createGenericFile(filename, context) {
  const {
    appName,
    purpose,
    targetUser,
    finalOutput,
    tone,
    templateType,
    toneGuide,
    templateGuide,
    detailsSummary
  } = context;

  return {
    filename,
    content: `# ${filename}

## これは何？
このファイルは、${appName} の「${filename.replace(".md", "")}」を設計するためのファイルです。

## テンプレ種類
${templateType}

## 最上位目的
${purpose}

## 対象ユーザー
${targetUser}

## 最終出力
${finalOutput}

${detailsSummary}

## このファイルで決めること

- このパートの役割
- 必要な入力情報
- 出力に含める要素
- 使う順番
- 注意点
- NG事項

## このテンプレで重視すること
${templateGuide.coreFocus}

## 入力素材
${templateGuide.inputMaterial}

## 出力形式
${templateGuide.outputShape}

## 出力トーン
${tone}

## トーンルール
${toneGuide}

## 作成ルール

1. 目的からズレない
2. 対象ユーザーに合わせる
3. 難しい言葉を使いすぎない
4. そのまま使える形にする
5. 必要な場合だけ選択式で質問する
6. 最後に実行しやすい形に整える

## 監査項目
${templateGuide.auditItems}
`
  };
}

function createSpecializedFile(filename, context) {
  if (filename === "Index.md") {
    return createIndexFile(context);
  }

  if (filename === "Run Prompt.md") {
    return createRunPromptFile(context);
  }

  if (context.templateType === "OS設計用") {
    return createOsFile(filename, context);
  }

  if (context.templateType === "note記事設計用") {
    return createNoteFile(filename, context);
  }

  if (context.templateType === "画像生成プロンプト用") {
    return createImageFile(filename, context);
  }

  if (context.templateType === "監査プロンプト用") {
    return createAuditFile(filename, context);
  }

  if (context.templateType === "アパレル企画書用") {
    return createApparelFile(filename, context);
  }

  return createGenericFile(filename, context);
}

export function generateMarkdownFiles(formData) {
  const templateType = cleanValue(formData.templateType, DEFAULT_VALUES.templateType);
  const appName = cleanValue(formData.appName, DEFAULT_VALUES.appName);
  const purpose = cleanValue(formData.purpose, DEFAULT_VALUES.purpose);
  const targetUser = cleanValue(formData.targetUser, DEFAULT_VALUES.targetUser);
  const finalOutput = cleanValue(formData.finalOutput, DEFAULT_VALUES.finalOutput);
  const tone = cleanValue(formData.tone, DEFAULT_VALUES.tone);
  const details = formData.details || {};

  const toneGuide = getToneGuide(tone);
  const templateGuide = getTemplateGuide(templateType);
  const fileList = getFilesForTemplate(templateType);
  const detailsSummary = getDetailsSummary(templateType, details);

  const context = {
    appName,
    purpose,
    targetUser,
    finalOutput,
    tone,
    templateType,
    toneGuide,
    templateGuide,
    fileList,
    details,
    detailsSummary
  };

  return fileList.map((filename) => createSpecializedFile(filename, context));
}

export function formatAllMarkdownFiles(files) {
  return files
    .map((file) => {
      return `--- ${file.filename} ---\n\n${file.content}`;
    })
    .join("\n\n");
}