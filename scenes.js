// ============================================================
//  だるまさんがころんだ：調整用の数値と、鬼・かけ声・ことばのデータ
//  数値を変えたいとき・鬼やかけ声を増やしたいときは、ここだけ直せばよい。
// ============================================================

const CFG = {
  // ----- 走る -----
  accel: 4.0,       // 長押ししている間、1秒ごとに増える速さ（m/秒）
  vmax: 6.0,        // いちばん速い時の速さ
  decel: 7.5,      // はなした時、1秒ごとに落ちる速さ（＝急には止まれない）
  still: 0.3,       // これより遅ければ「止まっている」

  // ----- 鬼 -----
  startDist: 21,    // 鬼までの距離（m）
  distPerRound: 2,  // 1人タッチするごとに伸びる距離
  distMax: 29,
  touchDist: 1.15,  // ここまで近づくとタッチ
  turnTime: 0.22,   // ふり向くのにかかる時間（秒）。この間に止まればセーフ
  peekTurn: 0.14,   // 二度見のふり向きの速さ
  breath: 0.35,     // 「だ」を言い出す前のひと呼吸

  // ----- 同級生 -----
  friendSp: [1.3, 2.3], // 同級生の走る速さ（m/秒）。上げるほど先をこされやすい
  friendTouch: 1.0,     // 同級生がここまで近づくと、先に鬼にタッチする（人数は増えず、時間ももどらない）
  friendWarn: 5.0,      // 同級生がここまで近づくと「もうすぐタッチ！」と知らせる

  // ----- おふざけ -----
  gagExtra: 0.35,       // 鬼がふざける時、にらむ時間に足す秒数
  friendFrom: 1,        // 同級生がふざけ始めるのは何人目の鬼からか（0＝1人目、1＝2人目）
  friendPose: 0.4,      // 同級生が変なポーズで止まる確率（1人ごと）
  friendTrip: 0.14,     // かけ声1回ごとに、同級生のだれかが本当にころぶ確率
  friendSneeze: 0.12,   // にらまれている間に、同級生のだれかがくしゃみをしてしまう確率
  eventFrom: 0,         // 公園のじゃま者が出始めるのは何人目の鬼からか
  eventGap: [6, 11],    // じゃま者が出る間かく（秒）

  // ----- 夕方 -----
  dayLen: 48,       // 5時までの秒数（1秒＝1分。48なら 16:12 から始まる）
  touchBonus: 9,    // タッチすると戻る時間（秒）
};

function fill(d) { return Array(10).fill(d); }
function rr(a, b) { return a + Math.random() * (b - a); }

// かけ声の言い方。10文字「だるまさんがころんだ」それぞれの前の間（秒）
const PATTERNS = {
  normal:   () => fill(0.30),
  quick:    () => fill(0.21),
  fast:     () => fill(0.13),
  crawl:    () => fill(0.5),                                                  // のんびり（長く走れる）
  slowfast: () => [0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.09, 0.09, 0.09, 0.09], // ゆっくり…からの早口
  fastslow: () => [0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.5, 0.5, 0.5, 0.35],    // 早口…からの、のばし
  pause:    () => [0.28, 0.28, 0.28, 0.28, 0.28, 0.28, rr(0.9, 2.0), 0.1, 0.1, 0.1], // 「だるまさんが………ころんだ」
  stutter:  () => [0.3, rr(0.7, 1.2), 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12], // 「だ……るまさんがころんだ」
  ultra:    () => fill(0.075),                                                // 超早口
  lastpause: () => { const d = fill(0.24); d[9] = rr(0.7, 1.5); return d; },  // 「だるまさんがころん………だ！」
  wave:     () => [0.45, 0.1, 0.1, 0.45, 0.1, 0.1, 0.45, 0.1, 0.1, rr(0.1, 0.5)], // 速さがゆれる
};

// 鬼の強さ（何人目か）。pats=使う言い方、watch=にらむ秒数、peek=二度見の確率、twitch=肩ピクの確率
// 2人目から：silly=ふざけた言い終わりの確率、gag=ふり向いた鬼がふざける確率
// 6人目から：fake=言い終わってもふり向かず「なーんてね」でもう一回言う確率、peek2=三度見の確率、turn=ふり向く速さ（秒）
const LEVELS = [
  { pats: ['normal', 'normal', 'quick'],                                   watch: [1.5, 2.1], peek: 0,    twitch: 0 },
  { pats: ['normal', 'quick', 'slowfast', 'fast'],                         watch: [1.4, 2.1], peek: 0,    twitch: 0, silly: 0.4, gag: 0.4 },
  { pats: ['quick', 'slowfast', 'pause', 'fastslow', 'normal'],            watch: [1.2, 2.1], peek: 0,    twitch: 0.45, silly: 0.45, gag: 0.45 },
  { pats: ['quick', 'slowfast', 'pause', 'fast', 'stutter', 'crawl'],      watch: [1.1, 2.0], peek: 0.35, twitch: 0.4, silly: 0.5, gag: 0.45 },
  { pats: ['fast', 'slowfast', 'pause', 'ultra', 'stutter', 'fastslow', 'crawl'], watch: [1.0, 1.9], peek: 0.45, twitch: 0.5, silly: 0.5, gag: 0.5 },
  { pats: ['slowfast', 'pause', 'lastpause', 'lastpause', 'fast', 'stutter', 'crawl'],        watch: [1.0, 1.9], peek: 0.4,  twitch: 0.5, silly: 0.5, gag: 0.5, fake: 0.35 },
  { pats: ['slowfast', 'pause', 'lastpause', 'wave', 'wave', 'ultra', 'fastslow'],            watch: [0.9, 1.8], peek: 0.5,  twitch: 0.5, silly: 0.5, gag: 0.5, fake: 0.35, peek2: 0.45 },
  { pats: ['slowfast', 'pause', 'lastpause', 'wave', 'ultra', 'stutter', 'fastslow', 'fast'], watch: [0.8, 1.8], peek: 0.5,  twitch: 0.6, silly: 0.5, gag: 0.5, fake: 0.4,  peek2: 0.5, turn: 0.17 },
];

