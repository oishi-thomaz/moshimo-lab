// 見守りカメラ の声（標準語）。ドラマ専用キーで Gemini 3.8 Flash TTS を使う
// アカリ（心の声・口に出すセリフ）は同じ声。子ども（ひなた）は child で少し高くする。アプリの読み上げは X（機械の声）
export const STD = 'あなたはテレビドラマの俳優です。標準語（東京式アクセント）の自然な話し方で、実際のドラマのセリフとして演じてください。方言は使わないでください。';
export const TTS_MODEL = 'gemini-3.8-flash-tts';
export const TTS_FALLBACK = []; // 声が混ざらないよう同じモデルだけで作る
export const PACE = 'テンポよく、間を詰めて。読点で長く止まらない。ショートドラマの速さで、言葉ははっきりと。';
const m = TTS_MODEL;
export const VOICES = {
  N: { name: '', voice: 'Aoede', style: STD + '33歳の女性。4歳の娘の母親。自分の身に起きたことを語る心の声。落ち着いた声に、不安と緊張をにじませる。' + PACE, model: m },
  CH: { name: 'アカリ', voice: 'Aoede', style: STD + '33歳の女性。4歳の娘の母親。動揺をおさえて、小さな声で話す。' + PACE, model: m },
  TA: { name: 'タクミ', voice: 'Orus', style: STD + '36歳の男性。アカリの夫。やさしいが、大事なことほど言えない。' + PACE, model: m },
  HI: { name: 'ひなた', voice: 'Leda', style: STD + '4歳の女の子。保育園の年少。無邪気で、少し舌足らずな話し方。' + PACE, model: m, fx: 'child' },
  SA: { name: '？', voice: 'Achernar', style: STD + '20代前半の女性。小さく、やさしく、ささやくような声。' , model: m },
  S2: { name: 'さくら', voice: 'Achernar', style: STD + '20代前半の女性。小さく、やさしく、ささやくような声。', model: m },
  RY: { name: 'リョウ', voice: 'Algenib', style: STD + '26歳の男性。低く、乾いた、投げやりな声。脅すように短く言う。', model: m },
  X: { name: '', voice: 'Schedar', style: STD + '感情のない機械の読み上げ音声のように、平坦に、一定の速さで淡々と読む。', model: m, fx: 'robot' },
};
