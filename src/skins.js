(function (global) {
  'use strict';

  const CP = (global.CP = global.CP || {});

  CP.SKINS = [
    {
      id: 'cyan_relay',
      name: 'Cyan Relay',
      description: 'Standard substation plasma core',
      primary: '#38bdf8',
      secondary: '#34d399',
      accent: '#fbbf24',
      danger: '#fb7185',
      tokenShell: '#0f172a',
      tokenCore: '#38bdf8',
      tokenRing: '#7dd3fc',
      bgTop: '#070c16',
      bgMid: '#0b1322',
      bgBot: '#050911',
      gridColor: 'rgba(56, 189, 248, 0.045)'
    },
    {
      id: 'solar_amber',
      name: 'Solar Amber',
      description: 'High-heat copper conduit chassis',
      primary: '#f59e0b',
      secondary: '#10b981',
      accent: '#fef08a',
      danger: '#ef4444',
      tokenShell: '#1c1917',
      tokenCore: '#fbbf24',
      tokenRing: '#fde68a',
      bgTop: '#120d06',
      bgMid: '#1d150a',
      bgBot: '#0a0703',
      gridColor: 'rgba(251, 191, 36, 0.05)'
    },
    {
      id: 'prism_violet',
      name: 'Prism Violet',
      description: 'Experimental optical lab polarity',
      primary: '#a78bfa',
      secondary: '#2dd4bf',
      accent: '#f472b6',
      danger: '#fb7185',
      tokenShell: '#181129',
      tokenCore: '#c4b5fd',
      tokenRing: '#e9d5ff',
      bgTop: '#0c0717',
      bgMid: '#140c26',
      bgBot: '#07040e',
      gridColor: 'rgba(167, 139, 250, 0.055)'
    },
    {
      id: 'crimson_volt',
