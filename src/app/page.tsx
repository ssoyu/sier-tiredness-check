"use client";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Choice = { label: string; score: number };
type Question = { id: number; text: string; choices: Choice[] };

const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "定例会議の時間になりました。あなたの行動は？",
    choices: [
      { label: "✅ 前向きに参加", score: 0 },
      { label: "😐 必要だから仕方なく", score: 1 },
      { label: "🙄 内職しながら参加", score: 2 },
      { label: "📡 回線不安定でログインしない", score: 3 },
    ],
  },
  {
    id: 2,
    text: "Excel進捗表が送られてきたときの反応は？",
    choices: [
      { label: "📝 すぐ更新", score: 0 },
      { label: "⏰ 翌日に回す", score: 1 },
      { label: "📋 コピペで形だけ更新", score: 2 },
      { label: "🤖 マクロで自動化済み", score: 3 },
    ],
  },
  {
    id: 3,
    text: "顧客から「仕様変更お願いします」と言われたら？",
    choices: [
      { label: "🙇 丁寧に調整", score: 0 },
      { label: "💰 一応見積り作る", score: 1 },
      { label: "😩 心の中で「またかよ」", score: 2 },
      { label: "😅 表は笑顔・裏でSlack愚痴大会", score: 3 },
    ],
  },
  {
    id: 4,
    text: "上司から「急ぎで資料作って」と頼まれたら？",
    choices: [
      { label: "⚡ すぐ作り始める", score: 0 },
      { label: "📂 既存資料を流用", score: 1 },
      { label: "🤖 AIに下書きを頼む", score: 2 },
      { label: "💤 「今日は残業コース…」とため息", score: 3 },
    ],
  },
  {
    id: 5,
    text: "ベンダーが「納期守れません」と連絡！",
    choices: [
      { label: "📅 全体スケジュールを引き直す", score: 0 },
      { label: "💪 一部を自分でカバー", score: 1 },
      { label: "🧑‍🤝‍🧑 別ベンダーを巻き込む", score: 2 },
      { label: "📨 「上に報告します」で終了", score: 3 },
    ],
  },
  {
    id: 6,
    text: "新しいFW導入の話題が出たら？",
    choices: [
      { label: "🔍 ワクワクして調べる", score: 0 },
      { label: "😐 必要ならやる", score: 1 },
      { label: "😵 「また学習コストか…」", score: 2 },
      { label: "💾 「VB6最高」って言っちゃう", score: 3 },
    ],
  },
  {
    id: 7,
    text: "休日の過ごし方は？",
    choices: [
      { label: "🎨 趣味でリフレッシュ", score: 0 },
      { label: "🛌 寝て体力回復", score: 1 },
      { label: "💻 休日出勤 or 資格勉強", score: 2 },
      { label: "🍺 飲み会で会社の悪口を放流", score: 3 },
    ],
  },
  {
    id: 8,
    text: "障害が発生。第一反応は？",
    choices: [
      { label: "🔧 落ち着いて調査", score: 0 },
      { label: "🔄 とりあえず再起動", score: 1 },
      { label: "🤢 顧客対応がよぎって胃が痛い", score: 2 },
      { label: "📞 「また土曜呼び出しか…」", score: 3 },
    ],
  },
  {
    id: 9,
    text: "転職サイトからのスカウト、どうしてる？",
    choices: [
      { label: "🗑️ 開かず削除", score: 0 },
      { label: "👀 一応目を通す", score: 1 },
      { label: "⭐ 気になる求人を保存", score: 2 },
      { label: "📱 毎日チェックが日課", score: 3 },
    ],
  },
  {
    id: 10,
    text: "明日の朝会、あなたの心の準備は？",
    choices: [
      { label: "💪 元気に報告できる", score: 0 },
      { label: "😐 無難にやり過ごす", score: 1 },
      { label: "😴 「昨日と同じでいいや」", score: 2 },
      { label: "😵 「またか…」とすでに疲弊", score: 3 },
    ],
  },
];

const LEVEL = [
  {
    range: [0, 9],
    name: "🌱 フレッシュマン",
    pct: 10,
    tone: "good",
    advice:
      "今のうちに良い習慣を固めよう。新技術キャッチアップを楽しめる時期です。",
  },
  {
    range: [10, 17],
    name: "⚔️ ベテラン戦士",
    pct: 50,
    tone: "warn",
    advice: "慣れで回せるが無理は禁物。タスク見直しと自動化で余裕を作ろう。",
  },
  {
    range: [18, 24],
    name: "😵 闇堕ち寸前",
    pct: 80,
    tone: "bad",
    advice: "負荷高め。会議の断捨離・権限移譲・睡眠の最適化を。",
  },
  {
    range: [25, 30],
    name: "🏃‍♂️ 転職サイト常駐型",
    pct: 100,
    tone: "bad",
    advice: "赤信号。環境を変える検討を。関心があれば関連記事へ。",
  },
] as const;

