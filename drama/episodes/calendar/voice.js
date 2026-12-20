// 家族カレンダー の声（標準語）。ドラマ専用キーで Gemini 3.8 Flash TTS を使う
// チカ（心の声・口に出すセリフ）は同じ声。子ども（レン）は child で少し高くする。アプリの読み上げは X（機械の声）
export const STD = 'あなたはテレビドラマの俳優です。標準語（東京式アクセント）の自然な話し方で、実際のドラマのセリフとして演じてください。方言は使わないでください。';
export const TTS_MODEL = 'gemini-3.8-flash-tts';
export const TTS_FALLBACK = []; // 声が混ざらないよう同じモデルだけで作る
export const PACE = 'テンポよく、間を詰めて。読点で長く止まらない。ショートドラマの速さで、言葉ははっきりと。';
const m = TTS_MODEL;
export const VOICES = {
  N: { name: '', voice: 'Aoede', style: STD + '34歳の女性。5歳の息子の母親。自分の身に起きたことを語る心の声。落ち着いた声に、不安と緊張をにじませる。' + PACE, model: m },
  CH: { name: 'チカ', voice: 'Aoede', style: STD + '34歳の女性。5歳の息子の母親。動揺をおさえて、小さな声で話す。' + PACE, model: m },
  DA: { name: 'ダイスケ', voice: 'Umbriel', style: STD + '38歳の男性。チカの夫。住宅会社の営業。明るく人当たりがいいが、隠しごとをしている。' + PACE, model: m },
  RE: { name: 'レン', voice: 'Leda', style: STD + '5歳の男の子。保育園の年長。素直で、少し舌足らずな話し方。' + PACE, model: m, fx: 'child' },
  AO: { name: '女の子', voice: 'Achernar', style: STD + '12歳の女の子。小学6年生。大人びていて、静かで、まっすぐな話し方。' + PACE, model: m },
  ER: { name: 'エリカ', voice: 'Vindemiatrix', style: STD + '38歳の女性。アオイの母。落ち着いていて、少しかすれた、芯のある声。' + PACE, model: m },
  X: { name: '', voice: 'Schedar', style: STD + '感情のない機械の読み上げ音声のように、平坦に、一定の速さで淡々と読む。', model: m, fx: 'robot' },
};
