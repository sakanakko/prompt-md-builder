import { useEffect, useMemo, useState } from "react";
import {
  Copy,
  FileText,
  RefreshCcw,
  Sparkles,
  Check,
  ClipboardList,
  Download,
  Pencil,
  Save,
  Layers,
  PlusCircle
} from "lucide-react";
import { formatAllMarkdownFiles, generateMarkdownFiles } from "./lib/templates";

const STORAGE_KEY = "prompt-md-builder-v12";

const INITIAL_FORM = {
  templateType: "OS設計用",
  appName: "",
  purpose: "",
  targetUser: "",
  finalOutput: "",
  tone: "初心者向け",
  details: {}
};

const TEMPLATE_OPTIONS = [
  "OS設計用",
  "note記事設計用",
  "画像生成プロンプト用",
  "監査プロンプト用",
  "アパレル企画書用"
];

const TONE_OPTIONS = [
  "初心者向け",
  "実務向け",
  "note記事向け",
  "研究者モード",
  "生活観察エッセイ風"
];

const SAMPLE_FORMS = {
  OS設計用: {
    appName: "AI Article Business Translator OS",
    purpose: "難しいAI記事を、初心者でも使える商売の設計図に変える",
    targetUser: "AI副業を始めたいけど、何を商品化すればいいか分からない人",
    finalOutput: "設計図、取説、監査表、実行プロンプト",
    tone: "初心者向け",
    details: {
      useCase: "AI記事やニュースレターを読んだあと、商売に使える形へ変換する時",
      inputMaterial: "AI記事、ニュースレター、YouTube要約、メモ、Xの投稿",
      ngRules: "抽象論だけで終わること、専門用語が多すぎること、商品案が曖昧なまま終わること"
    }
  },

  note記事設計用: {
    appName: "AI副業note記事設計OS",
    purpose: "AI記事を読んでも商品化できない人に、商売への変換方法を伝える",
    targetUser: "AI副業に興味はあるけど、何を売ればいいか分からない初心者",
    finalOutput: "タイトル案、導入、無料部分、有料部分、CTA、監査表",
    tone: "note記事向け",
    details: {
      readerPain: "AI情報は読んでいるが、自分の商品やサービスに変換できない",
      coreClaim: "AI記事は読むものではなく、商売の設計図に変換する素材である",
      cta: "有料noteを読む、テンプレを使う、メルマガに登録する"
    }
  },

  画像生成プロンプト用: {
    appName: "EC用商品ビジュアル生成プロンプト",
    purpose: "人物写真と商品画像から、SNSやECで使える高品質な商品ビジュアルを作る",
    targetUser: "画像生成に慣れていないアパレル担当者",
    finalOutput: "画像生成プロンプト、構図指定、スタイル指定、NG指定、監査表",
    tone: "実務向け",
    details: {
      subject: "白Tシャツを着たモデル。Tシャツの商品感をしっかり見せる",
      style: "上質なEC広告、自然光、リアル、高精細、清潔感、商品写真寄り",
      composition: "商品が大きく見える正面寄り。スマホでも見やすく、背景より人物とTシャツを優先する",
      negative: "文字化け、商品デザイン変更、手の崩れ、過度な美化、ロゴ追加、服の形の変更"
    }
  },

  監査プロンプト用: {
    appName: "Substack投稿前チェックOS",
    purpose: "投稿前の文章を、読まれるか・自然か・リスクがないかで採点する",
    targetUser: "SNSやnoteに投稿する前に、品質を確認したいクリエイター",
    finalOutput: "100点採点、問題点3つ、最小修正案、投稿OK判定",
    tone: "実務向け",
    details: {
      auditTarget: "Substack投稿文、noteタイトル、画像生成プロンプト、企画書",
      criteria: "読みやすさ、読後反転、生活感、リスク、保存したくなるか",
      passLine: "80点以上は投稿OK、70点台は修正推奨、69点以下は投稿NG"
    }
  },

  アパレル企画書用: {
    appName: "春のカジュアルウェア企画書（架空）",
    purpose: "軽やかな春のカジュアルウェアを小売店向けに提案する",
    targetUser: "小売店バイヤー、EC担当者、企画担当者",
    finalOutput: "企画コンセプト、ターゲット、商品仕様、売場提案、営業トーク、リスク",
    tone: "実務向け",
    details: {
      brand: "サンプルブランドA（架空）",
      product: "軽量ジャケット、イージーパンツ、無地Tシャツ",
      salesFloor: "小売店、EC、春物カジュアル売場",
      materialSpec: "綿混素材、軽量、動きやすさ、洗濯しやすさ",
      sellingPoint: "着回しやすさ、軽い着心地、統一感のある売場づくり"
    }
  }
};

