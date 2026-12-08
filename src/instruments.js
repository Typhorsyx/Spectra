// Каталог инструментов для мультитреков (worship). Диапазоны приблизительные — это типичные значения, не нормы.
// main — зона, где обычно сосредоточена основная энергия; low — нижняя граница полезного сигнала;
// top — до какой частоты обычно доходит содержимое.
import { getLang } from './i18n.js';

const g = (id, ru, uk, en) => ({ id, names: { ru, uk, en } });
const i = (id, main, low, top, ru, uk, en) => ({ id, group: id.split('.')[0], main, low, top, names: { ru, uk, en } });

export const GROUPS = [
  g('drums', 'Ударные', 'Ударні', 'Drums'),
  g('perc', 'Перкуссия', 'Перкусія', 'Percussion'),
  g('bass', 'Бас', 'Бас', 'Bass'),
  g('gtr', 'Гитары', 'Гітари', 'Guitars'),
  g('keys', 'Клавишные', 'Клавішні', 'Keys'),
  g('synth', 'Синтезаторы', 'Синтезатори', 'Synth'),
  g('strings', 'Струнные', 'Струнні', 'Strings'),
  g('loop', 'Лупы', 'Лупи', 'Loops'),
  g('vocal', 'Вокал', 'Вокал', 'Vocals'),
  g('brass', 'Духовые', 'Духові', 'Brass'),
  g('fx', 'Атмосфера и FX', 'Атмосфера та FX', 'Ambience & FX'),
  g('guide', 'Клик и гайд', 'Клік і гайд', 'Click & guide'),
];

