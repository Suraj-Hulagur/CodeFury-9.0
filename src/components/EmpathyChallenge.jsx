import React, { useState, useRef, useEffect, useCallback } from 'react';

// Mini "Try the Experience" empathy simulator.
// Two playable modes: Color Blindness Challenge & Screen-Reader-Only Challenge.
// Each ends with a reveal that ties the struggle back to a real product feature.

const SCREEN_READER_BUTTONS = [
  { id: 'home', label: 'Home' },
  { id: 'help', label: 'Help Center' },
  { id: 'cancel', label: 'Cancel Application' },
  { id: 'settings', label: 'Settings' },
  { id: 'submit', label: 'Submit Application' },
];

function shuffledPositions(count) {
  const positions = [];
  const cols = 3;
  for (let i = 0; i < count; i++) {
    positions.push({
      top: `${10 + Math.floor(i / cols) * 32 + Math.random() * 6}%`,
      left: `${8 + (i % cols) * 30 + Math.random() * 6}%`,
    });
  }
  // shuffle so "Submit" isn't always in the same slot
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }
  return positions;
}

export default function EmpathyChallenge({ speakFeedback }) {
  const [mode, setMode] = useState(null); // null | 'colorblind' | 'screenreader'

  return (
    <div className="panel-card empathy-challenge-card">
      <div className="card-header">
        <h3><i className="fa-solid fa-heart-pulse"></i> Try the Experience</h3>
        {mode && (
          <button type="button" className="secondary-btn btn-cyan" style={{ padding: '5px 10px', fontSize: '0.65rem' }} onClick={() => setMode(null)}>
            <i className="fa-solid fa-arrow-rotate-left"></i> Change Mode
          </button>
        )}
      </div>

      <div className="card-body">
        <p style={{ fontSize: '0.75rem', color: '#a0aabf', margin: 0 }}>
          Step into a short task under a real accessibility constraint, then see the feature that fixes it.
        </p>

        {!mode && (
          <div className="empathy-mode-picker">
            <button type="button" className="empathy-mode-btn" onClick={() => setMode('colorblind')}>
              <i className="fa-solid fa-droplet"></i>
              <strong>Color Blindness Challenge</strong>
              <span>Find the error using color alone.</span>
            </button>
            <button type="button" className="empathy-mode-btn" onClick={() => setMode('screenreader')}>
              <i className="fa-solid fa-headphones"></i>
              <strong>Screen-Reader-Only Challenge</strong>
              <span>Find Submit using only sound.</span>
            </button>
          </div>
        )}

        {mode === 'colorblind' && <ColorBlindChallenge />}
        {mode === 'screenreader' && <ScreenReaderChallenge speakFeedback={speakFeedback} />}
      </div>
    </div>
  );
}

// ───────────────────────── Color Blindness Challenge ─────────────────────────
function ColorBlindChallenge() {
  const [stage, setStage] = useState('intro'); // intro | playing | done
  const [chips, setChips] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [result, setResult] = useState(null); // 'correct' | 'wrong'

  const buildChips = () => {
    const errorIndex = Math.floor(Math.random() * 6);
    const arr = Array.from({ length: 6 }, (_, i) => ({
      id: i,
      isError: i === errorIndex,
    }));
    return arr;
  };

  const start = () => {
    setChips(buildChips());
    setAttempts(0);
    setResult(null);
    setStage('playing');
  };

  const handleTap = (chip) => {
    setAttempts((a) => a + 1);
    if (chip.isError) {
      setResult('correct');
      setStage('done');
    } else {
      setResult('wrong');
    }
  };

  return (
    <div className="empathy-stage">
      {stage === 'intro' && (
        <div className="empathy-intro">
          <p>Six application status tiles will appear, identical in shape, icon and text. Only one is a rejected application — shown only through its color. Tap it.</p>
          <button type="button" className="primary-btn" onClick={start}>
            <i className="fa-solid fa-play"></i> Start Challenge
          </button>
        </div>
      )}

      {stage === 'playing' && (
        <>
          <div className="colorblind-grid" style={{ filter: 'url(#deuteranopia)' }}>
            {chips.map((chip) => (
              <button
                type="button"
                key={chip.id}
                className={`colorblind-chip ${chip.isError ? 'is-error' : 'is-ok'}`}
                onClick={() => handleTap(chip)}
              >
                <i className="fa-solid fa-file-lines"></i>
                Application #{100 + chip.id}
              </button>
            ))}
          </div>
          {result === 'wrong' && (
            <p className="empathy-hint">Not this one. Notice there's no icon or label telling you which is which — only the color, which is exactly what this filter hides.</p>
          )}
          <p className="empathy-meta">Attempts: {attempts}</p>
        </>
      )}

      {stage === 'done' && (
        <div className="empathy-reveal">
          <div className="empathy-reveal-badge"><i className="fa-solid fa-circle-check"></i></div>
          <h4>That's what color-only design feels like.</h4>
          <p>
            It took {attempts} {attempts === 1 ? 'tap' : 'taps'} because color was the <strong>only</strong> signal.
            That's why every status in this app pairs color with an icon and text label, and why we built the
            <strong> Protanopia / Deuteranopia / Tritanopia / Achromatopsia simulators</strong> above — so designers
            can catch color-only cues before real users hit them.
          </p>
          <button type="button" className="secondary-btn btn-cyan" onClick={start}>
            <i className="fa-solid fa-rotate"></i> Try Again
          </button>
        </div>
      )}
    </div>
  );
}