const TEMPLATE_FIELD_GUIDES = {
  OS設計用: {
    appName: {
      label: "作りたいOSの名前",
      help: "まだ名前が決まっていなくてもOKです。ざっくりした名前で大丈夫です。",
      placeholder: "例：AI記事を商売に変えるOS"
    },
    purpose: {
      label: "このOSで何をしたい？",
      help: "「何を入れると、何に変わるか」を書くと使いやすくなります。",
      placeholder: "例：難しいAI記事を、初心者でも使える商売の設計図に変える"
    },
    targetUser: {
      label: "誰のためのOS？",
      help: "使う人を決めると、出力が分かりやすくなります。",
      placeholder: "例：AI副業を始めたいけど、何を作ればいいか分からない人"
    },
    finalOutput: {
      label: "最後に何を出したい？",
      help: "複数書いてOKです。",
      placeholder: "例：設計図、取説、監査表、実行プロンプト"
    },
    extraFields: [
      {
        key: "useCase",
        label: "使う場面",
        help: "このOSをどんな場面で使うかを書きます。",
        placeholder: "例：AI記事を読んだあと、商品化アイデアに変換する時",
        textarea: true
      },
      {
        key: "inputMaterial",
        label: "入力する素材",
        help: "このOSに何を入れるかを書きます。",
        placeholder: "例：AI記事、ニュースレター、YouTube要約、メモ",
        textarea: true
      },
      {
        key: "ngRules",
        label: "避けたいこと",
        help: "出力でやってほしくないことを書きます。",
        placeholder: "例：抽象論だけで終わること、専門用語が多すぎること",
        textarea: true
      }
    ]
  },

  note記事設計用: {
    appName: {
      label: "作りたい記事設計の名前",
      help: "記事シリーズ名や設計OS名を入れます。仮名でOKです。",
      placeholder: "例：AI副業note記事設計OS"
    },
    purpose: {
      label: "この記事で何を伝えたい？",
      help: "読者の何を変えたいかを書くと、記事の軸が強くなります。",
      placeholder: "例：AI記事を読んでも商品化できない人に、商売への変換方法を伝える"
    },
    targetUser: {
      label: "誰に読ませたい？",
      help: "読者の状態を具体的にすると、タイトルや導入が作りやすくなります。",
      placeholder: "例：AI副業に興味はあるけど、何を売ればいいか分からない初心者"
    },
    finalOutput: {
      label: "最後に何を出したい？",
      help: "記事の構成や販売導線まで含めると使いやすくなります。",
      placeholder: "例：タイトル案、導入、無料部分、有料部分、CTA、監査表"
    },
    extraFields: [
      {
        key: "readerPain",
        label: "読者の悩み",
        help: "読者が今どこで止まっているかを書きます。",
        placeholder: "例：AI情報は読んでいるが、自分の商品に変換できない",
        textarea: true
      },
      {
        key: "coreClaim",
        label: "記事の主張",
        help: "この記事で一番伝えたいことを書きます。",
        placeholder: "例：AI記事は読むものではなく、商売の設計図に変換する素材である",
        textarea: true
      },
      {
        key: "cta",
        label: "CTA",
        help: "最後に読者にしてほしい行動を書きます。",
        placeholder: "例：有料noteを読む、メルマガに登録する、テンプレを使う",
        textarea: true
      }
    ]
  },

  画像生成プロンプト用: {
    appName: {
      label: "作りたい画像プロンプトの名前",
      help: "画像生成の用途名を入れます。ざっくりでOKです。",
      placeholder: "例：EC用商品ビジュアル生成プロンプト"
    },
    purpose: {
      label: "どんな画像を作りたい？",
      help: "被写体・目的・雰囲気を書くと、プロンプト化しやすくなります。",
      placeholder: "例：人物写真と商品画像から、SNSやECで使える高品質な商品ビジュアルを作る"
    },
    targetUser: {
      label: "誰のための画像プロンプト？",
      help: "使う人を決めると、説明の細かさやNG指定が決まります。",
      placeholder: "例：画像生成に慣れていないアパレル担当者"
    },
    finalOutput: {
      label: "最後に何を出したい？",
      help: "最終プロンプトだけでなく、NG指定や監査表も入れると安定します。",
      placeholder: "例：画像生成プロンプト、構図指定、スタイル指定、NG指定、監査表"
    },
    extraFields: [
      {
        key: "subject",
        label: "被写体",
        help: "画像の中心に置くものを書きます。",
        placeholder: "例：白Tシャツを着たモデル、無地のパンツ、犬と女性",
        textarea: true
      },
      {
        key: "style",
        label: "スタイル",
        help: "画風・質感・雰囲気を書きます。",
        placeholder: "例：実写風、上質なEC広告、自然光、清潔感、フィルム感",
        textarea: true
      },
      {
        key: "composition",
        label: "構図",
        help: "どの角度・距離・配置で見せたいかを書きます。",
        placeholder: "例：正面寄り、商品が大きく見える、余白広め、スマホで見やすい",
        textarea: true
      },
      {
        key: "negative",
        label: "NG要素",
        help: "画像生成で避けたいことを書きます。",
        placeholder: "例：文字化け、手の崩れ、商品デザイン変更、過度な美化、ロゴ追加",
        textarea: true
      }
    ]
  },

  監査プロンプト用: {
    appName: {
      label: "作りたい監査プロンプトの名前",
      help: "何をチェックする監査なのかが分かる名前にします。",
      placeholder: "例：Substack投稿前チェックOS"
    },
    purpose: {
      label: "何を監査したい？",
      help: "文章・画像・企画・プロンプトなど、チェック対象を書きます。",
      placeholder: "例：投稿前の文章を、読まれるか・自然か・リスクがないかで採点する"
    },
    targetUser: {
      label: "誰のための監査？",
      help: "監査結果を使う人を決めると、改善案の粒度が決まります。",
      placeholder: "例：SNSやnoteに投稿する前に、品質を確認したいクリエイター"
    },
    finalOutput: {
      label: "最後に何を出したい？",
      help: "点数・問題点・最小修正・投稿判定を入れると使いやすいです。",
      placeholder: "例：100点採点、問題点3つ、最小修正案、投稿OK判定"
    },
    extraFields: [
      {
        key: "auditTarget",
        label: "監査対象",
        help: "何をチェックするかを書きます。",
        placeholder: "例：Substack投稿文、noteタイトル、画像生成プロンプト、企画書",
        textarea: true
      },
      {
        key: "criteria",
        label: "評価基準",
        help: "どんな観点で採点するかを書きます。",
        placeholder: "例：読みやすさ、読後反転、生活感、リスク、保存したくなるか",
        textarea: true
      },
      {
        key: "passLine",
        label: "合格ライン",
        help: "何点以上ならOKか、どんな判定にするかを書きます。",
        placeholder: "例：80点以上は投稿OK、70点台は修正推奨、69点以下は投稿NG",
        textarea: true
      }
    ]
  },

  アパレル企画書用: {
    appName: {
      label: "作りたい企画書の名前",
      help: "ブランド名・商品名・企画名を入れます。仮名でOKです。",
      placeholder: "例：春のカジュアルウェア企画書（架空）"
    },
    purpose: {
      label: "この企画書で何を提案したい？",
      help: "商品・売り場・訴求軸を書くと、企画書らしくなります。",
      placeholder: "例：軽やかな春のカジュアルウェアを小売店向けに提案する"
    },
    targetUser: {
      label: "誰に見せる企画書？",
      help: "バイヤー・社内・取引先など、読む人を決めます。",
      placeholder: "例：小売店バイヤー、EC担当者、企画担当者"
    },
    finalOutput: {
      label: "最後に何を出したい？",
      help: "商談に使う要素を入れると実務で使いやすくなります。",
      placeholder: "例：企画コンセプト、ターゲット、商品仕様、売場提案、営業トーク、リスク"
    },
    extraFields: [
      {
        key: "brand",
        label: "ブランド",
        help: "ブランド名や企画元を書きます。",
        placeholder: "例：サンプルブランドA（架空）、カジュアルウェア企画",
        textarea: false
      },
      {
        key: "product",
        label: "商品",
        help: "提案する商品やアイテムを書きます。",
        placeholder: "例：軽量ジャケット、イージーパンツ、Tシャツ、下札",
        textarea: true
      },
      {
        key: "salesFloor",
        label: "売り場",
        help: "どこで売る想定かを書きます。",
        placeholder: "例：小売店、EC、専門店、カジュアル売場",
        textarea: true
      },
      {
        key: "materialSpec",
        label: "素材・仕様",
        help: "素材や仕様の強みを書きます。",
        placeholder: "例：綿混素材、軽量、動きやすさ、洗濯しやすさ",
        textarea: true
      },
      {
        key: "sellingPoint",
        label: "訴求軸",
        help: "買う理由やバイヤーに刺すポイントを書きます。",
        placeholder: "例：着回しやすさ、軽い着心地、統一感のある売場づくり",
        textarea: true
      }
    ]
  }
};