export const INSTRUMENTS = [
  i('drums.kit', [40, 10000], 30, 16000, 'Установка целиком', 'Установка повністю', 'Full kit'),
  i('drums.kick', [40, 200], 25, 8000, 'Бочка', 'Бочка', 'Kick'),
  i('drums.snare', [150, 5000], 80, 14000, 'Малый барабан', 'Малий барабан', 'Snare'),
  i('drums.toms', [70, 500], 50, 8000, 'Томы', 'Томи', 'Toms'),
  i('drums.hihat', [3000, 16000], 300, 20000, 'Хэт', 'Хет', 'Hi-hat'),
  i('drums.overheads', [300, 15000], 100, 20000, 'Оверхеды', 'Оверхеди', 'Overheads'),
  i('drums.room', [60, 6000], 40, 12000, 'Рум', 'Рум', 'Room'),
  i('perc.shaker', [3000, 14000], 1000, 18000, 'Шейкер', 'Шейкер', 'Shaker'),
  i('perc.tambourine', [2000, 14000], 600, 18000, 'Бубен', 'Бубон', 'Tambourine'),
  i('perc.congas', [150, 3000], 80, 10000, 'Конги и бонги', 'Конги та бонги', 'Congas & bongos'),
  i('perc.clap', [800, 6000], 300, 14000, 'Клэп', 'Клеп', 'Claps'),
  i('perc.other', [200, 10000], 80, 16000, 'Другая перкуссия', 'Інша перкусія', 'Other percussion'),
  i('bass.electric', [40, 400], 28, 5000, 'Бас-гитара', 'Бас-гітара', 'Electric bass'),
  i('bass.synth', [30, 200], 20, 3000, 'Синт-бас', 'Синт-бас', 'Synth bass'),
  i('gtr.acoustic', [80, 5000], 70, 14000, 'Акустика', 'Акустика', 'Acoustic'),
  i('gtr.rhythm', [80, 4000], 70, 8000, 'Электро: ритм', 'Електро: ритм', 'Electric: rhythm'),
  i('gtr.lead', [200, 5000], 70, 9000, 'Электро: соло', 'Електро: соло', 'Electric: lead'),
  i('gtr.clean', [100, 5000], 70, 10000, 'Электро: клин/арпеджио', 'Електро: клін/арпеджіо', 'Electric: clean/arpeggio'),
  i('gtr.ambient', [150, 6000], 70, 10000, 'Электро: свелл/эмбиент', 'Електро: свел/ембієнт', 'Electric: swell/ambient'),
  i('keys.piano', [60, 4000], 25, 12000, 'Пианино/рояль', 'Піаніно/рояль', 'Piano'),
  i('keys.ep', [80, 3000], 50, 8000, 'Электропиано (Rhodes)', 'Електропіаніно (Rhodes)', 'Electric piano (Rhodes)'),
  i('keys.organ', [60, 4000], 30, 10000, 'Орган', 'Орган', 'Organ'),
  i('synth.pad', [80, 4000], 40, 12000, 'Пэд', 'Пед', 'Pad'),
  i('synth.lead', [200, 6000], 100, 14000, 'Лид-синт', 'Лід-синт', 'Synth lead'),
  i('synth.arp', [150, 6000], 80, 14000, 'Арпеджиатор / pluck', 'Арпеджіатор / pluck', 'Arp / pluck'),
  i('strings.violin', [200, 4000], 190, 14000, 'Скрипка', 'Скрипка', 'Violin'),
  i('strings.cello', [65, 2000], 60, 8000, 'Виолончель', 'Віолончель', 'Cello'),
  i('strings.section', [100, 4000], 60, 12000, 'Струнная секция', 'Струнна секція', 'String section'),
  i('loop.synth', [80, 5000], 40, 14000, 'Луп-синт (LpSinte)', 'Луп-синт (LpSinte)', 'Synth loop (LpSinte)'),
  i('loop.drums', [40, 10000], 30, 16000, 'Луп ударных/перкуссии', 'Луп ударних/перкусії', 'Drum/perc loop'),
  i('loop.mix', [40, 12000], 30, 18000, 'Луп смешанный', 'Луп змішаний', 'Mixed loop'),
  i('vocal.lead', [100, 4000], 70, 14000, 'Лид-вокал', 'Лід-вокал', 'Lead vocal'),
  i('vocal.bgv', [150, 4000], 90, 12000, 'Бэк-вокал', 'Бек-вокал', 'Backing vocals'),
  i('brass.section', [100, 3500], 80, 10000, 'Духовая секция', 'Духова секція', 'Brass section'),
  i('fx.swell', [100, 6000], 40, 14000, 'Свелл', 'Свел', 'Swell'),
  i('fx.atmos', [100, 10000], 40, 18000, 'Атмосфера / шум', 'Атмосфера / шум', 'Atmosphere / noise'),
  i('fx.riser', [50, 12000], 30, 18000, 'Райзер / импакт', 'Райзер / імпакт', 'Riser / impact'),
  i('guide.click', [800, 4000], 300, 6000, 'Клик', 'Клік', 'Click'),
  i('guide.cue', [150, 3500], 100, 8000, 'Голосовой гайд', 'Голосовий гайд', 'Voice guide'),
];

export const findInstrument = (id) => INSTRUMENTS.find((x) => x.id === id) || null;
export const instName = (obj) => obj.names[getLang()] || obj.names.en;

