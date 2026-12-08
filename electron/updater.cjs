// Автообновление через GitHub Releases (electron-updater).
// Работает только в собранном приложении; при `npm run desktop` ничего не делает.
const { app, dialog } = require('electron');

const TEXT = {
  ru: { title: 'Обновление Spectra', msg: (v) => `Версия ${v} загружена.`, detail: 'Перезапустить сейчас, чтобы установить?', now: 'Перезапустить', later: 'Позже' },
  uk: { title: 'Оновлення Spectra', msg: (v) => `Версію ${v} завантажено.`, detail: 'Перезапустити зараз, щоб встановити?', now: 'Перезапустити', later: 'Пізніше' },
  en: { title: 'Spectra update', msg: (v) => `Version ${v} has been downloaded.`, detail: 'Restart now to install it?', now: 'Restart', later: 'Later' },
};

function initUpdater(getWindow) {
  if (!app.isPackaged) return;
  let autoUpdater;
  try {
    ({ autoUpdater } = require('electron-updater'));
  } catch (e) {
    console.warn('electron-updater не найден:', e.message);
    return;
  }
  const lang = app.getLocale().slice(0, 2);
  const t = TEXT[lang] || TEXT.en;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true; // если «Позже» — поставится при выходе
  autoUpdater.on('error', (e) => console.warn('Update:', e && e.message));
  autoUpdater.on('update-downloaded', async (info) => {
    const { response } = await dialog.showMessageBox(getWindow() || undefined, {
      type: 'info', title: t.title, message: t.msg(info.version), detail: t.detail,
      buttons: [t.now, t.later], defaultId: 0, cancelId: 1,
    });
    if (response === 0) autoUpdater.quitAndInstall();
  });
  autoUpdater.checkForUpdates().catch((e) => console.warn('Update check:', e && e.message));
}

module.exports = { initUpdater };
