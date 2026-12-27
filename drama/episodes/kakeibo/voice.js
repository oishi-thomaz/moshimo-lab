// 家計簿 の声（標準語）。ドラマ専用キーで Gemini 3.8 Flash TTS を使う
// サチ（心の声・口に出すセリフ）は同じ声。子ども（ハナ）は child で少し高くする。アプリの読み上げは X（機械の声）
export const STD = 'あなたはテレビドラマの俳優です。標準語（東京式アクセント）の自然な話し方で、実際のドラマのセリフとして演じてください。方言は使わないでください。';
export const TTS_MODEL = 'gemini-3.8-flash-tts';
export const TTS_FALLBACK = []; // 声が混ざらないよう同じモデルだけで作る
export const PACE = 'テンポよく、間を詰めて。読点で長く止まらない。ショートドラマの速さで、言葉ははっきりと。';
const m = TTS_MODEL;
export const VOICES = {
  N: { name: '', voice: 'Sulafat', style: STD + '35歳の女性。6歳の娘の母親。自分の身に起きたことを語る心の声。落ち着いた声に、不安と緊張をにじませる。' + PACE, model: m },
  CH: { name: 'サチ', voice: 'Sulafat', style: STD + '35歳の女性。6歳の娘の母親。動揺をおさえて、小さな声で話す。' + PACE, model: m },
  YU: { name: 'ユウジ', voice: 'Iapetus', style: STD + '38歳の男性。サチの夫。やさしいが、大事なことほど言えない。' + PACE, model: m },
  HA: { name: 'ハナ', voice: 'Leda', style: STD + '6歳の女の子。保育園の年長。明るく、少し舌足らずな話し方。' + PACE, model: m, fx: 'child' },
  TO: { name: '義母', voice: 'Gacrux', style: STD + '67歳の女性。サチの夫の母親。背すじの伸びた、低くてきつい話し方。言葉は少ない。' + PACE, model: m },
  ON: { name: '女の人', voice: 'Autonoe', style: STD + '32歳の女性。知らない家の庭に立っている。明るくて感じのいい、悪気のない話し方。' + PACE, model: m },
  OT: { name: '男の人', voice: 'Achird', style: STD + '34歳の男性。知らない家の庭に立っている。ていねいで感じのいい、悪気のない話し方。' + PACE, model: m },
  KA: { name: '管理会社', voice: 'Sadaltager', style: STD + '50代の男性。アパートの管理会社の社員。事務的で、ていねいで、親切。' + PACE, model: m },
  X: { name: '', voice: 'Schedar', style: STD + '感情のない機械の読み上げ音声のように、平坦に、一定の速さで淡々と読む。', model: m, fx: 'robot' },
};