function getFieldGuide(templateType) {
  return TEMPLATE_FIELD_GUIDES[templateType] || TEMPLATE_FIELD_GUIDES["OS設計用"];
}

function normalizeSavedTone(tone) {
  if (TONE_OPTIONS.includes(tone)) return tone;
  // Older versions had one named writing-style option ending in 風.
  // Preserve that selection without keeping the former identifying label.
  if (typeof tone === "string" && tone.endsWith("風")) return "生活観察エッセイ風";
  return INITIAL_FORM.tone;
}

function normalizeForm(form) {
  return {
    ...INITIAL_FORM,
    ...(form || {}),
    tone: normalizeSavedTone(form?.tone),
    details: {
      ...(form?.details || {})
    }
  };
}

function loadSavedState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return {
        form: INITIAL_FORM,
        files: []
      };
    }

    const parsed = JSON.parse(saved);

    return {
      form: normalizeForm(parsed.form),
      files: Array.isArray(parsed.files) ? parsed.files : []
    };
  } catch (error) {
    console.error("保存データの読み込みに失敗しました:", error);

    return {
      form: INITIAL_FORM,
      files: []
    };
  }
}

function Field({ id, label, help, placeholder, value, onChange, textarea = false }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-900">
        {label}
      </label>
      <p className="text-xs leading-relaxed text-slate-500">{help}</p>

      {textarea ? (
        <textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          rows={4}
          className="w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
        />
      ) : (
        <input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
        />
      )}
    </div>
  );
}

