import type { SlideRatio } from '../../shared/slideLayouts';
import React, { createContext, useState, ReactNode, useMemo, useEffect } from 'react';
import { BibleVersion } from '../../main/constant/bible';
import useDeviceOS from '../hooks/useDeviceOS';

export const defaultBibleTextSizes: Record<SlideRatio, number> = { wide: 40, led: 36 };

interface UserSettings {
  bibleVersion: BibleVersion;
  verseInput: string;
  format: SlideRatio;
  font: string;
  align: 'left' | 'center' | 'right';
  isBold: '가늘게' | '굵게';
  textSizeByFormat: Record<SlideRatio, number>;
  letterSpacing: number;
  lineHeight: number;
}

interface UserSettingsContextType {
  settings: UserSettings;
  setSettings: React.Dispatch<React.SetStateAction<UserSettings>>;
}

export const UserSettingsContext = createContext<UserSettingsContextType | undefined>(undefined);

interface UserSettingsProviderProps {
  children: ReactNode;
}

export const UserSettingsProvider = ({ children }: UserSettingsProviderProps) => {
  // 기본 폰트값이 될 KoPub바탕체 폰트 명을 운영체제에 따라 처리하기
  const KOPUB_BATANG = 'KoPubWorld바탕체';
  const os = useDeviceOS();

  const isWindows = os === 'Windows';
  const kopubBatang = isWindows ? `${KOPUB_BATANG} Medium` : KOPUB_BATANG;

  useEffect(() => {
    if (settings.font !== kopubBatang) {
      setSettings((prevSettings) => ({
        ...prevSettings,
        font: kopubBatang,
      }));
    }
  }, [kopubBatang]);

  const [settings, setSettings] = useState<UserSettings>({
    bibleVersion: '개역개정',
    verseInput: '',
    format: 'wide',
    font: kopubBatang,
    align: 'left',
    isBold: '가늘게',
    textSizeByFormat: defaultBibleTextSizes,
    letterSpacing: 0,
    lineHeight: 1.25,
  });

  const value = useMemo(() => ({ settings, setSettings }), [settings]);

  return <UserSettingsContext.Provider value={value}>{children}</UserSettingsContext.Provider>;
};