// ふざけた言い終わり。「だるまさんが」の後に続く。短いほど早くふり向くので危ない
// min=何人目の鬼から出るか（0＝1人目）、sfx=言い終わりに鳴らす音
const ENDINGS = [
  { t: 'おならした', sfx: 'fart' },
  { t: 'ねころんだ' },
  { t: 'すっころんだ' },
  { t: 'わらった' },
  { t: 'コロッケたべた' },
  { t: 'しゅくだいわすれた' },
  { t: 'カレーおかわりした' },
  { t: 'ころころころころんだ', min: 2 },
  { t: 'とんだ', min: 2 },
  { t: 'ねた', min: 3 },
  { t: 'ころばない', min: 3 },
];
// ふり向いた鬼のおふざけ。type=動き（face 変顔／dance おどり／sneeze くしゃみ）、say=ふきだしのことば
const GAGS = [
  { type: 'face', say: 'べろべろば〜' },
  { type: 'dance', say: 'ふりふり〜♪' },
  { type: 'sneeze', say: 'は…は…' },
];
// 公園のじゃま者。text=出てきた時のことば
const EVENTS = [
  { type: 'dog', text: '犬が 走ってきた！' },
  { type: 'ball', text: 'ボールが 転がってきた' },
  { type: 'bird', text: 'ハトが 来た' },
  { type: 'moz', text: 'ぷ〜ん…（蚊だ。がまん）' },
  { type: 'imo', text: '♪ い〜しや〜きいも〜' },
];

// 鬼の名前と服の色（順番に出る。足りなくなったらくり返す）
const ONIS = [
  { name: 'ゆうた', shirt: 0x4a90d9 },
  { name: 'みさき', shirt: 0xff7fa8 },
  { name: 'けんじ', shirt: 0x58b368 },
  { name: 'あかり', shirt: 0xb07ad9 },
  { name: 'だいち', shirt: 0xe8843a },
  { name: 'りこ',   shirt: 0x39b7b0 },
  { name: 'たくみ', shirt: 0xd9534f },
  { name: 'さくら', shirt: 0xf2a7c3 },
  { name: 'はると', shirt: 0x3d5a80 },
  { name: 'ボス',   shirt: 0x2b2238 },
];
// いっしょに遊ぶ子
const FRIENDS = [
  { name: 'そうた', shirt: 0xffffff, x: -3.6 },
  { name: 'ひな',   shirt: 0xffe9a8, x: -1.8 },
  { name: 'れん',   shirt: 0xbfe3ff, x: 2.0 },
  { name: 'めい',   shirt: 0xffd0e0, x: 3.9 },
];

// つかまり方。title=写真の題、lines=ひと言
const CATCHES = {
  dash:   { title: '全力ダッシュ中', lines: ['止まる気がまったくなかった', '風になっていた', 'ブレーキという言葉を知らない'] },
  brake:  { title: '急ブレーキ まにあわず', lines: ['あと一歩ぶん早くはなせば…', '気持ちは止まっていた', '勢いがつきすぎた'] },
  peek:   { title: '二度見に ひっかかった', lines: ['もう前を向いたと思ったのに', 'ずるい。でもルール違反ではない', '走り出すのが早すぎた'] },
  gaman:  { title: 'がまん できなかった', lines: ['あと少しじっとしていれば…', '足が勝手に', '見られている時に動いたらアウト'] },
};
const SUNSET = { title: '5時のチャイムが鳴った', lines: ['「また明日ねー」', 'カラスが鳴くから帰ろう', '夕ごはんのにおいがする'] };

// タッチした人数の称号
const RANKS = [
  [10, '伝説のだるまさん'],
  [7, '公園の主'],
  [5, '放課後の王者'],
  [3, 'なかなかの忍び足'],
  [1, 'ふつうの小学生'],
  [0, 'まず止まる練習から'],
];

const SHARE_URL = 'https://gunhana.com/daruma/';
