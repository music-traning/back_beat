// ============================================================
// src/i18n/en.ts
// English translations — mirrors the structure of ja.ts exactly
// ============================================================

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const en: Record<string, any> = {
  app: {
    title: 'BackBeat Trainer',
    tagline: 'Train Your Inner Clock',
  },

  nav: {
    trainer: 'Trainer',
    masters: 'Masters',
    calibration: 'Calibration',
    records: 'Records',
  },

  masters: {
    A: {
      name: 'The Grid',
      subtitle: 'Precision Machine',
      philosophy: 'Emotion is irrelevant. Divide time mathematically.',
      feedback: {
        just: 'Perfect.',
        early: "Don't rush. The grid does not wait.",
        late: "Don't drag. Time is impartial.",
        miss: 'The grid is merciless. But getting closer has meaning.',
      },
    },
    B: {
      name: 'Deep Pocket',
      subtitle: 'Guardian of the Groove',
      philosophy: "Don't rush. Sit down in the deepest pocket of the beat.",
      feedback: {
        just: "That's it. The bottom of the pocket.",
        early: "Don't hurry. Sit in the deepest part of the beat.",
        late: "Too far back. The pocket is deep, but don't fall through.",
        miss: 'Find the pocket.',
      },
    },
    C: {
      name: 'The Driver',
      subtitle: 'Embodiment of Propulsion',
      philosophy: 'Push the band forward. You are the one cutting through the scenery.',
      feedback: {
        just: 'Yes! Pull the band!',
        early: 'Too far ahead. Propulsion lives inside control.',
        late: 'Push the band. You are the one cutting the path.',
        miss: 'Start the engine.',
      },
    },
    D: {
      name: 'The Void',
      subtitle: 'The Inner Clock',
      philosophy: 'Do not listen to external sounds. Trust the pulse inside you.',
      feedback: {
        just: 'The clock inside you is running.',
        early: "Don't listen to the outside. Don't be rushed.",
        late: 'Time flows. Are you flowing with it?',
        miss: 'Do not listen to external sounds. Trust the pulse inside you.',
      },
    },
    E: {
      name: 'The Wave',
      subtitle: 'Soul of Swing',
      philosophy: "Time is not a straight line. It's a wave. Ride it, don't resist.",
      feedback: {
        just: 'You rode the wave.',
        early: 'The wave will wait. Flow, do not force.',
        late: "Don't let the wave pass you.",
        miss: "Time is not a straight line. It's a wave. Ride it, don't resist.",
      },
    },
    F: {
      name: 'Echo',
      subtitle: 'Self-Confrontation',
      philosophy: 'The sound you made — that is the answer. Listen to yourself.',
      comingSoon: 'Coming Soon',
      description: 'Analyzes your own playing and reflects it back. An interactive master of self-dialogue.',
      feedback: {
        just: 'Your sound echoed back.',
        early: "Don't rush.",
        late: "Don't drag.",
        miss: 'Listen.',
      },
    },
    G: {
      name: 'Chaos',
      subtitle: 'Tempo Fluctuation',
      philosophy: 'A perfect tempo is an illusion. Live with the swing.',
      comingSoon: 'Coming Soon',
      description: 'The tempo shifts subtly. Can you follow? Always feel the tempo of this exact moment.',
      feedback: {
        just: 'Truth lives within the fluctuation.',
        early: "Don't rush.",
        late: "Don't drag.",
        miss: "Don't be consumed by chaos.",
      },
    },
    H: {
      name: 'The Mirror',
      subtitle: 'Self-Awareness',
      philosophy: 'This is your habit. Do you like what you see?',
      comingSoon: 'Coming Soon',
      description: 'Analyzes your tendencies and uses them as the judgment standard.',
      feedback: {
        just: 'The mirror smiles.',
        early: 'You rushed again.',
        late: 'You dragged again.',
        miss: 'Face yourself in the mirror.',
      },
    },
  },

  controls: {
    bpm: 'BPM',
    tapTempo: 'Tap to set tempo',
    tapApplied: '✓ Applied',
    tapHint: 'Tap 3+ times',
    swing: 'Swing',
    swingLabels: {
      straight: 'Straight',
      lightSwing: 'Light swing',
      shuffle: 'Shuffle',
      triplet: 'Triplet',
    },
    muteMode: {
      label: 'Mute Mode',
      off: 'Off',
      '4-1': '4-1 Click',
      'backbeat-only': 'Backbeat Only',
      'every-other': 'Every Other Bar',
    },
    countIn: {
      label: 'Count-In',
      bars0: 'None',
      bars1: '1 Bar',
      bars2: '2 Bars',
    },
    blindMode: 'Practice Mode (Blind)',
    blindModeDesc: 'Hides all visual timing feedback',
    footBeat: {
      label: 'Foot Beat',
      backbeat: 'Beats 2 & 4 (Backbeat)',
      downbeat: 'Beats 1 & 3 (Downbeat)',
    },
    start: 'Start',
    stop: 'Stop',
    mic: 'Mic Input',
    micThreshold: 'Sensitivity',
  },

  calibration: {
    title: 'Calibration',
    subtitle: 'Latency Compensation',
    // ─ Manual ─
    manual: 'Manual Calibration',
    manualTitle: 'Manual Setting',
    manualDesc: 'Adjust the offset to compensate for your device\'s audio latency.',
    manualPositive: '+ (positive): Your taps register as EARLY → delays the output',
    manualNegative: '− (negative): Your taps register as LATE → advances the output',
    manualRange: 'Typical range: −100ms to +100ms for most devices.',
    manualOffset: 'Offset (ms)',
    noOffset: 'No offset applied (default)',
    offsetDelaying: 'Delaying output by {{ms}}ms',
    offsetAdvancing: 'Advancing output by {{ms}}ms',
    offset: 'Offset',
    resetTo0: 'Reset to 0',
    // ─ Auto ─
    auto: 'Auto Calibration',
    autoTitle: 'Auto Calibration',
    autoDesc:
      'Play a series of clicks and tap along. The app measures the difference between when you tap and when the click sounds, then calculates the average offset automatically.',
    autoStart: 'Start Auto Calibration',
    autoMeasuring: 'Measuring... ({attempt}/{total})',
    autoResult: 'Result: {ms}ms',
    autoApply: 'Apply This Value',
    useAuto: 'Use Auto-Measured Value',
    effectiveOffset: 'Current Effective Offset',
    reset: 'Reset',
    // ─ Status messages ─
    listening: 'Listen to the clicks and tap along...',
    attempt: 'Round {{n}}/{{total}} — tap along with the clicks',
    roundComplete: 'Round complete! Preparing next round...',
    complete: 'Calibration complete — detected offset: {{ms}}ms',
    detectedOffset: 'Detected Offset',
    apply: 'Apply',
    cancel: 'Cancel',
    manualFullDesc:
      'Every device has a different audio latency. Follow these steps:\n\n1. Start the metronome and clap along with the click\n2. Many "Early" results → increase the offset (positive)\n3. Many "Late" results → decrease the offset (negative)\n4. Adjust in ±5ms steps until "Just" results increase\n\n※ Smartphones typically have 50–150ms of latency',
    autoFullDesc:
      'Outputs a test tone through the speaker and captures it via microphone to automatically measure round-trip latency.\n\nNotes:\n· Use in a quiet environment\n· Keep the path between speaker and mic clear\n· Measures 3 times and uses the median\n· Not accurate with headphones',
  },

  records: {
    title: 'Practice Records',
    noData: 'No records yet. Start training!',
    justRate: 'Just Rate',
    sessions: 'Sessions',
    totalTime: 'Total Practice Time',
    clearData: 'Clear Data',
    clearConfirm: 'Delete all practice records? This action cannot be undone.',
    charts: {
      justHistory: 'Just Rate History',
      bpmHeatmap: 'Performance by BPM Range',
      masterStats: 'Stats by Master',
    },
    bias: {
      early: 'Rushing Tendency',
      late: 'Dragging Tendency',
      balanced: 'Well Balanced',
    },
    minutes: 'min',
    seconds: 'sec',
  },

  // ─── Help ──────────────────────────────────────────────────────────────────
  help: {
    close: 'Close',
    title: 'Help',

    trainer: {
      title: 'How to Use the Trainer',
      sec: {
        start: {
          heading: 'Getting Started',
          1: 'Open the "Masters" tab and choose your training style',
          2: 'Set the tempo using the BPM slider or TAP button',
          3: 'Choose a count-in (0, 1, or 2 bars)',
          4: 'Press the ▶ Start button',
          5: 'Clap or play on beats 2 & 4 (the backbeat) along with the click',
        },
        circle: {
          heading: 'Reading the Circle',
          1: 'One full revolution = one bar (4 beats)',
          2: 'A dot moves around the circle showing the current beat position',
          3: 'When you hit, the circle flashes Just / Early / Late in color',
          note: 'The semi-transparent arc shows the current master\'s "Just Zone" (acceptable range)',
        },
        judgment: {
          heading: 'Judgment Types',
          just: 'JUST — Perfect timing. Your hit landed in the Just Zone',
          early: 'EARLY (rushing) — You hit before the beat',
          late: 'LATE (dragging) — You hit after the beat',
          miss: 'MISS — Outside detection window or mic not triggered',
        },
        controls: {
          heading: 'Control Details',
          bpm: 'BPM — Use slider or +/− buttons. Range: 40–240',
          tap: 'TAP — Tap several times in rhythm to auto-calculate tempo',
          swing: 'Swing — 0% = straight / 100% = full shuffle',
          mute: 'Mute Mode — Gradually removes the click to train your inner clock',
        },
        blind: {
          heading: 'Blind Mode',
          desc: 'Hides all visual feedback — Just/Early/Late displays disappear. Rely on feel alone. Try this once you feel confident!',
        },
        mic: {
          heading: 'Using Mic Input',
          1: 'Press the mic button to enable (browser will ask for permission the first time)',
          2: 'Adjust the sensitivity slider to set the attack detection threshold (≈0.12 for clapping)',
        },
        legend: {
          heading: 'Judgment Color Legend',
          just: 'JUST',
          early: 'EARLY',
          late: 'LATE',
          miss: 'MISS',
        },
      },
    },

    masters: {
      title: 'About the Masters',
      sec: {
        what: {
          heading: 'What Are Masters?',
          desc: 'Each master has their own "Just" judgment philosophy. The same timing can be JUST for one master and EARLY or LATE for another. Choose the master that matches your goal.',
        },
        list: {
          heading: 'Available Masters',
          A: 'The Grid — Mathematical precision. Just window ±5ms. Most demanding.',
          B: 'Deep Pocket — Sitting slightly behind is Just (+8 to +20ms). For funk & groove.',
          C: 'The Driver — Sitting slightly ahead is Just (−12 to −3ms). Pull the band forward.',
          D: 'The Void — The click nearly disappears. Only your inner clock remains.',
          E: 'The Wave — Can you ride the swung beat? Great for learning shuffle rhythm.',
          note: 'Masters F–H (Echo / Chaos / The Mirror) are coming soon',
        },
        difficulty: {
          heading: 'Difficulty Guide',
          desc: 'A narrower Just window means harder. Beginners should start with Deep Pocket or The Wave for a wider window before tackling The Grid.',
        },
        locked: {
          heading: 'Locked Masters',
          desc: '"Coming Soon" masters are in development. Echo mirrors your playing. Chaos fluctuates the tempo. The Mirror uses your own habits against you.',
        },
      },
    },

    calibration: {
      title: 'How Calibration Works',
      sec: {
        why: {
          heading: 'Why Calibrate?',
          desc: 'Every device has audio latency. Smartphones: 50–150ms, PCs: 10–50ms. Without compensation, you may be judged EARLY or LATE even when you\'re right on time.',
        },
        manual: {
          heading: 'Manual Calibration',
          1: 'Start the metronome and clap exactly on the click',
          2: 'Many EARLY results → increase the offset value (positive direction)',
          3: 'Many LATE results → decrease the offset value (negative direction)',
          4: 'Adjust in ±5ms steps until JUST results are maximized',
          note: 'Start from ±0ms and adjust gradually while practicing',
        },
        auto: {
          heading: 'Auto Calibration',
          1: 'Plays a test tone through the speaker and captures it via mic to measure round-trip latency',
          2: 'Measures 3 times and takes the median (removes outliers)',
          3: 'Press "Apply This Value" after measurement to use immediately',
          note: 'Use in a quiet room without headphones. Headphones prevent accurate measurement.',
        },
      },
    },

    records: {
      title: 'Reading Your Records',
      sec: {
        justGraph: {
          heading: 'Just Rate Graph',
          desc: 'Records accumulate with each session. A rising Just rate is proof of improvement. Filter by master to compare your progress.',
        },
        heatmap: {
          heading: 'BPM Heatmap',
          desc: 'Shows which BPM ranges give the highest Just rate and which tempos need work. Use this to target your weak spots.',
        },
        masterStats: {
          heading: 'Stats by Master',
          desc: 'Shows average Just rate and Early/Late bias per master. See at a glance which master you\'re improving fastest with.',
        },
        bias: {
          heading: 'Rush / Drag Tendency',
          early: 'Rushing — Many EARLY: try increasing calibration offset, or consciously sit behind the beat',
          late: 'Dragging — Many LATE: try decreasing calibration offset, or push forward with intent',
          balanced: 'Well Balanced — Even Early/Late split. Keep attacking the Just zone!',
        },
        clear: {
          heading: 'Clearing Data',
          desc: 'The "Clear Data" button permanently deletes all practice records.',
          warn: 'This cannot be undone. Only do this if you truly want to start fresh.',
        },
      },
    },
  },

  errors: {
    micDenied: 'Microphone access was denied. Please check your browser settings.',
    audioContextFailed: 'Failed to initialize the audio system. Please reload the page.',
    calibrationFailed: 'Calibration failed. Please try again in a quiet environment.',
    calibrationTimeout: 'Measurement timed out. Please increase the speaker volume.',
  },

  common: {
    ms: 'ms',
    bpm: 'BPM',
    percent: '%',
    close: 'Close',
    apply: 'Apply',
    cancel: 'Cancel',
    reset: 'Reset',
    loading: 'Loading...',
  },
};
