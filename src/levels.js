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
              polariscopeId: 'p3_a'
            },
            {
              id: 'b3_right',
              x: 630,
              y: 390,
              w: 215,
              h: 20,
              targetAngle: 142,
              tolerance: 8,
              polariscopeId: 'p3_b'
            }
          ],
          surgeZones: [
            { x: 510, y: 278, w: 66, h: 114, phaseOffset: 0 },
            { x: 710, y: 278, w: 66, h: 114, phaseOffset: 1.8 }
          ],
          dock: { x: 940, y: 336, w: 66, h: 54 },
          tokenStart: { x: 145, y: 372 }
        }
      ],
      polariscopes: [
        {
          id: 'p3_a',
          laneIndex: 0,
          x: 345,
          y: 195,
          radius: 50,
          startAngle: 155,
          targetAngle: 65,
          tolerance: 8,
          label: 'FILTER α'
        },
        {
          id: 'p3_b',
          laneIndex: 0,
          x: 735,
          y: 195,
          radius: 50,
          startAngle: 28,
          targetAngle: 142,
          tolerance: 8,
          label: 'FILTER β'
        }
      ]
    },
    {
      id: 4,
      name: 'BAY 04 // TWIN PHASE TRENCH',
      subtitle: 'Precision Split: Tighter tolerances and double surge arcs on both lanes',
      timeLimit: 65,
      tutorialMode: false,
      wind: {
        enabledAfterAlignment: false,
        interval: 3.9,
        warnDuration: 1.2,
        blowDuration: 1.9,
        force: 240,
        direction: -1
      },
      surge: {
        enabledAfterAlignment: false,
        interval: 3.7,
        warnDuration: 1.15,
        activeDuration: 1.15
      },
      lanes: [
        {
          index: 0,
          label: 'PHASE LANE A',
          y: 245,
          platforms: [
            { x: 85, y: 245, w: 195, h: 22, unguardedLeft: true, unguardedRight: false },
            { x: 545, y: 245, w: 485, h: 22, unguardedLeft: false, unguardedRight: true }
          ],
          bridges: [
            {
              id: 'b4_top',
              x: 280,
              y: 245,
              w: 265,
              h: 18,
              targetAngle: 118,
              tolerance: 7,
              polariscopeId: 'p4_top'
            }
          ],
          surgeZones: [
            { x: 380, y: 150, w: 62, h: 97, phaseOffset: 0 },
            { x: 695, y: 150, w: 62, h: 97, phaseOffset: 1.5 }
          ],
          dock: { x: 935, y: 194, w: 62, h: 51 },
          tokenStart: { x: 175, y: 227 }
        },
        {
          index: 1,
          label: 'PHASE LANE B',
          y: 485,
          platforms: [
            { x: 85, y: 485, w: 215, h: 22, unguardedLeft: true, unguardedRight: true },
            { x: 580, y: 485, w: 450, h: 22, unguardedLeft: false, unguardedRight: true }
          ],
          bridges: [
            {
              id: 'b4_bot',
              x: 300,
              y: 485,
              w: 280,
              h: 18,
              targetAngle: 22,
              tolerance: 7,
              polariscopeId: 'p4_bot'
            }
          ],
          surgeZones: [
            { x: 420, y: 390, w: 62, h: 97, phaseOffset: 1.2 },
            { x: 745, y: 390, w: 62, h: 97, phaseOffset: 2.5 }
          ],
          dock: { x: 935, y: 434, w: 62, h: 51 },
          tokenStart: { x: 185, y: 467 }
        }
      ],
      polariscopes: [
        {
          id: 'p4_top',
          laneIndex: 0,
          x: 412,
          y: 138,
          radius: 46,
          startAngle: 35,
          targetAngle: 118,
          tolerance: 7,
          label: 'PHASE α'
        },
        {
          id: 'p4_bot',
          laneIndex: 1,
          x: 440,
          y: 368,
          radius: 46,
          startAngle: 148,
          targetAngle: 22,
          tolerance: 7,
          label: 'PHASE β'
        }
      ]
    },
    {
      id: 5,
      name: 'BAY 05 // APEX SUBSTATION',
      subtitle: 'Mastery Challenge: Narrow ±6° lock, fierce gusts & rapid arc cycles',
      timeLimit: 60,
      tutorialMode: false,
      wind: {
        enabledAfterAlignment: false,
        interval: 3.4,
        warnDuration: 1.05,
        blowDuration: 2.0,
        force: 265,
        direction: -1
      },
      surge: {
        enabledAfterAlignment: false,
        interval: 3.2,
        warnDuration: 1.05,
        activeDuration: 1.15
      },
      lanes: [
        {
          index: 0,
          label: 'APEX UPPER',
          y: 245,
          platforms: [
            { x: 80, y: 245, w: 175, h: 22, unguardedLeft: true, unguardedRight: false },
            { x: 565, y: 245, w: 470, h: 22, unguardedLeft: true, unguardedRight: true }
          ],
          bridges: [
            {
              id: 'b5_top',
              x: 255,
              y: 245,
              w: 310,
              h: 18,
              targetAngle: 78,
              tolerance: 6,
              polariscopeId: 'p5_top'
            }
          ],
          surgeZones: [
            { x: 375, y: 150, w: 66, h: 97, phaseOffset: 0 },
            { x: 670, y: 150, w: 66, h: 97, phaseOffset: 1.1 },
            { x: 810, y: 150, w: 58, h: 97, phaseOffset: 2.2 }
          ],
          dock: { x: 940, y: 194, w: 62, h: 51 },
          tokenStart: { x: 165, y: 227 }
        },
        {
          index: 1,
          label: 'APEX LOWER',
          y: 485,
          platforms: [
            { x: 80, y: 485, w: 185, h: 22, unguardedLeft: true, unguardedRight: true },
            { x: 590, y: 485, w: 445, h: 22, unguardedLeft: false, unguardedRight: true }
          ],
          bridges: [
            {
              id: 'b5_bot',
              x: 265,
              y: 485,
              w: 325,
              h: 18,
              targetAngle: 164,
              tolerance: 6,
              polariscopeId: 'p5_bot'
            }
          ],
          surgeZones: [
            { x: 390, y: 390, w: 66, h: 97, phaseOffset: 0.7 },
            { x: 720, y: 390, w: 66, h: 97, phaseOffset: 1.9 }
          ],
          dock: { x: 940, y: 434, w: 62, h: 51 },
          tokenStart: { x: 170, y: 467 }
        }
      ],
      polariscopes: [
        {
          id: 'p5_top',
          laneIndex: 0,
          x: 410,
          y: 138,
          radius: 46,
          startAngle: 15,
          targetAngle: 78,
          tolerance: 6,
          label: 'APEX α'
        },
        {
          id: 'p5_bot',
          laneIndex: 1,
          x: 428,
          y: 368,
          radius: 46,
          startAngle: 88,
          targetAngle: 164,
          tolerance: 6,
          label: 'APEX β'
        }
      ]
    }
  ];
})(window);