function SelectField({ id, label, help, value, onChange, options }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-900">
        {label}
      </label>
      <p className="text-xs leading-relaxed text-slate-500">{help}</p>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
        <ClipboardList className="h-7 w-7 text-slate-500" />
      </div>
      <h2 className="text-lg font-bold text-slate-900">まだmd群はありません</h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
        左のフォームに入力して「md群を作る」を押すと、ここにmd群が表示されます。
      </p>
    </div>
  );
}

function MarkdownCard({
  file,
  onCopy,
  onDownload,
  onChangeContent,
  copied,
  downloaded
}) {
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-100">
            <FileText className="h-5 w-5 text-slate-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">{file.filename}</h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              <Pencil className="h-3.5 w-3.5" />
              このmdは直接編集できます
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onCopy(file.content, file.filename)}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                コピー済み
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                コピー
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onDownload(file)}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {downloaded ? (
              <>
                <Check className="h-4 w-4" />
                保存済み
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                ダウンロード
              </>
            )}
          </button>
        </div>
      </div>

      <textarea
        value={file.content}
        onChange={(event) => onChangeContent(file.filename, event.target.value)}
        spellCheck={false}
        className="min-h-[420px] w-full resize-y border-0 bg-slate-50 px-5 py-4 font-mono text-sm leading-relaxed text-slate-800 outline-none focus:bg-white focus:ring-4 focus:ring-slate-100"
      />
    </section>
  );
}

