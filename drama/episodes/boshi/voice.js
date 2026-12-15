// 母子手帳 の声（標準語）。ドラマ専用キーで Gemini 3.8 Flash TTS を使う
// ナオ（心の声・口に出すセリフ）は同じ声。書きこみ（アプリの記録の読み上げ）はヨシエと同じ声で、感情を消してやさしく。子ども（こはる）は child で少し高くする
export const STD = 'あなたはテレビドラマの俳優です。標準語（東京式アクセント）の自然な話し方で、実際のドラマのセリフとして演じてください。方言は使わないでください。';
export const TTS_MODEL = 'gemini-3.8-flash-tts';
export const TTS_FALLBACK = []; // 声が混ざらないよう同じモデルだけで作る
export const PACE = 'テンポよく、間を詰めて。読点で長く止まらない。ショートドラマの速さで、言葉ははっきりと。';
const m = TTS_MODEL;
export const VOICES = {
  N: { name: '', voice: 'Kore', style: STD + '36歳の女性。3歳の娘の母親。自分の身に起きたことを語る心の声。落ち着いた声に、不安と緊張をにじませる。' + PACE, model: m },
  NO: { name: 'ナオ', voice: 'Kore', style: STD + '36歳の女性。3歳の娘の母親。動揺をおさえて、小さな声で話す。' + PACE, model: m },
  BK: { name: '記録', voice: 'Gacrux', style: STD + '60代の女性。アプリに書かれた育児の記録を読み上げる声。感情を消して、静かに、やさしく、ささやくように。' + PACE, model: m },
  RY: { name: 'リョウ', voice: 'Iapetus', style: STD + '38歳の男性。ナオの夫。穏やかでやさしいが、隠しごとが下手。' + PACE, model: m },
  KO: { name: 'こはる', voice: 'Leda', style: STD + '3歳の女の子。保育園の年少。無邪気で、舌足らずな話し方。' + PACE, model: m, fx: 'child' },
  YO: { name: 'ヨシエ', voice: 'Gacrux', style: STD + '62歳の女性。ナオの母。静かで、少しぼんやりしていて、でもやさしい声。' + PACE, model: m },
  X: { name: '', voice: 'Schedar', style: STD + '感情のない機械の読み上げ音声のように、平坦に、一定の速さで淡々と読む。', model: m, fx: 'robot' },
};
