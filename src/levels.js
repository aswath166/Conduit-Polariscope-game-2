(function (global) {
  'use strict';

  const CP = (global.CP = global.CP || {});

  CP.LEVELS = [
    {
      id: 1,
      name: 'BAY 01 // CALIBRATION TRENCH',
      subtitle: 'Tutorial: Align polariscope to highlight bridge stress lines before surges cycle',
      timeLimit: 0,
      tutorialMode: true,
      wind: {
        enabledAfterAlignment: true,
        interval: 6.5,
        warnDuration: 1.8,
        blowDuration: 2.0,
        force: 155,
        direction: -1
      },
      surge: {
        enabledAfterAlignment: true,
        interval: 6.0,
        warnDuration: 1.7,
        activeDuration: 1.15
      },
      lanes: [
        {
          index: 0,
          label: 'MAIN RELAY',
          y: 380,
          platforms: [
            { x: 110, y: 380, w: 250, h: 24, unguardedLeft: true, unguardedRight: false },
            { x: 640, y: 380, w: 350, h: 24, unguardedLeft: false, unguardedRight: true }
          ],
          bridges: [
            {
              id: 'b1',
              x: 360,
              y: 380,
              w: 280,
              h: 20,
              targetAngle: 48,
              tolerance: 10,
              polariscopeId: 'p1'
            }
          ],
          surgeZones: [
            { x: 465, y: 270, w: 70, h: 112, phaseOffset: 0 }
          ],
          dock: { x: 880, y: 326, w: 68, h: 54 },
          tokenStart: { x: 215, y: 362 }
        }
      ],
      polariscopes: [
        {
          id: 'p1',
          laneIndex: 0,
          x: 500,
          y: 195,
          radius: 56,
          startAngle: 125,
          targetAngle: 48,
          tolerance: 10,
          label: 'FILTER α'
        }
      ]
    },
    {
      id: 2,
      name: 'BAY 02 // SPLIT-LANE RELAY',
      subtitle: 'Dual-Target: Highlight both bridges under gusts, surges & tight timing',
      timeLimit: 75,
      tutorialMode: false,
      wind: {
        enabledAfterAlignment: false,
        interval: 4.6,
        warnDuration: 1.4,
        blowDuration: 1.9,
        force: 205,
        direction: -1
      },
      surge: {
        enabledAfterAlignment: false,
        interval: 4.4,
        warnDuration: 1.35,
        activeDuration: 1.1
      },
      lanes: [
        {
          index: 0,
          label: 'UPPER LANE',
          y: 245,
          platforms: [
            { x: 95, y: 245, w: 200, h: 22, unguardedLeft: true, unguardedRight: false },
            { x: 525, y: 245, w: 495, h: 22, unguardedLeft: false, unguardedRight: true }
          ],
          bridges: [
            {
              id: 'b2_top',
              x: 295,