export default function App() {
  const savedState = useMemo(() => loadSavedState(), []);

  const [form, setForm] = useState(savedState.form);
  const [files, setFiles] = useState(savedState.files);
  const [copiedKey, setCopiedKey] = useState("");
  const [downloadedKey, setDownloadedKey] = useState("");
  const [saveStatus, setSaveStatus] = useState("保存済み");

  const hasGenerated = files.length > 0;
  const fieldGuide = getFieldGuide(form.templateType);

  const allMarkdownText = useMemo(() => {
    return formatAllMarkdownFiles(files);
  }, [files]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          form,
          files
        })
      );

      setSaveStatus("自動保存済み");

      const timer = window.setTimeout(() => {
        setSaveStatus("保存済み");
      }, 1200);

      return () => window.clearTimeout(timer);
    } catch (error) {
      console.error("自動保存に失敗しました:", error);
      setSaveStatus("保存失敗");
    }
  }, [form, files]);

  function updateForm(key, value) {
    setForm((current) => ({
      ...current,
      [key]: value
    }));
  }

  function updateDetail(key, value) {
    setForm((current) => ({
      ...current,
      details: {
        ...(current.details || {}),
        [key]: value
      }
    }));
  }

  function hasDetailDraft() {
    return Object.values(form.details || {}).some((value) => value !== "" && value != null);
  }

  function applySampleInput() {
    const sample = SAMPLE_FORMS[form.templateType];
    if (!sample) return;

    const hasBasicDraft = ["appName", "purpose", "targetUser", "finalOutput"]
      .some((key) => form[key] !== INITIAL_FORM[key]);
    const needsConfirmation = files.length > 0 || hasBasicDraft ||
      hasDetailDraft() || form.tone !== INITIAL_FORM.tone;

    if (needsConfirmation && !window.confirm(
      "現在の入力内容を、選択中テンプレのサンプル入力で上書きします。生成済みのmd群は一度消えます。よろしいですか？"
    )) return;

    setForm({
      ...INITIAL_FORM,
      templateType: form.templateType,
      ...sample
    });
    setFiles([]);
    setCopiedKey("");
    setDownloadedKey("");
  }

  function changeTemplateType(value) {
    if (value === form.templateType) return;
    const warnings = [];
    if (hasDetailDraft()) {
      warnings.push("テンプレ種類を変更すると、現在の専用入力欄の内容が消えます。");
    }
    if (files.length > 0) {
      warnings.push("テンプレ種類を変更します。すでに生成済みのmd群はそのまま残ります。新しいテンプレで作り直す場合は、もう一度「md群を作る」を押してください。");
    }
    if (warnings.length && !window.confirm(warnings.join("\n\n"))) return;

    setForm((current) => ({
      ...current,
      templateType: value,
      details: {}
    }));
  }

  function generateFiles() {
    const generatedFiles = generateMarkdownFiles(form);
    setFiles(generatedFiles);
    setCopiedKey("");
    setDownloadedKey("");
  }

  function updateFileContent(filename, newContent) {
    setFiles((currentFiles) =>
      currentFiles.map((file) => {
        if (file.filename !== filename) {
          return file;
        }

        return {
          ...file,
          content: newContent
        };
      })
    );
  }

  async function copyText(text, key) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);

      window.setTimeout(() => {
        setCopiedKey("");
      }, 1600);
    } catch (error) {
      console.error("Copy failed:", error);
      alert("コピーに失敗しました。ブラウザの権限を確認してください。");
    }
  }

  function downloadText(filename, content) {
    const blob = new Blob([content], {
      type: "text/markdown;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function downloadFile(file) {
    downloadText(file.filename, file.content);
    setDownloadedKey(file.filename);

    window.setTimeout(() => {
      setDownloadedKey("");
    }, 1600);
  }

  function copyAll() {
    if (!files.length) return;
    copyText(allMarkdownText, "all");
  }

  function downloadAll() {
    if (!files.length) return;

    files.forEach((file, index) => {
      window.setTimeout(() => {
        downloadText(file.filename, file.content);
      }, index * 250);
    });

    setDownloadedKey("all");

    window.setTimeout(() => {
      setDownloadedKey("");
    }, 2000);
  }

  function resetAll() {
    const ok = window.confirm(
      "入力内容と生成結果をすべて消します。自動保存された内容も消えます。よろしいですか？"
    );

    if (!ok) {
      return;
    }

    setForm(INITIAL_FORM);
    setFiles([]);
    setCopiedKey("");
    setDownloadedKey("");
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm">
              <Sparkles className="h-4 w-4" />
              Prompt MD Builder v1.2
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm">
              <Save className="h-4 w-4" />
              {saveStatus}
            </div>
          </div>

          <div className="mt-5 max-w-3xl">
             <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
    Prompt MD Builder
  </h1>
  <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
    目的に合わせて入力フォームとmd構成が変わる、プロンプト制作支援ツールです。
    OS設計、note記事、画像生成、監査、アパレル企画書のmd群を作成・編集・保存できます。
  </p>

  <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
    <h2 className="text-sm font-black text-slate-900">使い方</h2>
    <ol className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
      <li>1. テンプレ種類を選ぶ</li>
      <li>2. 作りたいもの・目的・使う人を入力する</li>
      <li>3. 専用入力欄に必要な情報を入れる</li>
      <li>4. 「md群を作る」を押す</li>
      <li>5. 生成されたmdを編集・コピー・ダウンロードする</li>
    </ol>
  </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
          <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6">
            <div className="mb-6">
              <h2 className="text-xl font-black text-slate-950">入力すること</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                テンプレ種類を変えると、追加入力欄も変わります。
              </p>
            </div>

            <div className="space-y-5">
              <SelectField
                id="templateType"
                label="テンプレ種類"
                help="作りたいmd群の種類を選びます。選んだ種類に合わせて入力欄が変わります。"
                value={form.templateType}
                onChange={changeTemplateType}
                options={TEMPLATE_OPTIONS}
              />

              <Field
                id="appName"
                label={fieldGuide.appName.label}
                help={fieldGuide.appName.help}
                placeholder={fieldGuide.appName.placeholder}
                value={form.appName}
                onChange={(value) => updateForm("appName", value)}
              />

              <Field
                id="purpose"
                label={fieldGuide.purpose.label}
                help={fieldGuide.purpose.help}
                placeholder={fieldGuide.purpose.placeholder}
                value={form.purpose}
                onChange={(value) => updateForm("purpose", value)}
                textarea
              />

              <Field
                id="targetUser"
                label={fieldGuide.targetUser.label}
                help={fieldGuide.targetUser.help}
                placeholder={fieldGuide.targetUser.placeholder}
                value={form.targetUser}
                onChange={(value) => updateForm("targetUser", value)}
                textarea
              />

              <Field
                id="finalOutput"
                label={fieldGuide.finalOutput.label}
                help={fieldGuide.finalOutput.help}
                placeholder={fieldGuide.finalOutput.placeholder}
                value={form.finalOutput}
                onChange={(value) => updateForm("finalOutput", value)}
              />

              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <PlusCircle className="h-4 w-4" />
                  専用入力欄
                </div>

                <div className="space-y-5">
                  {fieldGuide.extraFields.map((field) => (
                    <Field
                      key={field.key}
                      id={field.key}
                      label={field.label}
                      help={field.help}
                      placeholder={field.placeholder}
                      value={form.details?.[field.key] || ""}
                      onChange={(value) => updateDetail(field.key, value)}
                      textarea={field.textarea}
                    />
                  ))}
                </div>
              </div>

              <SelectField
                id="tone"
                label="出力の雰囲気"
                help="最初は「初心者向け」がおすすめです。"
                value={form.tone}
                onChange={(value) => updateForm("tone", value)}
                options={TONE_OPTIONS}
              />

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Layers className="h-4 w-4" />
                  現在のテンプレ
                </div>
                <p className="mt-2 text-sm text-slate-600">{form.templateType}</p>
              </div>

              <div className="grid gap-3 pt-2">
  <button
    type="button"
    onClick={applySampleInput}
    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
  >
    <Sparkles className="h-4 w-4" />
    サンプル入力を入れる
  </button>

  <div className="grid gap-3 sm:grid-cols-2">
    <button
      type="button"
      onClick={generateFiles}
      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
    >
      <Sparkles className="h-4 w-4" />
      md群を作る
    </button>

    <button
      type="button"
      onClick={resetAll}
      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
    >
      <RefreshCcw className="h-4 w-4" />
      リセット
    </button>
  </div>
</div>
            </div>
          </aside>

          <section className="space-y-5">
            <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-black text-slate-950">生成結果</h2>
                <p className="mt-1 text-sm text-slate-500">
                  専用入力欄の内容も反映してmd群を生成します。編集・コピー・保存できます。
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyAll}
                  disabled={!hasGenerated}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {copiedKey === "all" ? (
                    <>
                      <Check className="h-4 w-4" />
                      全部コピー済み
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      全部コピー
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={downloadAll}
                  disabled={!hasGenerated}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {downloadedKey === "all" ? (
                    <>
                      <Check className="h-4 w-4" />
                      全md保存済み
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      全mdをダウンロード
                    </>
                  )}
                </button>
              </div>
            </div>

            {!hasGenerated ? (
              <EmptyState />
            ) : (
              <div className="space-y-5">
                {files.map((file) => (
                  <MarkdownCard
                    key={file.filename}
                    file={file}
                    onCopy={copyText}
                    onDownload={downloadFile}
                    onChangeContent={updateFileContent}
                    copied={copiedKey === file.filename}
                    downloaded={downloadedKey === file.filename}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}