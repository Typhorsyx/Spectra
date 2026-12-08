// Переводы интерфейса: ru, uk, en. Недостающий ключ берётся из en.

const D = {
  ru: {
    'btn.export': 'Экспорт', 'export.title': 'Экспорт спектрограммы', 'export.region': 'Область',
    'export.region.full': 'Весь трек', 'export.region.view': 'Текущий вид', 'export.size': 'Размер',
    'export.size.screen': 'Как на экране', 'export.theme': 'Тема', 'export.theme.dark': 'Тёмная', 'export.theme.light': 'Светлая',
    'export.format': 'Формат', 'export.opt.colorbar': 'Шкала уровня (дБ)', 'export.opt.grid': 'Сетка',
    'export.opt.axes': 'Оси и подписи', 'export.opt.cutoff': 'Линия среза', 'export.opt.title': 'Название файла',
    'export.opt.info': 'Параметры анализа', 'export.marks': 'Метки частот, кГц', 'export.marks.ph': 'например: 10, 15, 16.5',
    'export.download': 'Скачать', 'err.export': 'Не удалось создать изображение. Попробуйте меньший размер.',
    'btn.settings': 'Настройки', 'btn.close': 'Закрыть',
    'side.instrument': 'Инструмент', 'side.profile': 'Профиль спектра', 'inst.none': 'Не выбран',
    'band.sub': 'Саб', 'band.bass': 'Бас', 'band.lowmid': 'Низ. середина', 'band.mid': 'Середина',
    'band.highmid': 'Верх. середина', 'band.presence': 'Присутствие', 'band.air': 'Верха',
    'prof.centroid': 'Центр масс спектра: {val}', 'prof.peak': 'Главный пик: {hz}', 'prof.peakNote': 'Главный пик: {hz} ({note})',
    'prof.zone': 'Типичная зона для «{name}»: {range}. В ней {pct}% энергии, совпадение: {level}.',
    'prof.level.high': 'высокое', 'prof.level.mid': 'среднее', 'prof.level.low': 'низкое',
    'prof.pick': 'Выберите инструмент, чтобы сравнить с типичным профилем.',
    'prof.tip.ok': 'Заметных отклонений от типичного профиля нет.',
    'prof.tip.mismatch': 'Основная энергия вне типичной зоны «{name}» ({range}). Проверьте, тот ли это трек.',
    'prof.tip.rumble': 'Есть заметная энергия ниже ~{low}, а у «{name}» её обычно нет. Можно подрезать фильтром высоких частот.',
    'prof.tip.dark': 'Сигнал заканчивается около {bw}, а у «{name}» обычно до ~{top}. Тембр тёмный или стоит ФНЧ.',
    'prof.note': 'Профили приблизительные: это типичные диапазоны, а не нормы.',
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
    'btn.export': 'Експорт', 'export.title': 'Експорт спектрограми', 'export.region': 'Область',
    'export.region.full': 'Весь трек', 'export.region.view': 'Поточний вигляд', 'export.size': 'Розмір',
    'export.size.screen': 'Як на екрані', 'export.theme': 'Тема', 'export.theme.dark': 'Темна', 'export.theme.light': 'Світла',
    'export.format': 'Формат', 'export.opt.colorbar': 'Шкала рівня (дБ)', 'export.opt.grid': 'Сітка',
    'export.opt.axes': 'Осі та підписи', 'export.opt.cutoff': 'Лінія зрізу', 'export.opt.title': 'Назва файлу',
    'export.opt.info': 'Параметри аналізу', 'export.marks': 'Мітки частот, кГц', 'export.marks.ph': 'наприклад: 10, 15, 16.5',
    'export.download': 'Завантажити', 'err.export': 'Не вдалося створити зображення. Спробуйте менший розмір.',
    'btn.settings': 'Налаштування', 'btn.close': 'Закрити',
    'side.instrument': 'Інструмент', 'side.profile': 'Профіль спектра', 'inst.none': 'Не обрано',
    'band.sub': 'Саб', 'band.bass': 'Бас', 'band.lowmid': 'Ниж. середина', 'band.mid': 'Середина',
    'band.highmid': 'Верх. середина', 'band.presence': 'Присутність', 'band.air': 'Верхи',
    'prof.centroid': 'Центр мас спектра: {val}', 'prof.peak': 'Головний пік: {hz}', 'prof.peakNote': 'Головний пік: {hz} ({note})',
    'prof.zone': 'Типова зона для «{name}»: {range}. У ній {pct}% енергії, збіг: {level}.',
    'prof.level.high': 'високий', 'prof.level.mid': 'середній', 'prof.level.low': 'низький',
    'prof.pick': 'Оберіть інструмент, щоб порівняти з типовим профілем.',
    'prof.tip.ok': 'Помітних відхилень від типового профілю немає.',
    'prof.tip.mismatch': 'Основна енергія поза типовою зоною «{name}» ({range}). Перевірте, чи це той трек.',
    'prof.tip.rumble': 'Є помітна енергія нижче ~{low}, а у «{name}» її зазвичай немає. Можна підрізати фільтром високих частот.',
    'prof.tip.dark': 'Сигнал закінчується близько {bw}, а у «{name}» зазвичай до ~{top}. Тембр темний або стоїть ФНЧ.',
    'prof.note': 'Профілі приблизні: це типові діапазони, а не норми.',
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
    'btn.export': 'Export', 'export.title': 'Export spectrogram', 'export.region': 'Area',
    'export.region.full': 'Whole track', 'export.region.view': 'Current view', 'export.size': 'Size',
    'export.size.screen': 'Same as screen', 'export.theme': 'Theme', 'export.theme.dark': 'Dark', 'export.theme.light': 'Light',
    'export.format': 'Format', 'export.opt.colorbar': 'Level scale (dB)', 'export.opt.grid': 'Grid',
    'export.opt.axes': 'Axes and labels', 'export.opt.cutoff': 'Cutoff line', 'export.opt.title': 'File name',
    'export.opt.info': 'Analysis details', 'export.marks': 'Frequency marks, kHz', 'export.marks.ph': 'e.g. 10, 15, 16.5',
    'export.download': 'Download', 'err.export': 'Could not create the image. Try a smaller size.',
    'btn.settings': 'Settings', 'btn.close': 'Close',
    'side.instrument': 'Instrument', 'side.profile': 'Spectrum profile', 'inst.none': 'Not selected',
    'band.sub': 'Sub', 'band.bass': 'Bass', 'band.lowmid': 'Low mids', 'band.mid': 'Mids',
    'band.highmid': 'Upper mids', 'band.presence': 'Presence', 'band.air': 'Air',
    'prof.centroid': 'Spectral centroid: {val}', 'prof.peak': 'Main peak: {hz}', 'prof.peakNote': 'Main peak: {hz} ({note})',
    'prof.zone': 'Typical zone for “{name}”: {range}. It holds {pct}% of the energy, match: {level}.',
    'prof.level.high': 'high', 'prof.level.mid': 'medium', 'prof.level.low': 'low',
    'prof.pick': 'Pick an instrument to compare with its typical profile.',
    'prof.tip.ok': 'No notable deviations from the typical profile.',
    'prof.tip.mismatch': 'Most energy is outside the typical zone for “{name}” ({range}). Check that this is the right track.',
    'prof.tip.rumble': 'There is noticeable energy below ~{low}, which “{name}” usually lacks. A high-pass filter could trim it.',
    'prof.tip.dark': 'The signal ends around {bw}, while “{name}” usually reaches ~{top}. The tone is dark or a low-pass filter is applied.',
    'prof.note': 'Profiles are approximate: typical ranges, not rules.',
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
