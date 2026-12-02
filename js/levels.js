/* Halcyon Astrolabe - 8 Handcrafted Progressive Levels */
(function () {
  window.HALCYON_LEVELS = [
    {
      id: 1,
      name: "The First Alignment",
      difficulty: "Very Easy",
      timeLimit: 150,
      dashCost: 22,
      ringTolerance: 10,
      batteryDrainOnHit: 15,
      tutorial: "Move with WASD/Arrows. Click the golden Astrolabe (or press E nearby) to align its 2 rings, then click the 3 stars in order.",
      spawn: { x: 180, y: 520 },
      reefs: [
        { x: 420, y: 260, w: 110, h: 150 },
        { x: 760, y: 420, w: 120, h: 130 }
      ],
      astrolabes: [
        {
          id: "A1",
          name: "Cove Rig Alpha",
          x: 600,
          y: 410,
          rings: [
            { label: "Outer Horizon", initialAngle: 60, targetAngle: 0 },
            { label: "Inner Meridian", initialAngle: 210, targetAngle: 90 }
          ]
        }
      ],
      stars: [
        { id: "S1", name: "Polaris", x: 320, y: 140, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S2", name: "Vega", x: 640, y: 120, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S3", name: "Altair", x: 920, y: 190, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S4", name: "Deneb", x: 1020, y: 340, vanishPeriod: 0, vanishOffset: 0 }
      ],
      constellations: [["S1", "S2", "S3"]],
      recharges: [
        { x: 200, y: 280, maxCharges: 99, cooldown: 3 }
      ],
      eddies: []
    },
    {
      id: 2,
      name: "The Hidden Bearings",
      difficulty: "Easy",
      timeLimit: 135,
      dashCost: 26,
      ringTolerance: 9,
      batteryDrainOnHit: 18,
      tutorial: "Avoid swirling Moon-Tide Eddies! Press Space to Dash using Battery A or B (Tab to switch), and recharge at glowing buoys.",
      spawn: { x: 140, y: 580 },
      reefs: [
        { x: 360, y: 320, w: 90, h: 240 },
        { x: 740, y: 190, w: 95, h: 230 }
      ],
      astrolabes: [
        {
          id: "A1",
          name: "West Tidepool Rig",
          x: 240,
          y: 230,
          rings: [
            { label: "Outer Ring", initialAngle: 120, targetAngle: 45 },
            { label: "Inner Ring", initialAngle: 300, targetAngle: 180 }
          ]
        },
        {
          id: "A2",
          name: "East Tidepool Rig",
          x: 960,
          y: 510,
          rings: [
            { label: "Outer Ring", initialAngle: 45, targetAngle: 225 },
            { label: "Inner Ring", initialAngle: 150, targetAngle: 315 }
          ]
        }
      ],
      stars: [
        { id: "S1", name: "Sirius", x: 260, y: 110, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S2", name: "Rigel", x: 560, y: 140, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S3", name: "Capella", x: 890, y: 125, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S4", name: "Aldebaran", x: 1030, y: 290, vanishPeriod: 0, vanishOffset: 0 }
      ],
      constellations: [["S1", "S2", "S3"]],
      recharges: [
        { x: 570, y: 560, maxCharges: 99, cooldown: 4 },
        { x: 570, y: 260, maxCharges: 99, cooldown: 4 }
      ],
      eddies: [
        { type: "patrol", x: 540, y: 360, x2: 540, y2: 560, radius: 34, speed: 95, phase: 0 },
        { type: "patrol", x: 880, y: 300, x2: 1050, y2: 300, radius: 34, speed: 105, phase: 1.5 }
      ]
    },
    {
      id: 3,
      name: "Tidal Movement",
      difficulty: "Easy-Medium",
      timeLimit: 125,
      dashCost: 28,
      ringTolerance: 8,
      batteryDrainOnHit: 20,
      tutorial: "Orbital eddies sweep the central channel. Time your High-Speed Dash across the reef gaps!",
      spawn: { x: 120, y: 360 },
      reefs: [
        { x: 340, y: 150, w: 70, h: 190 },
        { x: 340, y: 440, w: 70, h: 210 },
        { x: 790, y: 160, w: 70, h: 210 },
        { x: 790, y: 460, w: 70, h: 190 }
      ],
      astrolabes: [
        {
          id: "A1",
          name: "Channel Rig North",
          x: 560,
          y: 230,
          rings: [
            { label: "Altitude", initialAngle: 90, targetAngle: 315 },
            { label: "Azimuth", initialAngle: 240, targetAngle: 60 },
            { label: "Vernier", initialAngle: 30, targetAngle: 180 }
          ]
        },
        {
          id: "A2",
          name: "Outer Reef Rig",
          x: 1010,
          y: 380,
          rings: [
            { label: "Altitude", initialAngle: 180, targetAngle: 90 },
            { label: "Azimuth", initialAngle: 45, targetAngle: 270 }
          ]
        }
      ],
      stars: [
        { id: "S1", name: "Vega", x: 210, y: 110, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S2", name: "Deneb", x: 520, y: 100, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S3", name: "Altair", x: 700, y: 165, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S4", name: "Cygnus", x: 980, y: 115, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S5", name: "Lyra", x: 1070, y: 240, vanishPeriod: 0, vanishOffset: 0 }
      ],
      constellations: [["S1", "S2", "S3", "S4"]],
      recharges: [
        { x: 200, y: 570, maxCharges: 5, cooldown: 5 },
        { x: 600, y: 540, maxCharges: 5, cooldown: 5 }
      ],
      eddies: [
        { type: "orbit", x: 580, y: 380, rx: 110, ry: 85, radius: 32, speed: 1.5, phase: 0 },
        { type: "orbit", x: 580, y: 380, rx: 110, ry: 85, radius: 32, speed: 1.5, phase: Math.PI },
        { type: "patrol", x: 920, y: 210, x2: 920, y2: 560, radius: 34, speed: 135, phase: 0.5 },
        { type: "patrol", x: 230, y: 200, x2: 230, y2: 500, radius: 30, speed: 115, phase: 2.1 }
      ]
    },
    {
      id: 4,
      name: "The Broken Observatory",
      difficulty: "Medium",
      timeLimit: 120,
      dashCost: 30,
      ringTolerance: 7,
      batteryDrainOnHit: 22,
      tutorial: "Three observatory rigs must be restored to triangulate both twin constellations.",
      spawn: { x: 600, y: 600 },
      reefs: [
        { x: 250, y: 280, w: 150, h: 65 },
        { x: 800, y: 280, w: 150, h: 65 },
        { x: 550, y: 370, w: 100, h: 90 }
      ],
      astrolabes: [
        {
          id: "A1",
          name: "West Dome",
          x: 170,
          y: 470,
          rings: [
            { label: "Outer", initialAngle: 150, targetAngle: 45 },
            { label: "Mid", initialAngle: 30, targetAngle: 270 },
            { label: "Core", initialAngle: 240, targetAngle: 120 }
          ]
        },
        {
          id: "A2",
          name: "Zenith Spire",
          x: 600,
          y: 230,
          rings: [
            { label: "Outer", initialAngle: 75, targetAngle: 315 },
            { label: "Mid", initialAngle: 195, targetAngle: 90 },
            { label: "Core", initialAngle: 315, targetAngle: 180 }
          ]
        },
        {
          id: "A3",
          name: "East Dome",
          x: 1030,
          y: 470,
          rings: [
            { label: "Outer", initialAngle: 210, targetAngle: 0 },
            { label: "Mid", initialAngle: 60, targetAngle: 225 },
            { label: "Core", initialAngle: 120, targetAngle: 300 }
          ]
        }
      ],
      stars: [
        { id: "S1", name: "Orion", x: 180, y: 120, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S2", name: "Betelgeuse", x: 390, y: 140, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S3", name: "Bellatrix", x: 480, y: 215, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S4", name: "Procyon", x: 740, y: 130, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S5", name: "Castor", x: 930, y: 110, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S6", name: "Pollux", x: 1040, y: 210, vanishPeriod: 0, vanishOffset: 0 }
      ],
      constellations: [
        ["S1", "S2", "S3"],
        ["S4", "S5", "S6"]
      ],
      recharges: [
        { x: 390, y: 540, maxCharges: 4, cooldown: 6 },
        { x: 810, y: 540, maxCharges: 4, cooldown: 6 }
      ],
      eddies: [
        { type: "figure8", x: 600, y: 495, rx: 220, ry: 70, radius: 33, speed: 1.25, phase: 0 },
        { type: "patrol", x: 340, y: 180, x2: 340, y2: 430, radius: 30, speed: 140, phase: 0.4 },
        { type: "patrol", x: 860, y: 180, x2: 860, y2: 430, radius: 30, speed: 140, phase: 2.0 },
        { type: "orbit", x: 600, y: 230, rx: 145, ry: 90, radius: 28, speed: -1.6, phase: 1.1 },
        { type: "patrol", x: 150, y: 220, x2: 440, y2: 220, radius: 28, speed: 130, phase: 0 }
      ]
    },
    {
      id: 5,
      name: "The Moon-Tide Challenge",
      difficulty: "Medium-Hard",
      timeLimit: 105,
      dashCost: 32,
      ringTolerance: 6,
      batteryDrainOnHit: 24,
      tutorial: "Narrow tidal channels and scarce recharge buoys. Plan every dash carefully.",
      spawn: { x: 110, y: 600 },
      reefs: [
        { x: 260, y: 180, w: 60, h: 370 },
        { x: 500, y: 120, w: 60, h: 380 },
        { x: 740, y: 230, w: 60, h: 390 },
        { x: 960, y: 120, w: 60, h: 330 }
      ],
      astrolabes: [
        {
          id: "A1",
          name: "First Lock",
          x: 380,
          y: 230,
          rings: [
            { label: "Outer", initialAngle: 105, targetAngle: 285 },
            { label: "Mid", initialAngle: 225, targetAngle: 45 },
            { label: "Core", initialAngle: 15, targetAngle: 195 }
          ]
        },
        {
          id: "A2",
          name: "Deep Channel",
          x: 620,
          y: 550,
          rings: [
            { label: "Outer", initialAngle: 300, targetAngle: 135 },
            { label: "Mid", initialAngle: 90, targetAngle: 255 },
            { label: "Core", initialAngle: 180, targetAngle: 30 }
          ]
        },
        {
          id: "A3",
          name: "Tide Gate",
          x: 1080,
          y: 540,
          rings: [
            { label: "Outer", initialAngle: 45, targetAngle: 210 },
            { label: "Mid", initialAngle: 165, targetAngle: 345 },
            { label: "Core", initialAngle: 270, targetAngle: 90 }
          ]
        }
      ],
      stars: [
        { id: "S1", name: "Arcturus", x: 170, y: 110, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S2", name: "Spica", x: 420, y: 100, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S3", name: "Regulus", x: 660, y: 130, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S4", name: "Antares", x: 870, y: 115, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S5", name: "Fomalhaut", x: 1090, y: 145, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S6", name: "Achernar", x: 870, y: 270, vanishPeriod: 0, vanishOffset: 0 }
      ],
      constellations: [["S1", "S2", "S3", "S4", "S5"]],
      recharges: [
        { x: 380, y: 580, maxCharges: 3, cooldown: 7 },
        { x: 850, y: 420, maxCharges: 3, cooldown: 7 }
      ],
      eddies: [
        { type: "patrol", x: 170, y: 240, x2: 170, y2: 520, radius: 32, speed: 165, phase: 0 },
        { type: "patrol", x: 380, y: 310, x2: 380, y2: 510, radius: 30, speed: 175, phase: 1.4 },
        { type: "patrol", x: 620, y: 200, x2: 620, y2: 470, radius: 32, speed: 185, phase: 0.7 },
        { type: "patrol", x: 850, y: 180, x2: 850, y2: 560, radius: 32, speed: 190, phase: 2.2 },
        { type: "orbit", x: 1080, y: 340, rx: 70, ry: 115, radius: 30, speed: 2.0, phase: 0 },
        { type: "patrol", x: 320, y: 610, x2: 680, y2: 610, radius: 28, speed: 160, phase: 1.0 }
      ]
    },
    {
      id: 6,
      name: "Celestial Navigation",
      difficulty: "Hard",
      timeLimit: 100,
      dashCost: 34,
      ringTolerance: 6,
      batteryDrainOnHit: 25,
      tutorial: "Complete the 5-star Celestial Navigation arc across overlapping figure-8 eddies.",
      spawn: { x: 600, y: 370 },
      reefs: [
        { x: 380, y: 230, w: 90, h: 90 },
        { x: 730, y: 230, w: 90, h: 90 },
        { x: 380, y: 460, w: 90, h: 90 },
        { x: 730, y: 460, w: 90, h: 90 }
      ],
      astrolabes: [
        {
          id: "A1",
          name: "Northwest Sextant",
          x: 180,
          y: 230,
          rings: [
            { label: "Outer", initialAngle: 135, targetAngle: 15 },
            { label: "Mid", initialAngle: 270, targetAngle: 105 },
            { label: "Core", initialAngle: 60, targetAngle: 240 }
          ]
        },
        {
          id: "A2",
          name: "Northeast Sextant",
          x: 1020,
          y: 230,
          rings: [
            { label: "Outer", initialAngle: 210, targetAngle: 75 },
            { label: "Mid", initialAngle: 45, targetAngle: 285 },
            { label: "Core", initialAngle: 315, targetAngle: 150 }
          ]
        },
        {
          id: "A3",
          name: "South Meridian",
          x: 600,
          y: 590,
          rings: [
            { label: "Outer", initialAngle: 90, targetAngle: 330 },
            { label: "Mid", initialAngle: 195, targetAngle: 60 },
            { label: "Core", initialAngle: 15, targetAngle: 195 }
          ]
        }
      ],
      stars: [
        { id: "S1", name: "Polaris", x: 160, y: 105, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S2", name: "Dubhe", x: 360, y: 120, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S3", name: "Merak", x: 560, y: 100, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S4", name: "Phecda", x: 770, y: 120, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S5", name: "Alioth", x: 990, y: 105, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S6", name: "Mizar", x: 1090, y: 330, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S7", name: "Alkaid", x: 120, y: 360, vanishPeriod: 0, vanishOffset: 0 }
      ],
      constellations: [
        ["S1", "S2", "S3", "S4", "S5"],
        ["S7", "S3", "S6"]
      ],
      recharges: [
        { x: 180, y: 560, maxCharges: 3, cooldown: 8 },
        { x: 1020, y: 560, maxCharges: 3, cooldown: 8 }
      ],
      eddies: [
        { type: "figure8", x: 600, y: 240, rx: 160, ry: 65, radius: 32, speed: 1.5, phase: 0 },
        { type: "figure8", x: 600, y: 500, rx: 160, ry: 65, radius: 32, speed: 1.5, phase: Math.PI },
        { type: "orbit", x: 250, y: 390, rx: 85, ry: 130, radius: 30, speed: 1.8, phase: 0 },
        { type: "orbit", x: 950, y: 390, rx: 85, ry: 130, radius: 30, speed: -1.8, phase: 1.2 },
        { type: "patrol", x: 140, y: 155, x2: 1060, y2: 155, radius: 28, speed: 205, phase: 0.5 },
        { type: "patrol", x: 495, y: 180, x2: 495, y2: 590, radius: 28, speed: 175, phase: 0 },
        { type: "patrol", x: 705, y: 180, x2: 705, y2: 590, radius: 28, speed: 175, phase: 2.0 }
      ]
    },
    {
      id: 7,
      name: "The Vanishing Constellation",
      difficulty: "Very Hard",
      timeLimit: 95,
      dashCost: 35,
      ringTolerance: 5,
      batteryDrainOnHit: 28,
      tutorial: "Stars phase in and out of the tidepool mirror! Click them while visible to lock the vanishing constellation.",
      spawn: { x: 120, y: 380 },
      reefs: [
        { x: 310, y: 200, w: 65, h: 150 },
        { x: 310, y: 440, w: 65, h: 160 },
        { x: 600, y: 290, w: 80, h: 180 },
        { x: 870, y: 180, w: 65, h: 165 },
        { x: 870, y: 435, w: 65, h: 165 }
      ],
      astrolabes: [
        {
          id: "A1",
          name: "Eclipse Node I",
          x: 200,
          y: 220,
          rings: [
            { label: "Outer", initialAngle: 75, targetAngle: 255 },
            { label: "Mid", initialAngle: 195, targetAngle: 30 },
            { label: "Core", initialAngle: 315, targetAngle: 135 }
          ]
        },
        {
          id: "A2",
          name: "Eclipse Node II",
          x: 490,
          y: 550,
          rings: [
            { label: "Outer", initialAngle: 15, targetAngle: 165 },
            { label: "Mid", initialAngle: 135, targetAngle: 300 },
            { label: "Core", initialAngle: 255, targetAngle: 60 }
          ]
        },
        {
          id: "A3",
          name: "Eclipse Node III",
          x: 1040,
          y: 380,
          rings: [
            { label: "Outer", initialAngle: 285, targetAngle: 105 },
            { label: "Mid", initialAngle: 60, targetAngle: 225 },
            { label: "Core", initialAngle: 180, targetAngle: 345 }
          ]
        }
      ],
      stars: [
        { id: "S1", name: "Mirfak", x: 180, y: 105, vanishPeriod: 7.0, vanishOffset: 0.0 },
        { id: "S2", name: "Algol", x: 420, y: 115, vanishPeriod: 7.0, vanishOffset: 1.5 },
        { id: "S3", name: "Atik", x: 640, y: 110, vanishPeriod: 6.5, vanishOffset: 3.0 },
        { id: "S4", name: "Menkib", x: 860, y: 115, vanishPeriod: 6.5, vanishOffset: 0.8 },
        { id: "S5", name: "Zeta", x: 1060, y: 130, vanishPeriod: 7.0, vanishOffset: 2.2 },
        { id: "S6", name: "Perseus", x: 750, y: 230, vanishPeriod: 6.0, vanishOffset: 1.0 },
        { id: "S7", name: "Gorgonea", x: 480, y: 235, vanishPeriod: 6.0, vanishOffset: 2.8 },
        { id: "S8", name: "Pleione", x: 1080, y: 245, vanishPeriod: 6.5, vanishOffset: 0.4 }
      ],
      constellations: [
        ["S1", "S2", "S3", "S4"],
        ["S7", "S6", "S5", "S8"]
      ],
      recharges: [
        { x: 200, y: 580, maxCharges: 3, cooldown: 8 },
        { x: 750, y: 560, maxCharges: 2, cooldown: 9 }
      ],
      eddies: [
        { type: "patrol", x: 210, y: 310, x2: 210, y2: 520, radius: 32, speed: 195, phase: 0 },
        { type: "orbit", x: 480, y: 380, rx: 85, ry: 115, radius: 30, speed: 2.1, phase: 0 },
        { type: "orbit", x: 760, y: 380, rx: 85, ry: 115, radius: 30, speed: -2.1, phase: 1.5 },
        { type: "figure8", x: 640, y: 210, rx: 190, ry: 55, radius: 30, speed: 1.65, phase: 0.4 },
        { type: "patrol", x: 965, y: 170, x2: 965, y2: 580, radius: 32, speed: 210, phase: 1.1 },
        { type: "patrol", x: 420, y: 615, x2: 810, y2: 615, radius: 28, speed: 195, phase: 0 },
        { type: "patrol", x: 1080, y: 200, x2: 1080, y2: 560, radius: 28, speed: 185, phase: 2.3 },
        { type: "patrol", x: 390, y: 170, x2: 850, y2: 170, radius: 26, speed: 220, phase: 0.9 }
      ]
    },
    {
      id: 8,
      name: "The Final Dawn",
      difficulty: "Extreme",
      timeLimit: 90,
      dashCost: 36,
      ringTolerance: 4,
      batteryDrainOnHit: 30,
      tutorial: "FINAL DAWN: Align all 4 Grand Observatory rigs and lock both celestial sequences before sunrise!",
      spawn: { x: 600, y: 375 },
      reefs: [
        { x: 270, y: 210, w: 70, h: 120 },
        { x: 270, y: 440, w: 70, h: 120 },
        { x: 860, y: 210, w: 70, h: 120 },
        { x: 860, y: 440, w: 70, h: 120 },
        { x: 555, y: 240, w: 90, h: 55 },
        { x: 555, y: 475, w: 90, h: 55 }
      ],
      astrolabes: [
        {
          id: "A1",
          name: "Grand Rig NW",
          x: 150,
          y: 200,
          rings: [
            { label: "Outer", initialAngle: 120, targetAngle: 300 },
            { label: "Mid", initialAngle: 240, targetAngle: 45 },
            { label: "Core", initialAngle: 30, targetAngle: 195 }
          ]
        },
        {
          id: "A2",
          name: "Grand Rig SW",
          x: 150,
          y: 565,
          rings: [
            { label: "Outer", initialAngle: 45, targetAngle: 210 },
            { label: "Mid", initialAngle: 165, targetAngle: 330 },
            { label: "Core", initialAngle: 285, targetAngle: 90 }
          ]
        },
        {
          id: "A3",
          name: "Grand Rig NE",
          x: 1050,
          y: 200,
          rings: [
            { label: "Outer", initialAngle: 315, targetAngle: 135 },
            { label: "Mid", initialAngle: 90, targetAngle: 255 },
            { label: "Core", initialAngle: 195, targetAngle: 15 }
          ]
        },
        {
          id: "A4",
          name: "Grand Rig SE",
          x: 1050,
          y: 565,
          rings: [
            { label: "Outer", initialAngle: 225, targetAngle: 60 },
            { label: "Mid", initialAngle: 15, targetAngle: 180 },
            { label: "Core", initialAngle: 135, targetAngle: 315 }
          ]
        }
      ],
      stars: [
        { id: "S1", name: "Solis-I", x: 160, y: 95, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S2", name: "Helios", x: 370, y: 105, vanishPeriod: 6.5, vanishOffset: 0.5 },
        { id: "S3", name: "Aether", x: 600, y: 95, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S4", name: "Hyperion", x: 830, y: 105, vanishPeriod: 6.5, vanishOffset: 2.5 },
        { id: "S5", name: "Eos", x: 1040, y: 95, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S6", name: "Astraea", x: 430, y: 185, vanishPeriod: 6.0, vanishOffset: 1.2 },
        { id: "S7", name: "Selene", x: 770, y: 185, vanishPeriod: 6.0, vanishOffset: 3.1 },
        { id: "S8", name: "Halcyon", x: 600, y: 175, vanishPeriod: 0, vanishOffset: 0 },
        { id: "S9", name: "Zephyr", x: 1085, y: 375, vanishPeriod: 7.0, vanishOffset: 1.8 }
      ],
      constellations: [
        ["S1", "S2", "S3", "S4", "S5"],
        ["S6", "S8", "S7", "S9"]
      ],
      recharges: [
        { x: 420, y: 375, maxCharges: 2, cooldown: 9 },
        { x: 780, y: 375, maxCharges: 2, cooldown: 9 }
      ],
      eddies: [
        { type: "figure8", x: 600, y: 375, rx: 175, ry: 75, radius: 32, speed: 1.8, phase: 0 },
        { type: "orbit", x: 150, y: 380, rx: 75, ry: 125, radius: 30, speed: 2.2, phase: 0 },
        { type: "orbit", x: 1050, y: 380, rx: 75, ry: 125, radius: 30, speed: -2.2, phase: 1.4 },
        { type: "patrol", x: 380, y: 175, x2: 380, y2: 590, radius: 30, speed: 215, phase: 0 },
        { type: "patrol", x: 820, y: 175, x2: 820, y2: 590, radius: 30, speed: 215, phase: 2.0 },
        { type: "patrol", x: 160, y: 615, x2: 1040, y2: 615, radius: 29, speed: 235, phase: 0.7 },
        { type: "patrol", x: 160, y: 145, x2: 1040, y2: 145, radius: 27, speed: 240, phase: 2.1 },
        { type: "orbit", x: 600, y: 375, rx: 240, ry: 160, radius: 28, speed: 1.35, phase: 0.8 },
        { type: "orbit", x: 600, y: 375, rx: 240, ry: 160, radius: 28, speed: 1.35, phase: 0.8 + Math.PI },
        { type: "patrol", x: 500, y: 315, x2: 700, y2: 435, radius: 26, speed: 185, phase: 0 }
      ]
    }
  ];
})();
