// クラスLINE の声（標準語）。ドラマ専用キーで Gemini 3.8 Flash TTS を使う
// ミホ（心の声・口に出すセリフ・もう1人のミホ）は同じ声。もう1人のミホは感情を消して読む。子ども（ひな・ソラ）は child で少し高くする
export const STD = 'あなたはテレビドラマの俳優です。標準語（東京式アクセント）の自然な話し方で、実際のドラマのセリフとして演じてください。方言は使わないでください。';
export const TTS_MODEL = 'gemini-3.8-flash-tts';
export const TTS_FALLBACK = []; // 声が混ざらないよう同じモデルだけで作る
export const PACE = 'テンポよく、間を詰めて。読点で長く止まらない。ショートドラマの速さで、言葉ははっきりと。';
const m = TTS_MODEL;
export const VOICES = {
  N: { name: '', voice: 'Sulafat', style: STD + '35歳の女性。5歳の娘の母親。自分の身に起きたことを語る心の声。落ち着いた声に、不安と緊張をにじませる。' + PACE, model: m },
  MH: { name: 'ミホ', voice: 'Sulafat', style: STD + '35歳の女性。5歳の娘の母親。動揺をおさえて、小さな声で話す。' + PACE, model: m },
  FK: { name: 'もう1人のミホ', voice: 'Sulafat', style: STD + '35歳の女性。トークのメッセージを読み上げる声。感情を消して、静かに、平らに、ささやくように。' + PACE, model: m },
  HI: { name: 'ひな', voice: 'Leda', style: STD + '5歳の女の子。幼稚園の年中。無邪気で、少し舌足らずな話し方。' + PACE, model: m, fx: 'child' },
  RE: { name: 'レイカ', voice: 'Aoede', style: STD + '37歳の女性。クラス役員。明るく、よく通る声。仕切り慣れている。' + PACE, model: m },
  NA: { name: 'ナツミ', voice: 'Erinome', style: STD + '34歳の女性。ひまわり組のママ。やわらかく、控えめな声。' + PACE, model: m },
  YK: { name: 'ユキ', voice: 'Despina', style: STD + '32歳の女性。ソラの母親。静かで、疲れていて、でも芯のある声。' + PACE, model: m },
  SO: { name: 'ソラ', voice: 'Puck', style: STD + '5歳の男の子。幼稚園の年中。小さく、恥ずかしそうな話し方。' + PACE, model: m, fx: 'child' },
  TT: { name: 'タツヤ', voice: 'Achird', style: STD + '38歳の男性。ミホの夫。穏やかでやさしい。' + PACE, model: m },
  X: { name: '', voice: 'Schedar', style: STD + '感情のない機械の読み上げ音声のように、平坦に、一定の速さで淡々と読む。', model: m, fx: 'robot' },
};
