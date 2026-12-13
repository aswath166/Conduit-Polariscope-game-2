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
              y: 245,
              w: 230,
              h: 18,
              targetAngle: 34,
              tolerance: 9,
              polariscopeId: 'p_top'
            }
          ],
          surgeZones: [
            { x: 565, y: 150, w: 64, h: 97, phaseOffset: 0 }
          ],
          dock: { x: 925, y: 194, w: 62, h: 51 },
          tokenStart: { x: 185, y: 227 }
        },
        {
          index: 1,
          label: 'LOWER LANE',
          y: 485,
          platforms: [
            { x: 95, y: 485, w: 250, h: 22, unguardedLeft: true, unguardedRight: true },
            { x: 595, y: 485, w: 425, h: 22, unguardedLeft: false, unguardedRight: true }
          ],
          bridges: [
            {
              id: 'b2_bot',
              x: 345,
              y: 485,
              w: 250,
              h: 18,
              targetAngle: 126,
              tolerance: 9,
              polariscopeId: 'p_bot'
            }
          ],
          surgeZones: [
            { x: 435, y: 390, w: 68, h: 97, phaseOffset: 2.2 }
          ],
          dock: { x: 925, y: 434, w: 62, h: 51 },
          tokenStart: { x: 200, y: 467 }
        }
      ],
      polariscopes: [
        {
          id: 'p_top',
          laneIndex: 0,
          x: 410,
          y: 138,
          radius: 46,
          startAngle: 112,
          targetAngle: 34,
          tolerance: 9,
          label: 'UPPER α'
        },
        {
          id: 'p_bot',
          laneIndex: 1,
          x: 470,
          y: 368,
          radius: 46,
          startAngle: 42,
          targetAngle: 126,
          tolerance: 9,
          label: 'LOWER β'
        }
      ]
    },
    {
      id: 3,
      name: 'BAY 03 // CROSSWIND CORRIDOR',
      subtitle: 'Dual-Bridge Run: Align two sequential filters against strong tailwind gusts',
      timeLimit: 70,
      tutorialMode: false,
      wind: {
        enabledAfterAlignment: false,
        interval: 4.2,
        warnDuration: 1.3,
        blowDuration: 2.1,
        force: 225,
        direction: 1
      },
      surge: {
        enabledAfterAlignment: false,
        interval: 4.0,
        warnDuration: 1.25,
        activeDuration: 1.1
      },
      lanes: [
        {
          index: 0,
          label: 'CROSSWIND SPAN',
          y: 390,
          platforms: [
            { x: 70, y: 390, w: 170, h: 24, unguardedLeft: true, unguardedRight: false },
            { x: 455, y: 390, w: 175, h: 24, unguardedLeft: true, unguardedRight: true },
            { x: 845, y: 390, w: 205, h: 24, unguardedLeft: false, unguardedRight: true }
          ],
          bridges: [
            {
              id: 'b3_left',
              x: 240,
              y: 390,
              w: 215,
              h: 20,
              targetAngle: 65,
              tolerance: 8,
