// フリマ の声（標準語）。ドラマ専用キーで Gemini 3.8 Flash TTS を使う
// ユイ（心の声と口に出すセリフ）＝同じ声。子ども（メイ・リナ）は child で少し高くする
export const STD = 'あなたはテレビドラマの俳優です。標準語（東京式アクセント）の自然な話し方で、実際のドラマのセリフとして演じてください。方言は使わないでください。';
export const TTS_MODEL = 'gemini-3.8-flash-tts';
export const TTS_FALLBACK = []; // 声が混ざらないよう同じモデルだけで作る
export const PACE = '会話は普通のドラマの速さで。ゆっくりすぎず、急ぎすぎず、言葉ははっきりと。';
const m = TTS_MODEL;
export const VOICES = {
  N: { name: '', voice: 'Kore', style: STD + '38歳の女性。6歳の娘の母親で、2人目を妊娠中。自分の身に起きたことを語る心の声。落ち着いた声に、不安と緊張をにじませる。' + PACE, model: m },
  YU: { name: 'ユイ', voice: 'Kore', style: STD + '38歳の女性。6歳の娘の母親。動揺をおさえて話す。' + PACE, model: m },
  ME: { name: 'メイ', voice: 'Leda', style: STD + '6歳の女の子。幼稚園の年長。人なつっこく、無邪気な話し方。' + PACE, model: m, fx: 'child' },
  RI: { name: 'リナ', voice: 'Leda', style: STD + '6歳の女の子。少し恥ずかしがりで、小さな声。' + PACE, model: m, fx: 'child' },
  KA: { name: 'カナ', voice: 'Despina', style: STD + '34歳の女性。亡くなった母の秘密を打ち明ける。丁寧で、静かで、少しおびえた声。' + PACE, model: m },
  MK: { name: 'マキ', voice: 'Aoede', style: STD + '33歳の女性。明るく親しげなママ友。やさしい声。' + PACE, model: m },
  SE: { name: '先生', voice: 'Sulafat', style: STD + '30代の女性。幼稚園の先生。電話で、明るく、ていねいに。何も疑っていない。' + PACE, model: m, fx: 'phone' },
  TK: { name: 'タクヤ', voice: 'Achird', style: STD + '40歳の男性。ユイの夫。穏やかでやさしい。' + PACE, model: m },
  X: { name: '', voice: 'Schedar', style: STD + '感情のない機械の読み上げ音声のように、平坦に、一定の速さで淡々と読む。', model: m, fx: 'robot' },
};