// ───────────────────────── Screen-Reader-Only Challenge ─────────────────────────
function ScreenReaderChallenge({ speakFeedback }) {
  const [stage, setStage] = useState('intro'); // intro | playing | done
  const [buttons, setButtons] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [taps, setTaps] = useState(0);
  const containerRef = useRef(null);
  const timerRef = useRef(null);

  const speak = useCallback((text) => {
    if (typeof speakFeedback === 'function') {
      speakFeedback(text);
    } else if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(u);
    }
  }, [speakFeedback]);

  const start = () => {
    const positions = shuffledPositions(SCREEN_READER_BUTTONS.length);
    setButtons(SCREEN_READER_BUTTONS.map((b, i) => ({ ...b, ...positions[i] })));
    setTaps(0);
    setStartTime(Date.now());
    setElapsed(0);
    setStage('playing');
    speak('Screen is dark. Tab through the controls, listen to each name, and press Enter on Submit Application.');
  };

  useEffect(() => {
    if (stage !== 'playing') return;
    timerRef.current = setInterval(() => {
      setElapsed(((Date.now() - startTime) / 1000).toFixed(1));
    }, 100);
    return () => clearInterval(timerRef.current);
  }, [stage, startTime]);

  useEffect(() => {
    if (stage === 'playing' && containerRef.current) {
      const first = containerRef.current.querySelector('button');
      if (first) first.focus();
    }
  }, [stage]);

  const handleFocus = (label) => speak(label);

  const handleActivate = (btn) => {
    setTaps((t) => t + 1);
    if (btn.id === 'submit') {
      clearInterval(timerRef.current);
      speak('Correct. Submit Application found.');
      setStage('done');
    } else {
      speak(`${btn.label}. Not the target. Keep listening.`);
    }
  };

  return (
    <div className="empathy-stage">
      {stage === 'intro' && (
        <div className="empathy-intro">
          <p>The screen will go black. Five controls are hidden on it with no visible labels. Use <strong>Tab</strong> to move between them and <strong>Enter</strong> to activate — each one is read aloud as you land on it. Find "Submit Application" as fast as you can.</p>
          <button type="button" className="primary-btn" onClick={start}>
            <i className="fa-solid fa-play"></i> Start Challenge
          </button>
        </div>
      )}

      {stage === 'playing' && (
        <>
          <div className="screenreader-blackout" ref={containerRef}>
            <span className="screenreader-timer">{elapsed}s &middot; {taps} tries</span>
            {buttons.map((btn) => (
              <button
                type="button"
                key={btn.id}
                className="screenreader-hidden-btn"
                style={{ top: btn.top, left: btn.left }}
                onFocus={() => handleFocus(btn.label)}
                onClick={() => handleActivate(btn)}
                aria-label={btn.label}
              >
                <span className="sr-only-visual-dot" />
              </button>
            ))}
          </div>
          <p className="empathy-hint">Tab between controls, listen, press Enter/click on "Submit Application".</p>
        </>
      )}

      {stage === 'done' && (
        <div className="empathy-reveal">
          <div className="empathy-reveal-badge"><i className="fa-solid fa-circle-check"></i></div>
          <h4>That's browsing with a screen reader.</h4>
          <p>
            You found it in <strong>{elapsed}s</strong> after <strong>{taps}</strong> {taps === 1 ? 'try' : 'tries'} — using sound alone,
            the same way a blind user navigates every page. This is exactly why we built <strong>Text-to-Speech across the app</strong>:
            every button, field and status is announced, not just shown.
          </p>
          <button type="button" className="secondary-btn btn-cyan" onClick={start}>
            <i className="fa-solid fa-rotate"></i> Try Again
          </button>
        </div>
      )}
    </div>
  );
}
