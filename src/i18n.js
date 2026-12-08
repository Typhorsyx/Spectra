// Переводы интерфейса: ru, uk, en. Недостающий ключ берётся из en.

const D = {
  ru: {
    'btn.open': 'Открыть', 'label.fft': 'FFT', 'label.channel': 'Канал', 'label.range': 'Диапазон',
    'label.material': 'Материал', 'label.lang': 'Язык',
    'ch.mix': 'Микс', 'ch.left': 'Левый', 'ch.right': 'Правый',
    'mat.auto': 'Авто', 'mat.full': 'Трек целиком', 'mat.instrument': 'Один инструмент',
    'btn.reset': 'Сбросить масштаб', 'btn.install': 'Установить',
    'side.avg': 'Средний спектр, кГц', 'side.file': 'Файл', 'side.controls': 'Управление',
    'controls.text': 'Колесо — масштаб, Shift + колесо — только время, Alt + колесо — только частоты. Перетаскивание — сдвиг, двойной клик — сброс. На телефоне: два пальца — масштаб, один — сдвиг.',
    'verdict.none': 'Файл не загружен', 'hint.none': 'Здесь появится вывод о срезе частот.',
    'info.file': 'Файл', 'info.size': 'Размер', 'info.duration': 'Длительность', 'info.rate': 'Частота',
    'info.estimate': '(оценка)', 'info.channels': 'Каналы',
    'unit.db': 'дБ', 'unit.khz': 'кГц', 'unit.hz': 'Гц', 'unit.mb': 'МБ', 'unit.kb': 'КБ',
    'status.ready': 'Готов к работе', 'status.decoding': 'Декодирую…', 'status.computing': 'Считаю спектр…',
    'status.done': 'Готово', 'status.cancelled': 'Отменено',
    'err.decode': 'Не удалось прочитать файл. Проверьте формат.',
    'err.memory': 'Не хватило памяти. Попробуйте файл поменьше.',
    'canvas.placeholder': 'Перетащите аудиофайл сюда или нажмите «Открыть»',
    'canvas.cutoff': 'срез {khz} кГц', 'canvas.bandwidth': 'граница сигнала {khz} кГц',
    'confirm.text': 'Файл большой: после декодирования он займёт около {mb} МБ памяти. На телефоне обработка может быть долгой или зависнуть. Продолжить?',
    'confirm.ok': 'Продолжить', 'confirm.cancel': 'Отмена',
    'verdict.silence.title': 'Сигнал не найден', 'verdict.silence.hint': 'Файл тихий или пустой.',
    'verdict.full.title': 'Спектр без среза', 'verdict.full.hint': 'Содержимое доходит до {khz} кГц.',
    'verdict.gradual.title': 'Плавный спад около {khz} кГц', 'verdict.gradual.hint': 'Резкого среза нет — на lossy-кодирование не похоже.',
    'verdict.sharp.title': 'Резкий срез на {khz} кГц',
    'sharp.low': 'Очень низкий срез: низкий битрейт или низкая исходная частота дискретизации.',
    'sharp.128': 'Типично для MP3/AAC около 128 кбит/с.',
    'sharp.192': 'Типично для MP3/AAC около 160–192 кбит/с.',
    'sharp.320': 'Типично для MP3/AAC 256–320 кбит/с.',
    'sharp.up': 'Похоже на апсемплинг из 44,1 кГц.',
    'sharp.generic': 'Похоже на lossy-кодирование или фильтрацию.',
    'verdict.instrument.title': 'Сигнал до {khz} кГц — вероятно, один инструмент',
    'verdict.instrument.hint': 'Вывод о lossy-сжатии по срезу не делается: узкая полоса может быть естественной. Если это целый трек, выберите «Трек целиком».',
    'verdict.instrument.stem': 'По названию файла похоже на отдельную дорожку или семпл, поэтому вывод о lossy-сжатии по срезу не делается.',
  },
  uk: {
    'btn.open': 'Відкрити', 'label.fft': 'FFT', 'label.channel': 'Канал', 'label.range': 'Діапазон',
    'label.material': 'Матеріал', 'label.lang': 'Мова',
    'ch.mix': 'Мікс', 'ch.left': 'Лівий', 'ch.right': 'Правий',
    'mat.auto': 'Авто', 'mat.full': 'Трек повністю', 'mat.instrument': 'Один інструмент',
    'btn.reset': 'Скинути масштаб', 'btn.install': 'Встановити',
    'side.avg': 'Середній спектр, кГц', 'side.file': 'Файл', 'side.controls': 'Керування',
    'controls.text': 'Колесо — масштаб, Shift + колесо — лише час, Alt + колесо — лише частоти. Перетягування — зсув, подвійний клік — скидання. На телефоні: два пальці — масштаб, один — зсув.',
    'verdict.none': 'Файл не завантажено', 'hint.none': 'Тут з’явиться висновок про зріз частот.',
    'info.file': 'Файл', 'info.size': 'Розмір', 'info.duration': 'Тривалість', 'info.rate': 'Частота',
    'info.estimate': '(оцінка)', 'info.channels': 'Канали',
    'unit.db': 'дБ', 'unit.khz': 'кГц', 'unit.hz': 'Гц', 'unit.mb': 'МБ', 'unit.kb': 'КБ',
    'status.ready': 'Готово до роботи', 'status.decoding': 'Декодую…', 'status.computing': 'Рахую спектр…',
    'status.done': 'Готово', 'status.cancelled': 'Скасовано',
    'err.decode': 'Не вдалося прочитати файл. Перевірте формат.',
    'err.memory': 'Не вистачило пам’яті. Спробуйте менший файл.',
    'canvas.placeholder': 'Перетягніть аудіофайл сюди або натисніть «Відкрити»',
    'canvas.cutoff': 'зріз {khz} кГц', 'canvas.bandwidth': 'межа сигналу {khz} кГц',
    'confirm.text': 'Файл великий: після декодування він займе близько {mb} МБ пам’яті. На телефоні обробка може бути довгою або зависнути. Продовжити?',
    'confirm.ok': 'Продовжити', 'confirm.cancel': 'Скасувати',
    'verdict.silence.title': 'Сигнал не знайдено', 'verdict.silence.hint': 'Файл тихий або порожній.',
    'verdict.full.title': 'Спектр без зрізу', 'verdict.full.hint': 'Вміст сягає {khz} кГц.',
    'verdict.gradual.title': 'Плавний спад біля {khz} кГц', 'verdict.gradual.hint': 'Різкого зрізу немає — на lossy-кодування не схоже.',
    'verdict.sharp.title': 'Різкий зріз на {khz} кГц',
    'sharp.low': 'Дуже низький зріз: низький бітрейт або низька вихідна частота дискретизації.',
    'sharp.128': 'Типово для MP3/AAC близько 128 кбіт/с.',
    'sharp.192': 'Типово для MP3/AAC близько 160–192 кбіт/с.',
    'sharp.320': 'Типово для MP3/AAC 256–320 кбіт/с.',
    'sharp.up': 'Схоже на апсемплінг із 44,1 кГц.',
    'sharp.generic': 'Схоже на lossy-кодування або фільтрацію.',
    'verdict.instrument.title': 'Сигнал до {khz} кГц — імовірно, один інструмент',
    'verdict.instrument.hint': 'Висновок про lossy-стиснення за зрізом не робиться: вузька смуга може бути природною. Якщо це цілий трек, оберіть «Трек повністю».',
    'verdict.instrument.stem': 'За назвою файлу схоже на окрему доріжку або семпл, тому висновок про lossy-стиснення за зрізом не робиться.',
  },
  en: {
    'btn.open': 'Open', 'label.fft': 'FFT', 'label.channel': 'Channel', 'label.range': 'Range',
    'label.material': 'Material', 'label.lang': 'Language',
    'ch.mix': 'Mix', 'ch.left': 'Left', 'ch.right': 'Right',
    'mat.auto': 'Auto', 'mat.full': 'Full track', 'mat.instrument': 'Single instrument',
    'btn.reset': 'Reset zoom', 'btn.install': 'Install',
    'side.avg': 'Average spectrum, kHz', 'side.file': 'File', 'side.controls': 'Controls',
    'controls.text': 'Wheel to zoom, Shift + wheel for time only, Alt + wheel for frequency only. Drag to pan, double-click to reset. On a phone: two fingers to zoom, one to pan.',
    'verdict.none': 'No file loaded', 'hint.none': 'The frequency cutoff verdict will appear here.',
    'info.file': 'File', 'info.size': 'Size', 'info.duration': 'Duration', 'info.rate': 'Sample rate',
    'info.estimate': '(estimated)', 'info.channels': 'Channels',
    'unit.db': 'dB', 'unit.khz': 'kHz', 'unit.hz': 'Hz', 'unit.mb': 'MB', 'unit.kb': 'KB',
    'status.ready': 'Ready', 'status.decoding': 'Decoding…', 'status.computing': 'Computing spectrum…',
    'status.done': 'Done', 'status.cancelled': 'Cancelled',
    'err.decode': 'Could not read the file. Check the format.',
    'err.memory': 'Out of memory. Try a smaller file.',
    'canvas.placeholder': 'Drop an audio file here or press “Open”',
    'canvas.cutoff': 'cutoff {khz} kHz', 'canvas.bandwidth': 'signal edge {khz} kHz',
    'confirm.text': 'This file is large: it will take about {mb} MB of memory once decoded. On a phone, processing may be slow or freeze. Continue?',
    'confirm.ok': 'Continue', 'confirm.cancel': 'Cancel',
    'verdict.silence.title': 'No signal found', 'verdict.silence.hint': 'The file is silent or empty.',
    'verdict.full.title': 'Full spectrum, no cutoff', 'verdict.full.hint': 'Content reaches {khz} kHz.',
    'verdict.gradual.title': 'Gradual roll-off around {khz} kHz', 'verdict.gradual.hint': 'No sharp cutoff, so it does not look like lossy encoding.',
    'verdict.sharp.title': 'Sharp cutoff at {khz} kHz',
    'sharp.low': 'Very low cutoff: low bitrate or a low original sample rate.',
    'sharp.128': 'Typical for MP3/AAC at about 128 kbps.',
    'sharp.192': 'Typical for MP3/AAC at about 160–192 kbps.',
    'sharp.320': 'Typical for MP3/AAC at 256–320 kbps.',
    'sharp.up': 'Looks like upsampling from 44.1 kHz.',
    'sharp.generic': 'Looks like lossy encoding or filtering.',
    'verdict.instrument.title': 'Signal up to {khz} kHz — probably a single instrument',
    'verdict.instrument.hint': 'No lossy verdict is given from the cutoff: a narrow band can be natural. If this is a full track, choose “Full track”.',
    'verdict.instrument.stem': 'The file name suggests a single stem or sample, so no lossy verdict is given from the cutoff.',
  },
};

export const LANGS = Object.keys(D);
export const dictionaries = D;
let lang = 'ru';

export const getLang = () => lang;

export function setLang(l) {
  if (!D[l]) return;
  lang = l;
  try { localStorage.setItem('spectra.lang', l); } catch { /* хранилище может быть недоступно */ }
}

export function initLang() {
  let saved = null;
  try { saved = localStorage.getItem('spectra.lang'); } catch { /* ничего */ }
  const nav = (typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en').slice(0, 2).toLowerCase();
  lang = D[saved] ? saved : D[nav] ? nav : 'en';
  return lang;
}

export function t(key, params = {}) {
  const s = D[lang][key] ?? D.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (params[k] ?? ''));
}

const LOCALES = { ru: 'ru-RU', uk: 'uk-UA', en: 'en-US' };
export function fmtNum(n, digits = 1) {
  return n.toLocaleString(LOCALES[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n); });
  document.documentElement.lang = lang;
}