// ---- Предвыбор по названию файла -------------------------------------------------
// Правило: [[варианты слова 1], [варианты слова 2], ...] -> id. Нужны все группы. Порядок важен.
const RULES = [
  [[['bass', 'бас'], ['synth', 'syn', 'sinte', 'синт']], 'bass.synth'],
  [[['kick', 'kik', 'бочка']], 'drums.kick'],
  [[['snare', 'snr', 'малый']], 'drums.snare'],
  [[['toms', 'tom', 'том', 'томы']], 'drums.toms'],
  [[['hihat', 'hh', 'hat', 'hats', 'хет', 'хэт']], 'drums.hihat'],
  [[['overhead', 'overheads', 'оверхед', 'оверхеды']], 'drums.overheads'],
  [[['room', 'rooms', 'рум']], 'drums.room'],
  [[['drums', 'drum', 'kit', 'ударные', 'барабаны']], 'drums.kit'],
  [[['shaker', 'шейкер']], 'perc.shaker'],
  [[['tambourine', 'tamb', 'tambo', 'бубен', 'бубон']], 'perc.tambourine'],
  [[['conga', 'congas', 'bongo', 'bongos', 'конги', 'бонги']], 'perc.congas'],
  [[['clap', 'claps', 'клэп', 'клап']], 'perc.clap'],
  [[['perc', 'percussion', 'перкуссия', 'перкусия']], 'perc.other'],
  [[['bass', 'bs', 'бас']], 'bass.electric'],
  [[['acoustic', 'acou', 'ag', 'agtr', 'акустика']], 'gtr.acoustic'],
  [[['guitar', 'gtr', 'gt', 'eg', 'egtr', 'electric', 'гитара', 'гітара'], ['swell', 'ambient', 'ambience']], 'gtr.ambient'],
  [[['guitar', 'gtr', 'gt', 'eg', 'egtr', 'electric', 'гитара', 'гітара'], ['lead', 'solo', 'соло']], 'gtr.lead'],
  [[['guitar', 'gtr', 'gt', 'eg', 'egtr', 'electric', 'гитара', 'гітара'], ['clean', 'arp', 'arpeggio']], 'gtr.clean'],
  [[['guitar', 'gtr', 'gt', 'eg', 'egtr', 'electric', 'гитара', 'гітара']], 'gtr.rhythm'],
  [[['rhodes', 'wurli', 'wurlitzer', 'ep']], 'keys.ep'],
  [[['organ', 'hammond', 'орган']], 'keys.organ'],
  [[['piano', 'pno', 'grand', 'пианино', 'піаніно', 'рояль']], 'keys.piano'],
  [[['keys', 'key', 'keyboard', 'клавиши', 'клавіші']], 'keys.piano'],
  [[['pad', 'pads', 'пэд', 'пед']], 'synth.pad'],
  [[['arp', 'pluck']], 'synth.arp'],
  [[['synth', 'syn', 'sinte', 'синт'], ['lead', 'лид', 'лід']], 'synth.lead'],
  [[['synth', 'syn', 'sinte', 'синт']], 'synth.pad'],
  [[['violin', 'vln', 'скрипка']], 'strings.violin'],
  [[['cello', 'vc', 'виолончель', 'віолончель']], 'strings.cello'],
  [[['strings', 'string', 'orch', 'струнные', 'струнні']], 'strings.section'],
  [[['bgv', 'bgvs', 'bv', 'bvox', 'choir', 'backing', 'бэк', 'бек']], 'vocal.bgv'],
  [[['vocal', 'vocals', 'vox', 'lv', 'lvox', 'вокал']], 'vocal.lead'],
  [[['brass', 'horn', 'horns', 'trumpet', 'sax']], 'brass.section'],
  [[['swell', 'свелл']], 'fx.swell'],
  [[['riser', 'impact', 'райзер']], 'fx.riser'],
  [[['atmos', 'atmosphere', 'ambient', 'ambience', 'noise', 'fx']], 'fx.atmos'],
  [[['click', 'клик', 'клік']], 'guide.click'],
  [[['guide', 'cue', 'cues', 'vg', 'гайд']], 'guide.cue'],
];

export function nameTokens(name = '') {
  const base = name.replace(/\.[^.]+$/, '').replace(/([a-zа-яіїєґ])([A-ZА-ЯІЇЄҐ])/g, '$1 $2');
  return (base.toLowerCase().match(/[a-zа-яіїєґ]+/g) || []);
}

const hasWord = (tokens, alts) => tokens.some((tk) => alts.some((a) => tk === a || (a.length >= 5 && tk.startsWith(a))));

export function guessInstrument(name) {
  const tk = nameTokens(name);
  if (!tk.length) return null;
  // Лупы: тип определяется по соседним словам.
  if (hasWord(tk, ['lp', 'loop', 'луп'])) {
    if (hasWord(tk, ['sinte', 'synth', 'syn', 'синт'])) return 'loop.synth';
    if (hasWord(tk, ['drum', 'drums', 'perc', 'ударные'])) return 'loop.drums';
    return 'loop.mix';
  }
  for (const [groups, id] of RULES) {
    if (id && groups.every((alts) => hasWord(tk, alts))) return id;
  }
  return null;
}