function judge(total: number) {
  for (const lv of LEVEL) {
    const [min, max] = lv.range;
    if (total >= min && total <= max) return lv;
  }
  return LEVEL[LEVEL.length - 1];
}

export default function Page() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentQ, setCurrentQ] = useState(0);
  const [done, setDone] = useState(false);

  const total = useMemo(
    () => Object.values(answers).reduce((a, b) => a + b, 0),
    [answers]
  );
  const result = useMemo(() => judge(total), [total]);

  const shareText = `SIer疲れ度診断：${result.pct}%（${result.name}） / 合計${total}点`;
  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : "https://example.com";
  const tweet = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(shareUrl)}&hashtags=SIer疲れ度診断`;

  // ✅ 結果画面
  if (done) {
    return (
      <motion.section
        className="max-w-2xl mx-auto w-full bg-gradient-to-br from-indigo-600 to-purple-700 text-white rounded-3xl shadow-2xl p-10 text-center"
        role="status"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <h2 className="text-4xl font-extrabold mb-4 drop-shadow-lg">
          あなたの結果は…
        </h2>
        <div className="text-7xl font-extrabold mb-2">{result.pct}%</div>
        <div className="text-2xl font-semibold mb-6">{result.name}</div>
        <div className="w-full h-4 bg-white/20 rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-white"
            style={{ width: `${result.pct}%` }}
          />
        </div>
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-8 text-left">
          <h3 className="text-lg font-bold mb-2">💡 アドバイス</h3>
          <p className="leading-relaxed">{result.advice}</p>
        </div>
        <div className="flex gap-4 justify-center">
          <a
            className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-3 rounded-full font-bold shadow-md"
            href={tweet}
            target="_blank"
            rel="noopener noreferrer"
          >
            Xでシェア
          </a>
          <button
            className="bg-pink-500 hover:bg-pink-600 text-white px-5 py-3 rounded-full font-bold shadow-md"
            onClick={() => {
              setAnswers({});
              setCurrentQ(0);
              setDone(false);
            }}
          >
            もう一度診断
          </button>
        </div>
        <p className="text-xs mt-6 opacity-70">
          ※本診断はジョーク要素を含みます。ご視聴ありがとうございました！
        </p>
      </motion.section>
    );
  }

  // ✅ イントロカード
  if (currentQ === 0) {
    return (
      <motion.section
        key="intro"
        className="max-w-2xl mx-auto w-full bg-gradient-to-br from-indigo-600 to-purple-700 text-white rounded-3xl shadow-2xl p-10 text-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-extrabold mb-4">SIer疲れ度診断</h1>
        <p className="mb-6 text-lg">
          10問に答えると、あなたのSIer疲れ度を診断します。
          <br />
          SIerあるあるを楽しみながら、今の自分の状態をチェックしましょう！
        </p>
        <button
          className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-full font-bold shadow-md"
          onClick={() => setCurrentQ(1)}
        >
          スタート ▶
        </button>
      </motion.section>
    );
  }

  // ✅ 質問カード
  const q = QUESTIONS[currentQ - 1]; // currentQ=1 のとき Q1を表示
  const selected = answers[q.id];

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={q.id}
        className="max-w-2xl mx-auto w-full"
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        transition={{ duration: 0.4 }}
      >
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white rounded-3xl shadow-2xl p-6">
          <div className="flex items-center mb-4">
            <span className="bg-white/20 text-sm font-bold px-3 py-1 rounded-full mr-3">
              Q{q.id} / {QUESTIONS.length}
            </span>
            <h2 className="text-lg font-semibold">{q.text}</h2>
          </div>
          <div className="grid gap-3 mt-4">
            {q.choices.map((c, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className={`w-full text-left px-4 py-3 rounded-xl border transition
                  ${
                    selected === c.score
                      ? "bg-white text-indigo-700 font-bold shadow-lg"
                      : "bg-white/10 border-white/20 hover:bg-white/20"
                  }`}
                onClick={() =>
                  setAnswers((prev) => ({ ...prev, [q.id]: c.score }))
                }
              >
                {c.label}
              </motion.button>
            ))}
          </div>
          <div className="flex justify-between mt-6">
            {currentQ > 1 && (
              <button
                className="btn bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg"
                onClick={() => setCurrentQ(currentQ - 1)}
              >
                戻る
              </button>
            )}
            {currentQ < QUESTIONS.length ? (
              <button
                className="btn bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg"
                disabled={selected === undefined}
                onClick={() => setCurrentQ(currentQ + 1)}
              >
                次へ
              </button>
            ) : (
              <button
                className="btn bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
                disabled={selected === undefined}
                onClick={() => setDone(true)}
              >
                結果を見る
              </button>
            )}
          </div>
        </div>
      </motion.section>
    </AnimatePresence>
  );
}
