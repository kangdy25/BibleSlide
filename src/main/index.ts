import { app, BrowserWindow } from 'electron';
import { existsSync } from 'node:fs';
import path, { join } from 'path';
import { checkForUpdates, setupAutoUpdater } from './services/updater.ts';
import { registerVerseHandler } from './ipc/verseHandler.ts';
import { registerPPTHandler } from './ipc/pptHandler.ts';

import { registerLyricsHandler } from './ipc/lyricsHandler';
import { registerSlideBackgroundHandler } from './ipc/slideBackgroundHandler';

let mainWindow: BrowserWindow | null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1020,
    height: 720,
    resizable: false,
    icon: join(__dirname, '../../build/icon.png'),
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.cjs'),
      sandbox: false, // contextBridge를 사용하려면 sandbox는 false여야 합니다.
    },
  });

  const devServerUrl = process.env.ELECTRON_RENDERER_URL;

  // Vite 개발 서버 URL이 있으면 개발 환경으로 간주
  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else {
    // URL이 없으면 프로덕션 환경으로 간주하고 빌드된 파일을 로드
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }
}

if (app.isPackaged) {
  // Use the pre-rebrand profile on existing installations.
  const previousUserData = join(app.getPath('appData'), 'bibleslide');
  if (existsSync(previousUserData)) app.setPath('userData', previousUserData);
}

// AutoUpdater 설정 초기화
setupAutoUpdater();

// IPC 핸들러 등록
registerVerseHandler();
registerPPTHandler();
registerLyricsHandler();
registerSlideBackgroundHandler();

app.whenReady().then(() => {
  createWindow();

  if (app.isPackaged) {
    void checkForUpdates();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
