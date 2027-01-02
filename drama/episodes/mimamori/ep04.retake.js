// 第4話の撮り直しだけの台本（全部を回すと声の上限を使うので、聞き取りにくかった3行だけ。読み方を変えて2つずつ録り、良いほうを使う）
import { LINES as L0, CAST } from './ep04.script.js';
import { TTS_MODEL, TTS_FALLBACK } from './voice.js';
export { CAST, TTS_MODEL, TTS_FALLBACK };
const style = id => L0.find(l => l.id === id).style;
export const LINES = [
  { id: 'k2_1', who: 'CH', read: '警察…、ひゃくとおばん、しなきゃ…！', style: style('k2') },
  { id: 'k2_2', who: 'CH', read: '警察…110番…！', style: style('k2') },
  { id: 'a10_1', who: 'CH', read: '電源、抜いたのに…！', style: style('a10') },
  { id: 'a10_2', who: 'CH', read: 'カメラの電源、抜いたのに…！', style: style('a10') },
  { id: 'a11_1', who: 'N', read: 'カメラの中の、電池で、動いていた。', style: style('a11') },
  { id: 'a11_2', who: 'N', read: 'カメラは、中の、でんちで、動いていた。', style: style('a11') },
];
