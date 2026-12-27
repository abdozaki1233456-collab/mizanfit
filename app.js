// MizanFit v2 (مِيزان) — Creative Offline-First Home Workout & Health PWA
// Features: Animated Motion Demos, Video Tutorial Links, Voice Coach, Muscle Map,
// Custom Workout Builder, XP & Badges, Weekly Chart, Weight Log, Box Breathing, Knee Care.

const STORAGE_KEY = 'mizanfit_abdo_v1';

// --- Service Worker & Native Install Prompt ---
let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const btn = document.getElementById('btn-install');
  if (btn) btn.classList.remove('hidden');
});
window.triggerInstall = async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  const { outcome } = await deferredInstallPrompt.userChoice;
  if (outcome === 'accepted') {
    const btn = document.getElementById('btn-install');
    if (btn) btn.classList.add('hidden');
    showToast(isAr() ? 'تم تثبيت مِيزان على جهازك!' : 'MizanFit installed!');
  }
  deferredInstallPrompt = null;
};
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// --- Icons ---
const ICONS = {
  home: '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V19a1 1 0 0 0 1 1h4v-5h4v5h4a1 1 0 0 0 1-1V9.5"/></svg>',
  dumbbell: '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5L17.5 17.5"/><path d="M21 21l-1-1"/><path d="M3 3l1 1"/><path d="M18 22l4-4"/><path d="M2 6l4-4"/><path d="M3 10l7-7"/><path d="M14 21l7-7"/></svg>',
  desk: '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  heart: '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.6L12 20l-7.5-7.4a5 5 0 1 1 7.5-6.6 5 5 0 1 1 7.5 6.6z"/></svg>',
  user: '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
  sun: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  volOn: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/></svg>',
  volOff: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
  play: '<svg class="icon-sm" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg class="icon-sm" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
  check: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  shield: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  drop: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
  flame: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
  plus: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  video: '<svg class="icon-sm" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z"/></svg>',
  mic: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>',
  trash: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
  trophy: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>',
  x: '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
};

// ============================================================================
//  Two-Keyframe Looping Animated Exercise Motion Demos (Start ↔ Peak Pose!)
// ============================================================================
function animatedPoseSVG(pose, accent = '#10B981', showGlow = true) {
  const mat = '<line x1="12" y1="84" x2="128" y2="84" stroke="currentColor" stroke-opacity="0.2" stroke-width="4" stroke-linecap="round"/>';
  const s = (op = 1) => `stroke="${accent}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-opacity="${op}"`;
  const h = `fill="${accent}"`;
  const glow = (cx, cy, r = 10) => showGlow ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#F59E0B" opacity="0.5" class="muscle-glow"/>` : '';

  // Frame A (Start) & Frame B (Peak contraction) -> smooth CSS keyframe motion loop
  const frames = {
    bridge: {
      a: `${mat}${glow(70,74,9)}<circle cx="32" cy="70" r="6.5" ${h}/><path d="M38 74L72 74L94 56L106 80" ${s()}/>`,
      b: `${mat}${glow(74,55,11)}<circle cx="32" cy="70" r="6.5" ${h}/><path d="M38 74L74 52L96 80" ${s()}/><line x1="96" y1="80" x2="108" y2="80" ${s()}/>`
    },
    pushup: {
      a: `${mat}${glow(86,44,10)}<circle cx="102" cy="36" r="6.5" ${h}/><path d="M95 42L28 76" ${s()}/><path d="M84 48L88 80" ${s()}/>`,
      b: `${mat}${glow(84,60,11)}<circle cx="102" cy="56" r="6.5" ${h}/><path d="M95 60L28 76" ${s()}/><path d="M84 62L78 70L88 80" ${s()}/>`
    },
    incline_pushup: {
      a: `${mat}<rect x="98" y="42" width="22" height="42" rx="3" fill="currentColor" fill-opacity="0.14"/>${glow(76,34,9)}<circle cx="88" cy="22" r="6.5" ${h}/><path d="M82 29L32 78" ${s()}/><path d="M74 37L102 45" ${s()}/>`,
      b: `${mat}<rect x="98" y="42" width="22" height="42" rx="3" fill="currentColor" fill-opacity="0.14"/>${glow(84,48,11)}<circle cx="96" cy="34" r="6.5" ${h}/><path d="M90 40L32 78" ${s()}/><path d="M84 46L102 45" ${s()}/>`
    },
    pike: {
      a: `${mat}${glow(88,36,10)}<circle cx="92" cy="44" r="6.5" ${h}/><path d="M36 78L62 28L96 58" ${s()}/><path d="M96 58L104 80" ${s()}/>`,
      b: `${mat}${glow(90,52,11)}<circle cx="96" cy="64" r="6.5" ${h}/><path d="M36 78L62 34L98 66" ${s()}/><path d="M98 66L104 80" ${s()}/>`
    },
    plank: {
      a: `${mat}${glow(66,60,11)}<circle cx="102" cy="52" r="6.5" ${h}/><path d="M94 56L28 68" ${s()}/><path d="M86 58L86 78L102 78" ${s()}/><path d="M28 68L26 80" ${s()}/>`,
      b: `${mat}${glow(66,57,13)}<circle cx="102" cy="50" r="6.5" ${h}/><path d="M94 54L28 66" ${s()}/><path d="M86 56L86 78L102 78" ${s()}/><path d="M28 66L26 80" ${s()}/>`
    },
    hollow: {
      a: `${mat}${glow(68,72,11)}<circle cx="34" cy="64" r="6.5" ${h}/><path d="M18 52L40 70Q70 82 100 70L122 54" ${s()}/>`,
      b: `${mat}${glow(68,70,13)}<circle cx="36" cy="58" r="6.5" ${h}/><path d="M20 44L42 66Q70 80 98 66L118 46" ${s()}/>`
    },
    side_plank: {
      a: `${mat}${glow(60,64,10)}<circle cx="96" cy="44" r="6.5" ${h}/><path d="M90 50L28 76" ${s()}/><path d="M82 56L82 78" ${s()}/>`,
      b: `${mat}${glow(60,58,12)}<circle cx="96" cy="38" r="6.5" ${h}/><path d="M90 44L28 76" ${s()}/><path d="M82 50L82 78" ${s()}/><path d="M68 54L68 24" ${s(0.75)}/>`
    },
    slr: {
      a: `${mat}${glow(82,70,9)}<circle cx="28" cy="70" r="6.5" ${h}/><path d="M36 74L114 74" ${s()}/><path d="M74 74L92 58L106 78" ${s(0.45)}/>`,
      b: `${mat}${glow(88,52,11)}<circle cx="28" cy="70" r="6.5" ${h}/><path d="M36 74L74 74L104 34" ${s()}/><path d="M74 74L92 58L106 78" ${s(0.45)}/>`
    },
    heel_slide: {
      a: `${mat}${glow(96,74,9)}<circle cx="28" cy="70" r="6.5" ${h}/><path d="M36 74L116 74" ${s()}/>`,
      b: `${mat}${glow(92,58,11)}<circle cx="28" cy="70" r="6.5" ${h}/><path d="M36 74L74 74L90 52L104 78" ${s()}/>`
    },
    clamshell: {
      a: `${mat}${glow(74,70,9)}<circle cx="30" cy="64" r="6.5" ${h}/><path d="M38 68L70 72L94 64L108 72" ${s()}/><path d="M70 72L96 76L108 72" ${s(0.45)}/>`,
      b: `${mat}${glow(78,58,11)}<circle cx="30" cy="64" r="6.5" ${h}/><path d="M38 68L70 72L90 42L108 70" ${s()}/><path d="M70 72L96 76L108 70" ${s(0.45)}/>`
    },
    wall_sit: {
      a: `<line x1="34" y1="14" x2="34" y2="86" stroke="currentColor" stroke-opacity="0.22" stroke-width="5" stroke-linecap="round"/>${glow(66,62,10)}<circle cx="48" cy="24" r="6.5" ${h}/><path d="M48 32L48 56L84 62L86 84" ${s()}/>`,
      b: `<line x1="34" y1="14" x2="34" y2="86" stroke="currentColor" stroke-opacity="0.22" stroke-width="5" stroke-linecap="round"/>${glow(66,66,12)}<circle cx="48" cy="28" r="6.5" ${h}/><path d="M48 36L48 60L84 66L86 84" ${s()}/>`
    },
    dead_bug: {
      a: `${mat}${glow(62,72,10)}<circle cx="32" cy="70" r="6.5" ${h}/><path d="M40 74L78 74" ${s()}/><path d="M48 72L48 38" ${s()}/><path d="M78 74L78 52L102 52" ${s()}/>`,
      b: `${mat}${glow(62,72,12)}<circle cx="32" cy="70" r="6.5" ${h}/><path d="M40 74L78 74" ${s()}/><path d="M48 72L18 46" ${s()}/><path d="M78 74L116 62" ${s()}/><path d="M78 74L78 52L100 52" ${s(0.45)}/>`
    },
    bird_dog: {
      a: `${mat}${glow(64,52,10)}<circle cx="88" cy="40" r="6.5" ${h}/><path d="M80 46L48 52" ${s()}/><path d="M76 48L76 80" ${s()}/><path d="M48 52L48 80" ${s()}/>`,
      b: `${mat}${glow(64,50,12)}<circle cx="88" cy="40" r="6.5" ${h}/><path d="M80 46L48 52" ${s()}/><path d="M76 47L118 36" ${s()}/><path d="M76 47L76 80" ${s(0.5)}/><path d="M48 52L16 42" ${s()}/><path d="M48 52L48 80" ${s(0.5)}/>`
    },
    cat_cow: {
      a: `${mat}${glow(68,58,11)}<circle cx="96" cy="44" r="6.5" ${h}/><path d="M88 48Q68 68 48 52" ${s()}/><path d="M86 50L86 80" ${s()}/><path d="M48 52L48 80" ${s()}/>`,
      b: `${mat}${glow(68,36,11)}<circle cx="96" cy="52" r="6.5" ${h}/><path d="M88 50Q68 24 48 52" ${s()}/><path d="M86 50L86 80" ${s()}/><path d="M48 52L48 80" ${s()}/>`
    },
    superman: {
      a: `${mat}${glow(70,74,10)}<circle cx="104" cy="68" r="6.5" ${h}/><path d="M122 76L94 74L44 76L18 76" ${s()}/>`,
      b: `${mat}${glow(70,64,12)}<circle cx="104" cy="52" r="6.5" ${h}/><path d="M122 44L94 58Q70 76 44 64L18 50" ${s()}/>`
    },
    snow_angel: {
      a: `${mat}${glow(70,40,10)}<circle cx="70" cy="24" r="6.5" ${h}/><path d="M70 32L70 76" ${s()}/><path d="M70 40L44 58M70 40L96 58" ${s()}/><path d="M70 76L56 84M70 76L84 84" ${s(0.6)}/>`,
      b: `${mat}${glow(70,36,12)}<circle cx="70" cy="24" r="6.5" ${h}/><path d="M70 32L70 76" ${s()}/><path d="M70 40L46 18M70 40L94 18" ${s()}/><path d="M70 76L56 84M70 76L84 84" ${s(0.6)}/>`
    },
    towel_row: {
      a: `<line x1="112" y1="12" x2="112" y2="86" stroke="currentColor" stroke-opacity="0.25" stroke-width="5"/>${glow(64,46,10)}<circle cx="52" cy="30" r="6.5" ${h}/><path d="M56 36L74 80" ${s()}/><path d="M60 44L110 44" stroke="#38BDF8" stroke-width="3.5" stroke-dasharray="4 2"/>`,
      b: `<line x1="112" y1="12" x2="112" y2="86" stroke="currentColor" stroke-opacity="0.25" stroke-width="5"/>${glow(76,42,12)}<circle cx="72" cy="24" r="6.5" ${h}/><path d="M74 30L74 80" ${s()}/><path d="M74 42L110 44" stroke="#38BDF8" stroke-width="3.5" stroke-dasharray="4 2"/>`
    },
    chin_tuck: {
      a: `${glow(76,28,9)}<circle cx="78" cy="28" r="8.5" ${h}/><path d="M72 38L66 80" ${s()}/><path d="M70 48L50 66M70 48L90 66" ${s(0.6)}/>`,
      b: `${glow(66,28,11)}<circle cx="66" cy="28" r="8.5" ${h}/><path d="M66 38L66 80" ${s()}/><path d="M66 48L46 66M66 48L86 66" ${s(0.6)}/><path d="M96 28L80 28M85 23L80 28L85 33" stroke="#38BDF8" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    },
    wall_slide: {
      a: `<line x1="70" y1="12" x2="70" y2="86" stroke="currentColor" stroke-opacity="0.14" stroke-width="5"/>${glow(70,40,10)}<circle cx="70" cy="26" r="6.5" ${h}/><path d="M70 34L70 78" ${s()}/><path d="M44 42L44 54L70 50L96 54L96 42" ${s()}/>`,
      b: `<line x1="70" y1="12" x2="70" y2="86" stroke="currentColor" stroke-opacity="0.14" stroke-width="5"/>${glow(70,32,12)}<circle cx="70" cy="26" r="6.5" ${h}/><path d="M70 34L70 78" ${s()}/><path d="M46 18L46 40L70 44L94 40L94 18" ${s()}/>`
    },
    stretch: {
      a: `${mat}${glow(62,40,10)}<circle cx="48" cy="30" r="6.5" ${h}/><path d="M48 38L48 66L84 66" ${s()}/><path d="M52 46L82 32" ${s(0.7)}/>`,
      b: `${mat}${glow(68,36,12)}<circle cx="52" cy="28" r="6.5" ${h}/><path d="M52 36L52 66L88 66" ${s()}/><path d="M56 44L92 26" ${s(0.95)}/>`
    },
    figure_four: {
      a: `${mat}${glow(74,60,10)}<circle cx="30" cy="70" r="6.5" ${h}/><path d="M38 74L74 74L92 50L106 78" ${s()}/><path d="M74 74L92 58" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>`,
      b: `${mat}${glow(70,54,12)}<circle cx="30" cy="70" r="6.5" ${h}/><path d="M38 74L68 74L84 42L100 66" ${s()}/><path d="M68 74L82 50" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>`
    },
    calf: {
      a: `${mat}${glow(68,66,9)}<circle cx="70" cy="22" r="6.5" ${h}/><path d="M70 30L70 56L62 80M70 56L78 80" ${s()}/>`,
      b: `${mat}${glow(68,60,11)}<circle cx="70" cy="14" r="6.5" ${h}/><path d="M70 22L70 48L62 72M70 48L78 72" ${s()}/><path d="M62 72L60 80M78 72L80 80" ${s(0.8)}/>`
    },
    hinge: {
      a: `${mat}${glow(60,54,10)}<circle cx="64" cy="22" r="6.5" ${h}/><path d="M64 30L64 56L58 82M64 56L70 82" ${s()}/>`,
      b: `${mat}${glow(54,50,12)}<circle cx="96" cy="36" r="6.5" ${h}/><path d="M88 40L52 50L52 82M52 50L64 82" ${s()}/>`
    },
    shoulder_tap: {
      a: `${mat}${glow(86,44,10)}<circle cx="98" cy="40" r="6.5" ${h}/><path d="M90 45L32 76" ${s()}/><path d="M82 50L86 80" ${s()}/>`,
      b: `${mat}${glow(82,48,12)}<circle cx="98" cy="40" r="6.5" ${h}/><path d="M90 45L32 76" ${s()}/><path d="M82 50L86 80" ${s()}/><path d="M82 50L90 42" stroke="#38BDF8" stroke-width="4.5" stroke-linecap="round"/>`
    },
    wrist: {
      a: `${glow(88,50,9)}<circle cx="70" cy="26" r="6.5" ${h}/><path d="M70 34L70 76" ${s()}/><path d="M52 50L88 50" ${s()}/><path d="M88 50L98 38" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>`,
      b: `${glow(88,50,11)}<circle cx="70" cy="26" r="6.5" ${h}/><path d="M70 34L70 76" ${s()}/><path d="M52 50L88 50" ${s()}/><path d="M88 50L98 62" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>`
    },
    thoracic: {
      a: `${mat}${glow(58,56,9)}<circle cx="34" cy="64" r="6.5" ${h}/><path d="M42 66L82 66L104 78" ${s()}/><path d="M50 66L82 62" ${s()}/>`,
      b: `${mat}${glow(58,46,12)}<circle cx="34" cy="64" r="6.5" ${h}/><path d="M42 66L82 66L104 78" ${s()}/><path d="M50 66L74 28" ${s()}/>`
    },
    walk: {
      a: `${mat}<circle cx="68" cy="20" r="6.5" ${h}/><path d="M68 28L66 54L50 80M66 54L84 80" ${s()}/><path d="M66 36L48 48M66 36L86 46" ${s(0.7)}/>`,
      b: `${mat}<circle cx="72" cy="18" r="6.5" ${h}/><path d="M72 26L70 52L62 80M70 52L76 80" ${s()}/><path d="M70 34L84 48M70 34L54 46" ${s(0.7)}/>`
    },
    cobra: {
      a: `${mat}${glow(82,66,9)}<circle cx="102" cy="60" r="6.5" ${h}/><path d="M96 64Q78 76 30 78" ${s()}/><path d="M86 68L90 78" ${s()}/>`,
      b: `${mat}${glow(82,56,12)}<circle cx="102" cy="40" r="6.5" ${h}/><path d="M96 46Q78 74 30 78" ${s()}/><path d="M86 58L90 78" ${s()}/>`
    },
    hamstring: {
      a: `${mat}${glow(84,56,9)}<circle cx="32" cy="72" r="6.5" ${h}/><path d="M40 76L76 76L104 42" ${s()}/><path d="M76 76L114 76" ${s(0.45)}/>`,
      b: `${mat}${glow(80,46,12)}<circle cx="32" cy="72" r="6.5" ${h}/><path d="M40 76L76 76L84 26" ${s()}/><path d="M76 76L114 76" ${s(0.45)}/><path d="M50 74L78 44" ${s(0.6)}/>`
    },
    glute_kick: {
      a: `${mat}${glow(52,52,9)}<circle cx="92" cy="42" r="6.5" ${h}/><path d="M86 48L50 52" ${s()}/><path d="M82 48L82 80" ${s()}/><path d="M50 52L50 80" ${s()}/>`,
      b: `${mat}${glow(42,46,12)}<circle cx="92" cy="42" r="6.5" ${h}/><path d="M86 48L50 52" ${s()}/><path d="M82 48L82 80" ${s()}/><path d="M50 52L50 80" ${s(0.5)}/><path d="M50 52L20 34" ${s()}/>`
    }
  };
  const f = frames[pose] || frames.bridge;
  return `<svg viewBox="0 0 140 94" style="width:100%;height:100%;" aria-hidden="true">
    <g class="anim-pose-a">${f.a}</g>
    <g class="anim-pose-b">${f.b}</g>
  </svg>`;
}

// --- Muscle Map Metadata ---
const MUSCLE_LABELS = {
  neck: { ar: 'الرقبة', en: 'Neck' },
  shoulders: { ar: 'الأكتاف', en: 'Shoulders' },
  chest: { ar: 'الصدر', en: 'Chest' },
  back: { ar: 'الظهر', en: 'Back' },
  core: { ar: 'الكور / البطن', en: 'Core' },
  wrists: { ar: 'الرسغ والساعد', en: 'Wrists' },
  glutes: { ar: 'المؤخرة والحوض', en: 'Glutes' },
  quads: { ar: 'الفخذ / دعم الركبة', en: 'Quads / Knee' },
  hamstrings: { ar: 'الخلفية', en: 'Hamstrings' },
  calves: { ar: 'السمانة', en: 'Calves' }
};

// --- Bilingual Strings ---
const TXT = {
  ar: {
    brand: 'مِيزان', brandSub: 'v2 • تمارين متحركة وذكية', install: 'تثبيت',
    nav: { home: 'اليوم', workouts: 'التمارين', desk: 'المكتب', health: 'الصحة', profile: 'حسابي' },
    greeting: (n) => `أهلاً يا باشمهندس ${n}`,
    greetingSub: 'حركة متحركة ذكية كل يوم تحمي مفاصلك وتبني جسمك خطوة بخطوة',
    streak: 'أيام', level: 'مستوى',
    kneeCheckTitle: 'حالة الركبة الشمال النهاردة؟',
    kneeStates: [
      { id: 'good', label: 'مرتاحة (0–1)', desc: 'الخطة الكاملة الآمنة للركبة', color: '#10B981', bg: 'var(--brand-soft)' },
      { id: 'mild', label: 'ألم بسيط (2–3)', desc: 'تقليل الحمل + وسادة تحت الركبة', color: '#F59E0B', bg: 'var(--amber-soft)' },
      { id: 'rest', label: 'راحة للركبة (4+)', desc: 'تبديل تلقائي لتمارين علوية واستلقاء فقط', color: '#EF4444', bg: 'var(--danger-soft)' }
    ],
    kneeRestWarn: 'تم تفعيل وضع حماية الركبة تلقائياً — استبدلنا أي ضغط على الرجلين بتمارين علوية وإطالة آمنة. لو الألم استمر أكتر من أسبوعين أو زاد، يُفضّل استشارة دكتور عظام أو علاج طبيعي.',
    todayPlan: 'تمرين اليوم', startWorkout: 'ابدأ التمرين الآن', startDeskBreak: 'ابدأ استراحة 5 دقائق',
    deskBannerTitle: 'قاعد تذاكر أو شغال كاد من بدري؟',
    deskBannerSub: 'فك تيبّس الرقبة والكتف والضهر والرسغ في 5 دقايق فقط',
    min: 'دقيقة', kcal: 'سعرة', exercisesCount: 'تمرين',
    water: 'المية اليوم', protein: 'البروتين', breaks: 'استراحات المكتب',
    bodySnapshot: 'ملخص جسمك الصحي', bmiLabel: 'BMI',
    bmiNoteLean: 'وزنك في بداية النطاق الصحي — هدفنا تقوية العضلات وزيادة وزن صحي تدريجياً',
    filters: { week: 'الأسبوع', muscle: 'خريطة العضلات', custom: 'تماريني', strength: 'بناء عضلات', knee: 'دعم الركبة', desk: 'فك القعدة', all: 'الكل' },
    kneeSafeBadge: 'آمن للركبة', kneeSwapBadge: 'مبدّل لراحة الركبة',
    cushionedTip: 'ضع وسادة أو اثنِ السجادة تحت الركبة للراحة',
    warmup: 'إحماء', main: 'تمرين أساسي', cooldown: 'إطالة وتبريد', rest: 'راحة',
    sets: 'مجموعات', reps: 'عدة', tempo: 'الإيقاع',
    howTo: 'طريقة الأداء الصحيحة', breathing: 'التنفس', mistake: 'تجنّب الغلطة دي',
    watchVideo: 'شاهد فيديو توضيحي حقيقي (YouTube)',
    demoLive: 'عرض متحرك', slowMo: 'بطيء 0.6x', normalSpeed: 'عادي',
    swapLabel: 'الركبة بتوجع؟ بدّل التمرين', swappedToast: 'تم التبديل لبديل آمن بدون ضغط على الركبة',
    next: 'التالي', prev: 'السابق', pause: 'إيقاف', resume: 'متابعة', skip: 'تخطي',
    voiceOn: 'مدرب صوتي: شغّال', voiceOff: 'مدرب صوتي: مكتوم',
    finishTitle: 'عاش يا بطل! خلصت تمرين اليوم', finishSub: 'جسمك ومفاصلك هيدعولك — قيّم التمرين واشرب مية',
    backHome: 'حفظ والعودة للرئيسية',
    rateDiff: 'إحساسك بصعوبة التمرين؟', rateKnee: 'حالة الركبة الشمال بعد التمرين؟',
    buildCustom: 'صمّم تمرينك الخاص', customEmpty: 'لسه معملتش تمرين مخصص — اجمع تمارينك المفضلة بضغطة واحدة',
    muscleTitle: 'خريطة العضلات التفاعلية', muscleSub: 'اضغط على أي عضلة لتصفية التمارين الخاصة بيها (الأخضر = اتمرنت قريب)',
    deskTimerTitle: 'مؤقت تنبيه القعدة والمذاكرة',
    deskTimerSub: 'كل فترة هنفكرك تقوم تفرد ضهرك وتشرب مية وتريح عينك (20-20-20)',
    startTimer: 'تشغيل المؤقت', stopTimer: 'إيقاف', reset: 'إعادة',
    deskChecklistTitle: 'تظبيط القعدة الصح (للهندسة والرسم)',
    breathTitle: 'تمرين تنفس الاسترخاء (4-4-4-4)',
    breathSub: 'ممتاز بعد التمرين أو وقت ضغط مشروع التخرج',
    hydrationTitle: 'متابعة شرب المية', cups: 'كوب', undo: 'تراجع',
    nutritionTitle: 'البروتين والسعرات (تضخيم صحي هادي)',
    quickAdd: 'إضافة سريعة (أكلات مصرية متاحة)',
    mealName: 'اسم الوجبة', add: 'إضافة', todayMeals: 'وجبات النهاردة',
    noMeals: 'لسه مسجلتش وجبات النهاردة — اختار من فوق بضغطة واحدة',
    kneeJournalTitle: 'يوميات ألم الركبة الشمال', saveEntry: 'حفظ القراءة',
    painLevel: 'شدة الألم (0 مفيش — 10 شديد)', painNotePh: 'ملاحظة (مثال: بعد قعدة طويلة...)',
    sleepTitle: 'جودة النوم والاستشفاء', sleepHours: 'ساعات النوم', saveSleep: 'حفظ',
    weightLogTitle: 'رحلة الوزن (65 ← 72 كجم)', logWeight: 'سجّل الوزن',
    profileTitle: 'ملفي الشخصي وأهدافي', nameLbl: 'الاسم', heightLbl: 'الطول (سم)',
    weightLbl: 'الوزن (كجم)', targetWeightLbl: 'الوزن المستهدف', waterGoalLbl: 'هدف المية (مل)',
    calGoalLbl: 'هدف السعرات', protGoalLbl: 'هدف البروتين (جم)', saveProfile: 'حفظ البيانات',
    savedToast: 'تم الحفظ بنجاح ✓', totalWorkouts: 'تمارين', totalMins: 'دقائق', avgKnee: 'متوسط الركبة',
    weekChartTitle: 'نشاطك آخر 7 أيام (دقائق التمرين)',
    badgesTitle: 'الإنجازات والشارات',
    historyTitle: 'سجل التمارين السابقة', noHistory: 'ابدأ أول تمرين النهاردة وهيظهر هنا تلقائياً!',
    settingsTitle: 'الإعدادات والنسخ الاحتياطي', exportData: 'نسخ احتياطي JSON', resetDay: 'تصفير اليوم',
    daysShort: ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
    completed: 'مكتمل', todayBadge: 'اليوم',
    eyeRule: 'قاعدة العين 20-20-20: كل 20 دقيقة بص لحاجة على بُعد 6 متر لمدة 20 ثانية.',
    doneToast: 'تم التسجيل!', deskDoneAlert: 'وقت الراحة! قوم اقف واشرب مية واعمل إطالة سريعة'
  },
  en: {
    brand: 'MizanFit', brandSub: 'v2 • Animated Smart Coaching', install: 'Install',
    nav: { home: 'Today', workouts: 'Workouts', desk: 'Desk', health: 'Health', profile: 'Profile' },
    greeting: (n) => `Hey Eng. ${n}`,
    greetingSub: 'Animated smart routines to protect joints and build steady strength',
    streak: 'days', level: 'LVL',
    kneeCheckTitle: 'How is your left knee today?',
    kneeStates: [
      { id: 'good', label: 'Good (0–1)', desc: 'Full knee-friendly plan', color: '#10B981', bg: 'var(--brand-soft)' },
      { id: 'mild', label: 'Mild ache (2–3)', desc: 'Reduced load + mat cushion tips', color: '#F59E0B', bg: 'var(--amber-soft)' },
      { id: 'rest', label: 'Rest knee (4+)', desc: 'Auto-swap to upper body & supine moves', color: '#EF4444', bg: 'var(--danger-soft)' }
    ],
    kneeRestWarn: 'Knee-Protection Mode active — leg-loading moves are swapped for safe upper-body & supine mobility. If pain persists over 2 weeks, consult a doctor or physiotherapist.',
    todayPlan: "Today's Workout", startWorkout: 'Start Workout', startDeskBreak: 'Start 5-Min Break',
    deskBannerTitle: 'Sitting for CAD or studying long?',
    deskBannerSub: 'Release neck, shoulder, lower back & wrist stiffness in 5 minutes',
    min: 'min', kcal: 'kcal', exercisesCount: 'exercises',
    water: 'Water today', protein: 'Protein', breaks: 'Desk breaks',
    bodySnapshot: 'Your Body Snapshot', bmiLabel: 'BMI',
    bmiNoteLean: 'Lean end of healthy range — focus on strength & gradual healthy muscle gain',
    filters: { week: 'Weekly', muscle: 'Muscle Map', custom: 'My Plans', strength: 'Strength', knee: 'Knee Care', desk: 'Desk Relief', all: 'All' },
    kneeSafeBadge: 'Knee-Safe', kneeSwapBadge: 'Swapped for Knee',
    cushionedTip: 'Fold your mat or place a pillow under your knee',
    warmup: 'Warm-up', main: 'Main Set', cooldown: 'Cool-down', rest: 'Rest',
    sets: 'sets', reps: 'reps', tempo: 'Tempo',
    howTo: 'How to perform', breathing: 'Breathing cue', mistake: 'Avoid this mistake',
    watchVideo: 'Watch Real Form Video (YouTube)',
    demoLive: 'LIVE DEMO', slowMo: 'Slow 0.6x', normalSpeed: 'Normal',
    swapLabel: 'Knee hurting? Swap move', swappedToast: 'Swapped to a zero-knee-load alternative',
    next: 'Next', prev: 'Prev', pause: 'Pause', resume: 'Resume', skip: 'Skip',
    voiceOn: 'Voice Coach: ON', voiceOff: 'Voice Coach: OFF',
    finishTitle: 'Awesome work! Workout complete', finishSub: 'Rate how it felt & grab a glass of water',
    backHome: 'Save & Back Home',
    rateDiff: 'How challenging was it?', rateKnee: 'Left knee after workout?',
    buildCustom: 'Build Custom Workout', customEmpty: 'Create your own custom workout from any exercise',
    muscleTitle: 'Interactive Muscle Map', muscleSub: 'Tap any muscle group to filter moves (emerald = trained recently)',
    deskTimerTitle: 'Study & Sitting Break Timer',
    deskTimerSub: 'Gentle reminders to stand up, drink water & rest your eyes (20-20-20)',
    startTimer: 'Start Timer', stopTimer: 'Pause', reset: 'Reset',
    deskChecklistTitle: 'Ergonomic CAD Desk Checklist',
    breathTitle: 'Box Breathing Reset (4-4-4-4)',
    breathSub: 'Great after workouts or stressful study blocks',
    hydrationTitle: 'Hydration Tracker', cups: 'cups', undo: 'Undo',
    nutritionTitle: 'Protein & Calories (Lean Gain)',
    quickAdd: 'Quick Add (Everyday Meals)',
    mealName: 'Meal name', add: 'Add', todayMeals: "Today's Meals",
    noMeals: 'No meals logged yet — tap a quick meal above',
    kneeJournalTitle: 'Left Knee Pain Journal', saveEntry: 'Save',
    painLevel: 'Pain level (0 none — 10 severe)', painNotePh: 'Note (e.g. after long sitting...)',
    sleepTitle: 'Sleep & Recovery', sleepHours: 'Hours slept', saveSleep: 'Save',
    weightLogTitle: 'Weight Journey (65 → 72 kg)', logWeight: 'Log Weight',
    profileTitle: 'My Profile & Goals', nameLbl: 'Name', heightLbl: 'Height (cm)',
    weightLbl: 'Weight (kg)', targetWeightLbl: 'Target Weight', waterGoalLbl: 'Water Goal (ml)',
    calGoalLbl: 'Calories', protGoalLbl: 'Protein (g)', saveProfile: 'Save Profile',
    savedToast: 'Saved successfully ✓', totalWorkouts: 'Workouts', totalMins: 'Minutes', avgKnee: 'Avg knee',
    weekChartTitle: 'Last 7 Days Activity (minutes)',
    badgesTitle: 'Achievements & Badges',
    historyTitle: 'Workout History', noHistory: 'Complete your first workout today!',
    settingsTitle: 'Settings & Backup', exportData: 'Export JSON', resetDay: 'Reset Today',
    daysShort: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    completed: 'Done', todayBadge: 'Today',
    eyeRule: '20-20-20 Eye Rule: every 20 min, look 20 ft (6m) away for 20 seconds.',
    doneToast: 'Logged!', deskDoneAlert: 'Break time! Stand up, drink water & stretch'
  }
};

// ============================================================================
//  30 Bodyweight + Mat Exercises (with targets, tempo & YouTube form query)
// ============================================================================
const EXERCISES = {
  chin_tuck: { id:'chin_tuck', pose:'chin_tuck', cat:'desk', targets:['neck','back'], phase:'warmup', kneeLoad:'none', sets:2, reps:'10', tempo:'2-2-2', holdSec:35, restSec:20, kcal:8, yt:'chin tuck exercise proper form',
    ar:{ name:'سحب الذقن للخلف (Chin Tucks)', muscles:['الرقبة','أعلى الظهر'], steps:['اجلس أو قف وظهرك مستقيم ونظرك للأمام.','اسحب ذقنك أفقياً للخلف بدون تمييل الرأس.','اثبت 3 ثوانٍ وارجع ببطء.'], breath:'ازفر عند السحب للخلف.', mistake:'تمييل الرأس للأسفل بدل خط أفقي.' },
    en:{ name:'Chin Tucks', muscles:['Deep Neck','Upper Back'], steps:['Sit or stand tall looking straight ahead.','Glide your chin straight back horizontally.','Hold 3 sec and relax.'], breath:'Exhale retracting back.', mistake:'Nodding downward.' } },
  wall_slide: { id:'wall_slide', pose:'wall_slide', cat:'desk', targets:['shoulders','back'], phase:'warmup', kneeLoad:'none', sets:2, reps:'10', tempo:'2-1-2', holdSec:40, restSec:25, kcal:12, yt:'scapular wall slides proper form',
    ar:{ name:'انزلاق الذراعين على الحائط', muscles:['الكتف','القوام'], steps:['اسند ظهرك وذراعيك على الحائط بشكل حرف W.','ارفع ذراعيك ببطء لأعلى.','ارجع مع ضم لوحي الكتف.'], breath:'استنشق صعوداً وازفر نزولاً.', mistake:'تقويس أسفل الظهر.' },
    en:{ name:'Scapular Wall Slides', muscles:['Shoulders','Posture'], steps:['Stand flat against wall, arms in W shape.','Slide arms slowly upward.','Lower squeezing shoulder blades.'], breath:'Inhale up, exhale down.', mistake:'Arching lower back.' } },
  cat_cow: { id:'cat_cow', pose:'cat_cow', cat:'desk', targets:['back','core'], phase:'warmup', kneeLoad:'cushion', swapId:'thoracic_open', sets:2, reps:'10', tempo:'3-1-3', holdSec:45, restSec:20, kcal:12, yt:'cat cow stretch proper form',
    ar:{ name:'القطة والبقرة (مرونة العمود الفقري)', muscles:['أسفل الظهر','العمود الفقري'], steps:['على أربع فوق سجادة مطوية أو وسادة تحت الركبة الشمال.','استنشق وقرّب بطنك للأرض بلطف.','ازفر وقوّس ظهرك للأعلى.'], breath:'شهيق في التقعير وزفير في التقويس.', mistake:'الركوع بدون وسادة.' },
    en:{ name:'Cat-Cow Spine Flow', muscles:['Lower Back','Spine'], steps:['On hands & knees (cushion left knee).','Inhale, drop belly softly.','Exhale, round upper back up.'], breath:'Inhale arching, exhale rounding.', mistake:'Unpadded knee.' } },
  thoracic_open: { id:'thoracic_open', pose:'thoracic', cat:'desk', targets:['back','chest','shoulders'], phase:'warmup', kneeLoad:'none', sets:2, reps:'8 / جانب', tempo:'2-2-2', holdSec:45, restSec:20, kcal:10, yt:'open book thoracic mobility stretch',
    ar:{ name:'فتح الصدر والدوران الصدري مستلقياً', muscles:['أعلى الظهر','الصدر'], steps:['استلقِ على جنبك مع ثني الركبتين.','افتح الذراع العليا في قوس واسع للخلف.','اثبت ثانيتين وارجع.'], breath:'ازفر وأنت تفتح صدرك.', mistake:'لف الحوض مع الذراع.' },
    en:{ name:'Thoracic Open Books', muscles:['Upper Back','Chest'], steps:['Lie on your side, knees bent.','Sweep top arm open wide behind you.','Hold 2 sec and return.'], breath:'Exhale opening chest.', mistake:'Twisting hips.' } },
  wrist_relief: { id:'wrist_relief', pose:'wrist', cat:'desk', targets:['wrists'], phase:'warmup', kneeLoad:'none', sets:2, reps:'20 ث / يد', tempo:'20s', holdSec:40, restSec:15, kcal:6, yt:'wrist forearm stretches for computer desk work',
    ar:{ name:'إطالة الرسغ والساعد (للكاد والماوس)', muscles:['الرسغ','الساعد'], steps:['مد ذراعك للأمام واسحب الأصابع برفق للخلف 20 ثانية.','اعكس وضع اليد لأسفل ثم دوّر الرسغين.'], breath:'تنفس هادي ومستمر.', mistake:'الشد بقوة تسبب وخز.' },
    en:{ name:'Wrist & Forearm Stretch', muscles:['Wrists','Forearms'], steps:['Extend arm, gently pull fingers back 20 sec.','Flip palm down and roll wrists softly.'], breath:'Keep breathing slow.', mistake:'Pulling sharply.' } },
  glute_bridge: { id:'glute_bridge', pose:'bridge', cat:'knee', targets:['glutes','hamstrings','back'], phase:'main', kneeLoad:'low', swapId:'superman', sets:3, reps:'12–15', tempo:'2-2-2', holdSec:45, restSec:45, kcal:28, yt:'glute bridge exercise proper form',
    ar:{ name:'جسر المؤخرة (Glute Bridge)', muscles:['المؤخرة','الخلفية'], steps:['استلقِ على ظهرك مع ثني الركبتين مريحاً.','ارفع الحوض بعصر المؤخرة لخط مستقيم.','اثبت ثانيتين وانزل ببطء.'], breath:'ازفر عند الرفع.', mistake:'تقويس أسفل الظهر.' },
    en:{ name:'Glute Bridge', muscles:['Glutes','Hamstrings'], steps:['Lie on back, knees comfortably bent.','Squeeze glutes lifting hips straight.','Pause 2 sec, lower slowly.'], breath:'Exhale lifting.', mistake:'Overarching lower back.' } },
  straight_leg_raise: { id:'straight_leg_raise', pose:'slr', cat:'knee', targets:['quads','core'], phase:'main', kneeLoad:'none', swapId:'dead_bug', sets:3, reps:'12 / رجل', tempo:'2-1-2', holdSec:50, restSec:40, kcal:22, yt:'straight leg raise knee rehab proper form',
    ar:{ name:'رفع الرجل مفرودة (تقوية حول الركبة)', muscles:['الفخذ الأمامي','دعم الركبة'], steps:['استلقِ، اثنِ الرجل السليمة وافرد التانية تماماً.','ارفع الرجل المفرودة لارتفاع الركبة التانية فقط.','انزل ببطء بتحكم.'], breath:'ازفر عند الرفع.', mistake:'ثني الركبة أثناء الرفع.' },
    en:{ name:'Straight-Leg Raise', muscles:['Quads','Knee Support'], steps:['Lie flat, one knee bent, working leg straight.','Lift straight leg to bent knee height.','Lower with full control.'], breath:'Exhale lifting.', mistake:'Bending working knee.' } },
  heel_slides: { id:'heel_slides', pose:'heel_slide', cat:'knee', targets:['quads','hamstrings'], phase:'warmup', kneeLoad:'none', sets:2, reps:'12 / رجل', tempo:'3-1-3', holdSec:45, restSec:25, kcal:12, yt:'heel slides knee mobility physical therapy',
    ar:{ name:'انزلاق الكعب (Heel Slides — تأهيل الركبة)', muscles:['مفصل الركبة','الفخذ'], steps:['استلقِ على ظهرك على السجادة مع فرد الرجلين.','اسحب كعبك الشمال ببطء نحو جسمك لحد زاوية مريحة بدون أي ألم.','ارجعه ببطء لوضع الفرد.'], breath:'تنفس هادي ومرتاح.', mistake:'الدفع بقوة داخل الألم.' },
    en:{ name:'Heel Slides (Knee Mobility)', muscles:['Knee Joint','Quads'], steps:['Lie flat on mat with legs extended.','Slowly slide left heel toward hips within pain-free range.','Slide straight back out smoothly.'], breath:'Calm steady breaths.', mistake:'Forcing past discomfort.' } },
  clamshell: { id:'clamshell', pose:'clamshell', cat:'knee', targets:['glutes'], phase:'main', kneeLoad:'none', swapId:'dead_bug', sets:3, reps:'15 / جانب', tempo:'2-1-2', holdSec:45, restSec:30, kcal:18, yt:'clamshell exercise proper form glute medius',
    ar:{ name:'تمرين الصدفة (Clamshells)', muscles:['الأرداف الجانبية','ثبات الركبة'], steps:['استلقِ على جنبك والكعبين متلامسين.','افتح الركبة العليا للأعلى بدون لف الحوض.','انزل بهدوء.'], breath:'ازفر عند الفتح.', mistake:'لف الحوض للخلف.' },
    en:{ name:'Clamshells', muscles:['Outer Glutes','Knee Alignment'], steps:['Lie on side, knees bent, heels together.','Open top knee without rolling hips.','Lower slowly.'], breath:'Exhale opening.', mistake:'Rolling hips back.' } },
  towel_row: { id:'towel_row', pose:'towel_row', cat:'strength', targets:['back','shoulders','wrists'], phase:'main', kneeLoad:'none', sets:3, reps:'12', tempo:'2-2-2', holdSec:45, restSec:45, kcal:26, yt:'doorway towel row bodyweight back exercise',
    ar:{ name:'سحب الظهر بالمنشفة على الباب (Doorway Row)', muscles:['الظهر الأوسط','البايسبس','الكتف الخلفي'], steps:['لف فوطة متينة حول مقبض باب مغلق بإحكام.','اسند للخلف بذراعيك مفرودتين وجسمك مائل ومشدود.','اسحب صدرك للأمام بضم لوحي الكتف واثبت ثانية.'], breath:'ازفر أثناء السحب للداخل.', mistake:'سحب بالذراع فقط دون ضم لوحي الكتف.' },
    en:{ name:'Doorway Towel Row', muscles:['Mid Back','Biceps','Rear Delts'], steps:['Loop a sturdy towel around a closed door handle.','Lean back with straight arms and tight core.','Pull chest forward squeezing shoulder blades.'], breath:'Exhale pulling in.', mistake:'Using arms only without retracting shoulders.' } },
  reverse_snow_angel: { id:'reverse_snow_angel', pose:'snow_angel', cat:'desk', targets:['back','shoulders'], phase:'main', kneeLoad:'none', sets:3, reps:'10', tempo:'3-1-3', holdSec:45, restSec:35, kcal:18, yt:'reverse snow angels posture exercise',
    ar:{ name:'ملائكة الثلج العكسية (Reverse Snow Angels)', muscles:['أعلى الظهر','الكتف الخلفي'], steps:['استلقِ على بطنك وارفع صدرك بلطف عن السجادة.','حرّك ذراعيك في قوس واسع من الجنبين فوق رأسك بدون لمس الأرض.','ارجع ببطء (من أقوى تمارين فرد القوام).'], breath:'تنفس منتظم وهادي.', mistake:'الاستعجال أو رفع الرأس للخلف.' },
    en:{ name:'Reverse Snow Angels', muscles:['Upper Back','Rear Delts'], steps:['Lie face down, lift chest lightly off mat.','Sweep arms in a wide arc overhead without touching floor.','Return slowly (top posture builder!).'], breath:'Steady calm breathing.', mistake:'Rushing or craning neck back.' } },
  pike_pushup: { id:'pike_pushup', pose:'pike', cat:'strength', targets:['shoulders','chest','core'], phase:'main', kneeLoad:'none', sets:3, reps:'6–8', tempo:'2-1-2', holdSec:45, restSec:60, kcal:32, yt:'beginner pike push up proper form',
    ar:{ name:'ضغط الكتف المرتفع (Pike Push-Up)', muscles:['الأكتاف','الترايسبس','أعلى الصدر'], steps:['ارفع الحوض للأعلى بشكل حرف V مقلوب.','انزل برأسك بلطف للأمام بين يديك.','ادفع بقوة بأكتافك للأعلى (لبناء أكتاف عريضة بوزن الجسم).'], breath:'استنشق نزولاً وازفر صعوداً.', mistake:'انثناء المرفقين بعيداً جداً للخارج.' },
    en:{ name:'Pike Push-Ups (Shoulders)', muscles:['Shoulders','Triceps','Upper Chest'], steps:['Lift hips into an inverted V shape.','Lower crown of head slightly forward between hands.','Press powerfully back up.'], breath:'Inhale down, exhale up.', mistake:'Flaring elbows too wide.' } },
  incline_pushup: { id:'incline_pushup', pose:'incline_pushup', cat:'strength', targets:['chest','shoulders','core'], phase:'main', kneeLoad:'none', sets:3, reps:'10–12', tempo:'2-1-2', holdSec:45, restSec:60, kcal:30, yt:'incline push up proper form',
    ar:{ name:'ضغط مائل (على كنبة ثابتة أو حائط)', muscles:['الصدر','الكتف','التراي'], steps:['يديك أوسع قليلاً من الكتف على سطح ثابت.','انزل بصدرك ببطء وجسمك مستقيم.','ادفع للأعلى بدون ضغط على الركبة.'], breath:'استنشق نزولاً وازفر صعوداً.', mistake:'هبوط الحوض.' },
    en:{ name:'Incline Push-Ups', muscles:['Chest','Delts','Triceps'], steps:['Hands on sturdy couch or wall.','Lower chest straight and steady.','Press back up smoothly.'], breath:'Inhale down, exhale up.', mistake:'Sagging hips.' } },
  standard_pushup: { id:'standard_pushup', pose:'pushup', cat:'strength', targets:['chest','shoulders','core'], phase:'main', kneeLoad:'none', sets:3, reps:'6–10', tempo:'2-1-2', holdSec:45, restSec:60, kcal:36, yt:'push up proper form beginners',
    ar:{ name:'ضغط أرضي كامل (أو مائل عند التعب)', muscles:['الصدر','الأكتاف','الكور'], steps:['وضع البلانك العالي وجسمك خط مستقيم.','انزل بصدرك قرب السجادة وادفع بقوة.'], breath:'استنشق نزولاً وازفر صعوداً.', mistake:'حبس النفس.' },
    en:{ name:'Full Push-Ups', muscles:['Chest','Shoulders','Core'], steps:['High plank, straight line.','Lower chest smoothly, press up strongly.'], breath:'Inhale down, exhale up.', mistake:'Holding breath.' } },
  dead_bug: { id:'dead_bug', pose:'dead_bug', cat:'strength', targets:['core','back'], phase:'main', kneeLoad:'none', sets:3, reps:'8 / جانب', tempo:'2-1-2', holdSec:50, restSec:40, kcal:24, yt:'dead bug core exercise proper form',
    ar:{ name:'تمرين الكور (Dead Bug)', muscles:['البطن العميقة','الظهر'], steps:['اضغط أسفل ظهرك على السجادة.','افرد الذراع اليمنى والرجل اليسرى ببطء ثم بدّل.'], breath:'ازفر عند المد.', mistake:'ترك فراغ تحت أسفل الظهر.' },
    en:{ name:'Dead Bug', muscles:['Deep Core','Back'], steps:['Press lower back flat into mat.','Extend opposite arm and leg slowly, alternate.'], breath:'Exhale extending.', mistake:'Arching lower back.' } },
  hollow_hold: { id:'hollow_hold', pose:'hollow', cat:'strength', targets:['core'], phase:'main', kneeLoad:'none', sets:3, reps:'25 ث', tempo:'HOLD', holdSec:25, restSec:35, kcal:22, yt:'hollow body hold progression beginners',
    ar:{ name:'ثبات الجذع الرياضي (Hollow Hold)', muscles:['البطن بالكامل','قوة الجذع'], steps:['استلقِ واضغط أسفل ظهرك تماماً بالأرض.','ارفع الكتفين والرجلين قليلاً (أو اثنِ الركبتين لتسهيلها).','اثبت 25 ثانية.'], breath:'تنفس قصير وثابت.', mistake:'تقويس أسفل الظهر عن السجادة.' },
    en:{ name:'Hollow Body Hold', muscles:['Total Core'], steps:['Press lower back solidly into the mat.','Lift shoulders and feet slightly (bend knees to scale).','Hold 25 seconds.'], breath:'Steady shallow breaths.', mistake:'Lower back peeling off floor.' } },
  plank: { id:'plank', pose:'plank', cat:'strength', targets:['core','shoulders'], phase:'main', kneeLoad:'none', sets:3, reps:'30 ث', tempo:'HOLD', holdSec:30, restSec:40, kcal:22, yt:'forearm plank proper form',
    ar:{ name:'البلانك على الساعدين', muscles:['البطن','الأكتاف'], steps:['اسند على ساعديك وأصابع قدميك بخط مستقيم.','اثبت 30 ثانية بتنفس منتظم.'], breath:'تنفس هادي ومستمر.', mistake:'رفع المؤخرة عالياً.' },
    en:{ name:'Forearm Plank', muscles:['Core','Shoulders'], steps:['Forearms & toes, clean straight line.','Hold 30 sec breathing steadily.'], breath:'Calm steady breaths.', mistake:'Piking hips up.' } },
  side_plank: { id:'side_plank', pose:'side_plank', cat:'strength', targets:['core','glutes'], phase:'main', kneeLoad:'none', sets:2, reps:'25 ث / جانب', tempo:'HOLD', holdSec:50, restSec:35, kcal:20, yt:'side plank proper form beginners',
    ar:{ name:'البلانك الجانبي', muscles:['جوانب البطن','الحوض'], steps:['كوعك تحت الكتف وارفع الحوض بخط مستقيم.','اثبت 25 ثانية لكل جانب.'], breath:'تنفس هادي.', mistake:'هبوط الحوض.' },
    en:{ name:'Side Plank', muscles:['Obliques','Hips'], steps:['Elbow under shoulder, lift hips straight.','Hold 25 sec per side.'], breath:'Smooth breathing.', mistake:'Sagging hips.' } },
  superman: { id:'superman', pose:'superman', cat:'strength', targets:['back','glutes'], phase:'main', kneeLoad:'none', sets:3, reps:'12', tempo:'2-2-2', holdSec:45, restSec:40, kcal:24, yt:'superman back exercise proper form',
    ar:{ name:'سوبرمان (تقوية الظهر كله)', muscles:['أسفل الظهر','أعلى الظهر'], steps:['استلقِ على بطنك وارفع صدرك وذراعيك بلطف.','اثبت ثانيتين وانزل بهدوء.'], breath:'ازفر عند الرفع.', mistake:'إجهاد الرقبة لأعلى.' },
    en:{ name:'Superman Raises', muscles:['Back','Glutes'], steps:['Lie face down, lift chest & arms lightly.','Pause 2 sec, lower slowly.'], breath:'Exhale up.', mistake:'Cranking neck up.' } },
  shoulder_tap: { id:'shoulder_tap', pose:'shoulder_tap', cat:'strength', targets:['shoulders','core'], phase:'main', kneeLoad:'none', sets:3, reps:'10 / ذراع', tempo:'2-1-2', holdSec:45, restSec:45, kcal:28, yt:'plank shoulder taps proper form',
    ar:{ name:'لمس الكتف من وضع البلانك', muscles:['الأكتاف','الكور'], steps:['افتح قدميك قليلاً في وضع ضغط عالي.','المس كل كتف باليد المقابلة بدون هز الحوض.'], breath:'ازفر مع كل لمسة.', mistake:'تمايل الحوض.' },
    en:{ name:'Plank Shoulder Taps', muscles:['Shoulders','Core'], steps:['High plank, feet slightly wide.','Tap opposite shoulders keeping hips still.'], breath:'Exhale each tap.', mistake:'Rocking hips.' } },
  bird_dog: { id:'bird_dog', pose:'bird_dog', cat:'knee', targets:['back','core','glutes'], phase:'main', kneeLoad:'cushion', swapId:'superman', sets:3, reps:'10 / جانب', tempo:'2-2-2', holdSec:50, restSec:35, kcal:22, yt:'bird dog exercise proper form',
    ar:{ name:'بيرد دوج (توازن الظهر)', muscles:['الظهر','الكور'], steps:['على أربع فوق وسادة تحت الركبة الشمال.','مد الذراع اليمنى والرجل اليسرى واثبت ثانيتين.'], breath:'ازفر عند المد.', mistake:'لف الحوض.' },
    en:{ name:'Bird-Dog', muscles:['Lower Back','Core'], steps:['On fours with knee cushion.','Extend opposite arm & leg, hold 2 sec.'], breath:'Exhale reaching.', mistake:'Twisting hips.' } },
  wall_sit_shallow: { id:'wall_sit_shallow', pose:'wall_sit', cat:'knee', targets:['quads'], phase:'main', kneeLoad:'mild', swapId:'straight_leg_raise', sets:3, reps:'25–30 ث', tempo:'HOLD', holdSec:30, restSec:50, kcal:25, yt:'shallow wall sit knee friendly',
    ar:{ name:'جلوس خفيف على الحائط (زاوية آمنة)', muscles:['الفخذ الأمامي'], steps:['انزل زاوية بسيطة 30°–45° فقط بدون ألم.','لو ركبتك الشمال اشتكت بدّله فوراً برفع الرجل مفرودة.'], breath:'تنفس عميق.', mistake:'النزول العميق لـ 90°.' },
    en:{ name:'Shallow Wall Sit', muscles:['Quads'], steps:['Slide to a shallow 30°–45° bend only.','Swap to SLR if left knee aches.'], breath:'Steady breathing.', mistake:'Dropping to 90°.' } },
  calf_raises: { id:'calf_raises', pose:'calf', cat:'strength', targets:['calves'], phase:'main', kneeLoad:'low', swapId:'wrist_relief', sets:3, reps:'15', tempo:'2-1-2', holdSec:40, restSec:30, kcal:16, yt:'standing calf raise proper form',
    ar:{ name:'رفع كعب الرجل (السمانة)', muscles:['السمانة','الكاحل'], steps:['امسك الحائط للتوازن وارفع الكعبين ببطء.','انزل بتحكم خلال ثانيتين.'], breath:'ازفر صعوداً.', mistake:'الارتداد السريع.' },
    en:{ name:'Standing Calf Raises', muscles:['Calves','Ankles'], steps:['Hold wall lightly, rise slowly onto toes.','Lower over 2 seconds.'], breath:'Exhale up.', mistake:'Bouncing quickly.' } },
  good_morning: { id:'good_morning', pose:'hinge', cat:'strength', targets:['hamstrings','glutes','back'], phase:'main', kneeLoad:'low', swapId:'glute_bridge', sets:3, reps:'12', tempo:'3-1-2', holdSec:45, restSec:40, kcal:24, yt:'bodyweight good morning proper form',
    ar:{ name:'انحناء الورك بوزن الجسم', muscles:['الخلفية','المؤخرة'], steps:['ليونة خفيفة جداً بالركبة، ادفع الحوض للخلف وظهرك مستقيم.','ارجع بعصر المؤخرة.'], breath:'ازفر عند الوقوف.', mistake:'تقويس الظهر.' },
    en:{ name:'Good Mornings', muscles:['Hamstrings','Glutes'], steps:['Soft knees, hinge hips back with flat spine.','Stand squeezing glutes.'], breath:'Exhale standing.', mistake:'Rounding back.' } },
  glute_kickback: { id:'glute_kickback', pose:'glute_kick', cat:'knee', targets:['glutes','hamstrings'], phase:'main', kneeLoad:'cushion', swapId:'glute_bridge', sets:3, reps:'12 / جانب', tempo:'2-1-2', holdSec:45, restSec:35, kcal:22, yt:'straight leg glute kickback proper form',
    ar:{ name:'مد الرجل للخلف', muscles:['المؤخرة','الخلفية'], steps:['فوق سجادة مطوية/وسادة، امد رجلك للخلف بتحكم.'], breath:'ازفر عند المد.', mistake:'تقويس أسفل الظهر.' },
    en:{ name:'Straight-Leg Kickbacks', muscles:['Glutes','Hamstrings'], steps:['Cushioned knee, extend leg straight back smoothly.'], breath:'Exhale extending.', mistake:'Arching back.' } },
  figure_four: { id:'figure_four', pose:'figure_four', cat:'desk', targets:['glutes','back'], phase:'cooldown', kneeLoad:'none', sets:1, reps:'35 ث / جانب', tempo:'35s', holdSec:70, restSec:15, kcal:8, yt:'supine figure 4 hip stretch proper form',
    ar:{ name:'إطالة الورك رقم 4 مستلقياً', muscles:['الحوض','المؤخرة','أسفل الظهر'], steps:['استلقِ وضع كاحل رجل فوق ركبة الرجل التانية.','اسحب الفخذ بلطف نحو صدرك بدون أي ضغط مؤلم على الركبة الشمال.'], breath:'زفير عميق لإرخاء الحوض.', mistake:'الشد بعنف لو الركبة متضايقة.' },
    en:{ name:'Supine Figure-4 Stretch', muscles:['Hips','Glutes','Lower Back'], steps:['Lie on back, cross ankle softly over opposite thigh.','Gently draw thigh in without stressing left knee.'], breath:'Deep calm exhales.', mistake:'Pulling hard if knee feels pinched.' } },
  hamstring_stretch: { id:'hamstring_stretch', pose:'hamstring', cat:'knee', targets:['hamstrings','back'], phase:'cooldown', kneeLoad:'none', sets:1, reps:'40 ث / رجل', tempo:'40s', holdSec:80, restSec:15, kcal:8, yt:'supine hamstring stretch proper form',
    ar:{ name:'إطالة الخلفية مستلقياً', muscles:['الخلفية','أسفل الظهر'], steps:['ارفع رجلاً وأمسك خلف الفخذ بلطف 40 ثانية.'], breath:'زفير بطيء ومريح.', mistake:'الشد العنيف.' },
    en:{ name:'Supine Hamstring Stretch', muscles:['Hamstrings'], steps:['Hold behind one thigh comfortably 40 sec each.'], breath:'Long relaxed exhales.', mistake:'Pulling into pain.' } },
  cobra_stretch: { id:'cobra_stretch', pose:'cobra', cat:'desk', targets:['back','chest','core'], phase:'cooldown', kneeLoad:'none', sets:1, reps:'45 ث', tempo:'45s', holdSec:45, restSec:15, kcal:8, yt:'sphinx pose stretch lower back',
    ar:{ name:'إطالة أبو الهول / كوبرا خفيفة', muscles:['الصدر','أسفل الظهر'], steps:['استلقِ على بطنك واسند على ساعديك وافتح صدرك.'], breath:'شهيق عميق.', mistake:'ضغط مؤلم على الظهر.' },
    en:{ name:'Gentle Sphinx Stretch', muscles:['Chest','Spine'], steps:['Prop gently on forearms and open chest.'], breath:'Deep calm breaths.', mistake:'Forcing back.' } },
  chest_stretch: { id:'chest_stretch', pose:'stretch', cat:'desk', targets:['chest','shoulders'], phase:'cooldown', kneeLoad:'none', sets:1, reps:'35 ث / جانب', tempo:'35s', holdSec:70, restSec:15, kcal:6, yt:'doorway chest stretch proper form',
    ar:{ name:'إطالة الصدر على الباب', muscles:['الصدر','الكتف'], steps:['ساعدك على إطار الباب وتقدم خطوة خفيفة.'], breath:'تنفس هادي.', mistake:'دفع الرأس للأمام.' },
    en:{ name:'Doorway Chest Opener', muscles:['Chest','Shoulders'], steps:['Forearm on doorframe, step forward gently.'], breath:'Slow nasal breaths.', mistake:'Chin poking forward.' } },
  light_walk: { id:'light_walk', pose:'walk', cat:'knee', targets:['calves','glutes','hamstrings'], phase:'main', kneeLoad:'low', swapId:'thoracic_open', sets:1, reps:'20–30 د', tempo:'EASY', holdSec:120, restSec:0, kcal:95, yt:'benefits of daily walking joint health',
    ar:{ name:'مشي خفيف على أرض مستوية', muscles:['القلب','المفاصل'], steps:['20–30 دقيقة مشي مريح وتجنب السلالم.'], breath:'تنفس طبيعي.', mistake:'المشي السريع أو السلالم.' },
    en:{ name:'Easy Flat Walk', muscles:['Cardio','Joints'], steps:['20–30 min comfortable walk on flat ground.'], breath:'Conversational pace.', mistake:'Steep stairs.' } }
};

const WEEKLY_PLAN = [
  { dayIdx:0, estMin:52, estKcal:230, ar:{ title:'قوة الجسم الكامل A', focus:'صدر + سحب ظهر + كور + دعم الركبة' }, en:{ title:'Full-Body Strength A', focus:'Chest + Row + Core + Knee' }, exercises:['chin_tuck','heel_slides','wall_slide','incline_pushup','towel_row','glute_bridge','straight_leg_raise','dead_bug','plank','calf_raises','figure_four','chest_stretch'] },
  { dayIdx:1, estMin:42, estKcal:145, ar:{ title:'الوقفة والظهر وفك القعدة', focus:'مرونة العمود الفقري + الرسغ + الكتف' }, en:{ title:'Posture & Desk Recovery', focus:'Spine + Wrists + Shoulders' }, exercises:['chin_tuck','wrist_relief','thoracic_open','wall_slide','reverse_snow_angel','superman','bird_dog','side_plank','figure_four','cobra_stretch','chest_stretch'] },
  { dayIdx:2, estMin:52, estKcal:245, ar:{ title:'الجزء العلوي والكور', focus:'صدر + أكتاف + ظهر + بطن' }, en:{ title:'Upper Body & Core', focus:'Chest + Shoulders + Back + Abs' }, exercises:['chin_tuck','wall_slide','wrist_relief','standard_pushup','towel_row','pike_pushup','shoulder_tap','reverse_snow_angel','hollow_hold','side_plank','chest_stretch','cobra_stretch'] },
  { dayIdx:3, estMin:38, estKcal:120, ar:{ title:'استشفاء لطيف ورعاية الركبة', focus:'تقوية وتأهيل ثبات الركبة بدون ضغط' }, en:{ title:'Gentle Knee Rehab & Mobility', focus:'Zero-impact stabilizers' }, exercises:['heel_slides','cat_cow','thoracic_open','straight_leg_raise','clamshell','glute_bridge','figure_four','hamstring_stretch','cobra_stretch','wrist_relief'] },
  { dayIdx:4, estMin:55, estKcal:250, ar:{ title:'قوة الجسم الكامل B', focus:'مؤخرة + خلفية + أكتاف + سحب ظهر' }, en:{ title:'Full-Body Strength B', focus:'Glutes + Hamstrings + Upper' }, exercises:['chin_tuck','heel_slides','cat_cow','glute_bridge','clamshell','good_morning','wall_sit_shallow','glute_kickback','towel_row','standard_pushup','dead_bug','calf_raises','hamstring_stretch','cobra_stretch'] },
  { dayIdx:5, estMin:45, estKcal:175, ar:{ title:'الكور والمرونة والقوام', focus:'ثبات الجذع + ظهر قوي + تنفس' }, en:{ title:'Core, Posture & Flow', focus:'Trunk stability + back strength' }, exercises:['wrist_relief','thoracic_open','wall_slide','reverse_snow_angel','bird_dog','hollow_hold','shoulder_tap','side_plank','plank','figure_four','chest_stretch'] },
  { dayIdx:6, estMin:30, estKcal:110, isRest:true, ar:{ title:'يوم راحة نشطة ومشي خفيف', focus:'استشفاء + مية ونوم كويس' }, en:{ title:'Active Rest & Walk', focus:'Recovery + hydration + sleep' }, exercises:['light_walk','figure_four','chest_stretch','hamstring_stretch','cobra_stretch'] }
];

const DESK_BREAK_SEQUENCE = ['chin_tuck','wall_slide','thoracic_open','reverse_snow_angel','wrist_relief','chest_stretch'];

const QUICK_FOODS = [
  { id:'eggs', ar:'بيض مسلوق (2)', en:'Boiled Eggs (2)', kcal:155, p:13 },
  { id:'cottage', ar:'جبنة قريش (150 جم)', en:'Cottage Cheese (150g)', kcal:145, p:18 },
  { id:'chicken', ar:'صدر فراخ مشوي (150 جم)', en:'Chicken Breast (150g)', kcal:245, p:46 },
  { id:'tuna', ar:'علبة تونة مصفاة', en:'Tuna Can', kcal:180, p:30 },
  { id:'yogurt', ar:'زبادي يوناني', en:'Greek Yogurt', kcal:130, p:16 },
  { id:'foul', ar:'طبق فول بالزيت', en:'Foul Medames', kcal:260, p:13 },
  { id:'lentil', ar:'شوربة عدس', en:'Lentil Soup', kcal:230, p:14 },
  { id:'milk', ar:'كوب لبن', en:'Whole Milk', kcal:150, p:8 },
  { id:'oats', ar:'شوفان + موز + فول سوداني', en:'Oats + Banana + PB', kcal:420, p:15 }
];

const DESK_CHECKLIST = [
  { id:'screen', ar:'أعلى الشاشة في مستوى عينيك', en:'Screen top at eye level' },
  { id:'back', ar:'أسفل الضهر مسنود كويس على الكرسي', en:'Lower back supported' },
  { id:'feet', ar:'القدمين مسنودتين على الأرض', en:'Both feet flat on floor' },
  { id:'wrist', ar:'الرسغ مستقيم وقت شغل الماوس/الكاد', en:'Wrists neutral with mouse/CAD' },
  { id:'water', ar:'كوباية مية قريبة على المكتب', en:'Water bottle nearby' }
];

const DEFAULT_CUSTOM_PLANS = [
  { id:'quick7', nameAr:'تحمية الصبح السريعة (7 دقائق)', nameEn:'Morning Mobility Flow (7 min)', exercises:['chin_tuck','wall_slide','thoracic_open','heel_slides','glute_bridge','cobra_stretch'] },
  { id:'noknee', nameAr:'علوي وكور بدون ضغط ركبة', nameEn:'Upper & Core (Zero Knee Load)', exercises:['wrist_relief','incline_pushup','towel_row','pike_pushup','reverse_snow_angel','hollow_hold','side_plank','chest_stretch'] }
];

const todayPlanIndex = () => { const d = new Date().getDay(); return d === 6 ? 0 : d + 1; };
const todayKey = () => new Date().toISOString().slice(0, 10);

function defaultState() {
  return {
    lang: 'ar', theme: 'dark', sound: true, voiceCoach: true,
    tab: 'home', selectedDay: todayPlanIndex(), filter: 'week', selectedMuscle: null,
    profile: { name: 'عبده زكي', age: 22, heightCm: 185, weightKg: 65, targetWeightKg: 72, waterGoalMl: 2750, calGoal: 2750, proteinGoal: 120 },
    kneeStatus: 'mild', waterByDate: {}, mealsByDate: {}, breaksByDate: {}, sleepByDate: {}, checklistByDate: {},
    completedDays: {}, history: [], kneeLog: [{ date: todayKey(), pain: 2, note: 'ألم بسيط في الركبة الشمال' }],
    weightLog: [{ date: todayKey(), weight: 65 }],
    customWorkouts: DEFAULT_CUSTOM_PLANS,
    deskPresetMin: 45
  };
}

let state = (() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const p = JSON.parse(raw);
    return {
      ...defaultState(), ...p,
      profile: { ...defaultState().profile, ...(p.profile || {}) },
      customWorkouts: Array.isArray(p.customWorkouts) && p.customWorkouts.length ? p.customWorkouts : DEFAULT_CUSTOM_PLANS,
      weightLog: Array.isArray(p.weightLog) && p.weightLog.length ? p.weightLog : [{ date: todayKey(), weight: (p.profile?.weightKg || 65) }]
    };
  } catch { return defaultState(); }
})();
const saveState = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} };
const t = () => TXT[state.lang];
const isAr = () => state.lang === 'ar';

// --- Audio & Voice Coach (Web Audio + Web Speech API) ---
let audioCtx = null;
function beep(freq = 660, duration = 0.14, count = 1) {
  if (!state.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < count; i++) {
      const st = audioCtx.currentTime + i * (duration + 0.08);
      const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.08, st); g.gain.exponentialRampToValueAtTime(0.001, st + duration);
      osc.connect(g); g.connect(audioCtx.destination); osc.start(st); osc.stop(st + duration);
    }
  } catch {}
}

function speakCoach(text) {
  if (!state.voiceCoach || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = isAr() ? 'ar-EG' : 'en-US';
    u.rate = isAr() ? 1.0 : 1.05;
    u.volume = 0.9;
    window.speechSynthesis.speak(u);
  } catch {}
}

function toggleLang() { state.lang = isAr() ? 'en' : 'ar'; saveState(); applyChrome(); render(); }
function cycleTheme() { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); applyChrome(); }
function toggleSound() { state.sound = !state.sound; saveState(); applyChrome(); if (state.sound) beep(740, 0.12, 1); }
function toggleVoiceCoach() { state.voiceCoach = !state.voiceCoach; saveState(); if (state.voiceCoach) speakCoach(isAr() ? 'المدرب الصوتي شغال' : 'Voice coach enabled'); if (player.active) renderPlayer(); }
function showToast(msg) {
  const el = document.getElementById('toast');
  document.getElementById('toast-text').textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2500);
}
function applyChrome() {
  document.getElementById('app-shell').setAttribute('data-theme', state.theme);
  document.documentElement.setAttribute('dir', isAr() ? 'rtl' : 'ltr');
  document.documentElement.setAttribute('lang', state.lang);
  document.getElementById('brand-title').textContent = t().brand;
  document.getElementById('brand-sub').textContent = t().brandSub;
  document.getElementById('btn-lang').textContent = isAr() ? 'EN' : 'عربي';
  document.getElementById('btn-install').textContent = t().install;
  document.getElementById('theme-icon').innerHTML = state.theme === 'dark' ? ICONS.sun : ICONS.moon;
  document.getElementById('sound-icon').innerHTML = state.sound ? ICONS.volOn : ICONS.volOff;
  renderBottomNav();
}
function setTab(tab) { state.tab = tab; saveState(); renderBottomNav(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function renderBottomNav() {
  const items = [
    { id:'home', icon:ICONS.home, label:t().nav.home },
    { id:'workouts', icon:ICONS.dumbbell, label:t().nav.workouts },
    { id:'desk', icon:ICONS.desk, label:t().nav.desk },
    { id:'health', icon:ICONS.heart, label:t().nav.health },
    { id:'profile', icon:ICONS.user, label:t().nav.profile }
  ];
  document.getElementById('bottom-nav').innerHTML = items.map(it =>
    `<button class="nav-item ${state.tab===it.id?'active':''}" onclick="setTab('${it.id}')">${it.icon}<span>${it.label}</span></button>`
  ).join('');
}

// --- Calculations: XP, Levels, Badges, Recent Muscles ---
const getWaterToday = () => state.waterByDate[todayKey()] || 0;
const getMealsToday = () => state.mealsByDate[todayKey()] || [];
const getBreaksToday = () => state.breaksByDate[todayKey()] || 0;
const getChecklistToday = () => state.checklistByDate[todayKey()] || {};
const calcBMI = () => { const h = state.profile.heightCm / 100; return h ? state.profile.weightKg / (h*h) : 0; };
function calcStreak() {
  let s = 0; const d = new Date();
  if (!state.completedDays[d.toISOString().slice(0,10)]) d.setDate(d.getDate()-1);
  while (state.completedDays[d.toISOString().slice(0,10)]) { s++; d.setDate(d.getDate()-1); }
  return s;
}
function calcXP() {
  const totalBreaks = Object.values(state.breaksByDate).reduce((s,v)=>s+v,0);
  const waterGoals = Object.values(state.waterByDate).filter(v=>v>=state.profile.waterGoalMl).length;
  const userCustom = state.customWorkouts.filter(w=>!w.id.startsWith('quick')&&w.id!=='noknee').length;
  return state.history.length * 100 + totalBreaks * 20 + waterGoals * 25 + state.kneeLog.length * 10 + userCustom * 40;
}
function getLevelInfo() {
  const xp = calcXP();
  const lvl = Math.floor(xp / 250) + 1;
  const inLvl = xp % 250;
  const titlesAr = ['بداية قوية','متوازن مبتدئ','ملتزم يومياً','مهندس رياضي','بطل التوازن'];
  const titlesEn = ['Fresh Start','Steady Starter','Daily Builder','Fit Engineer','Balance Pro'];
  const idx = Math.min(titlesAr.length - 1, lvl - 1);
  return { xp, lvl, inLvl, pct: Math.round((inLvl / 250) * 100), title: isAr() ? titlesAr[idx] : titlesEn[idx] };
}
function getBadges() {
  const totalMins = state.history.reduce((s,h)=>s+(h.mins||0),0);
  const totalBreaks = Object.values(state.breaksByDate).reduce((s,v)=>s+v,0);
  const userCustom = state.customWorkouts.filter(w=>w.id!=='quick7'&&w.id!=='noknee').length;
  return [
    { ico:'🏁', ar:'أول تمرين', en:'First Workout', ok: state.history.length >= 1 },
    { ico:'🔥', ar:'5 أيام تمرين', en:'5 Workouts', ok: state.history.length >= 5 },
    { ico:'⏱️', ar:'نادي الـ 100 دقيقة', en:'100 Min Club', ok: totalMins >= 100 },
    { ico:'💧', ar:'خبير المية', en:'Hydration Pro', ok: getWaterToday() >= state.profile.waterGoalMl },
    { ico:'🖥️', ar:'قاهر القعدة', en:'Desk Slayer', ok: totalBreaks >= 3 },
    { ico:'🛡️', ar:'صديق الركبة', en:'Knee Guardian', ok: state.kneeLog.length >= 3 },
    { ico:'🥩', ar:'بطل البروتين', en:'Protein Hit', ok: getMealsToday().reduce((s,m)=>s+m.p,0) >= state.profile.proteinGoal },
    { ico:'🎨', ar:'مصمّم تمارين', en:'Plan Creator', ok: userCustom >= 1 }
  ];
}
function getRecentlyTrainedMuscles() {
  const set = new Set();
  const cutoff = Date.now() - 3 * 86400000;
  state.history.forEach(h => {
    const ts = new Date(h.date).getTime();
    if (ts >= cutoff && Array.isArray(h.targets)) h.targets.forEach(m => set.add(m));
  });
  return set;
}
function resolveExercise(exId) {
  const ex = EXERCISES[exId]; if (!ex) return null;
  if (state.kneeStatus === 'rest' && ex.kneeLoad !== 'none' && ex.swapId && EXERCISES[ex.swapId]) {
    return { ...EXERCISES[ex.swapId], _isSwapped: true };
  }
  return { ...ex, _isSwapped: false };
}

// --- Actions ---
function setKneeStatus(st) { state.kneeStatus = st; saveState(); render(); }
function addWater(ml) { const k = todayKey(); state.waterByDate[k] = Math.max(0, (state.waterByDate[k]||0) + ml); saveState(); if (ml>0) beep(580,0.08,1); render(); }
function addQuickMeal(id) {
  const f = QUICK_FOODS.find(x => x.id === id); if (!f) return;
  const k = todayKey(); if (!state.mealsByDate[k]) state.mealsByDate[k] = [];
  state.mealsByDate[k].unshift({ id: Date.now(), name: f[state.lang], kcal: f.kcal, p: f.p });
  saveState(); beep(640,0.09,1); showToast(`${t().doneToast}: ${f[state.lang]}`); render();
}
function addCustomMeal(e) {
  e.preventDefault();
  const name = document.getElementById('cm-name').value.trim();
  const kcal = Math.max(0, parseInt(document.getElementById('cm-kcal').value, 10) || 0);
  const p = Math.max(0, parseInt(document.getElementById('cm-p').value, 10) || 0);
  if (!name) return;
  const k = todayKey(); if (!state.mealsByDate[k]) state.mealsByDate[k] = [];
  state.mealsByDate[k].unshift({ id: Date.now(), name, kcal, p });
  saveState(); showToast(t().doneToast); render();
}
function deleteMeal(id) { const k = todayKey(); state.mealsByDate[k] = (state.mealsByDate[k]||[]).filter(m=>m.id!==id); saveState(); render(); }
function toggleCheckItem(id) { const k = todayKey(); if (!state.checklistByDate[k]) state.checklistByDate[k] = {}; state.checklistByDate[k][id] = !state.checklistByDate[k][id]; saveState(); render(); }
function saveKneeLog() {
  const pain = parseInt(document.getElementById('knee-slider').value, 10);
  const note = document.getElementById('knee-note').value.trim();
  state.kneeLog.push({ date: todayKey(), pain, note });
  if (state.kneeLog.length > 30) state.kneeLog = state.kneeLog.slice(-30);
  state.kneeStatus = pain >= 4 ? 'rest' : (pain >= 2 ? 'mild' : 'good');
  saveState(); showToast(t().savedToast); render();
}
function saveWeightLog() {
  const w = parseFloat(document.getElementById('wt-input').value);
  if (!w || w < 35 || w > 200) return;
  state.profile.weightKg = w;
  state.weightLog.push({ date: todayKey(), weight: w });
  if (state.weightLog.length > 30) state.weightLog = state.weightLog.slice(-30);
  saveState(); showToast(t().savedToast); render();
}
function saveSleep() {
  state.sleepByDate[todayKey()] = { hrs: parseFloat(document.getElementById('sleep-hrs').value) || 7, q: document.getElementById('sleep-q').value };
  saveState(); showToast(t().savedToast); render();
}
function saveProfileForm(e) {
  e.preventDefault();
  state.profile.name = document.getElementById('pf-name').value.trim() || state.profile.name;
  state.profile.heightCm = Math.max(120, parseInt(document.getElementById('pf-height').value,10) || 185);
  state.profile.weightKg = Math.max(35, parseFloat(document.getElementById('pf-weight').value) || 65);
  state.profile.targetWeightKg = Math.max(35, parseFloat(document.getElementById('pf-target').value) || 72);
  state.profile.waterGoalMl = Math.max(1000, parseInt(document.getElementById('pf-water').value,10) || 2750);
  state.profile.calGoal = Math.max(1200, parseInt(document.getElementById('pf-cal').value,10) || 2750);
  state.profile.proteinGoal = Math.max(40, parseInt(document.getElementById('pf-prot').value,10) || 120);
  saveState(); showToast(t().savedToast); render();
}
function exportBackup() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  a.download = `mizanfit-v2-backup-${todayKey()}.json`; a.click();
}
function resetToday() {
  const k = todayKey();
  delete state.waterByDate[k]; delete state.mealsByDate[k]; delete state.breaksByDate[k]; delete state.checklistByDate[k]; delete state.completedDays[k];
  saveState(); showToast(isAr()?'تم تصفير اليوم':'Today reset'); render();
}
const formatMMSS = (sec) => `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;

// --- Main Router ---
function render() {
  const root = document.getElementById('view-root');
  if (state.tab === 'home') root.innerHTML = viewHome();
  else if (state.tab === 'workouts') root.innerHTML = viewWorkouts();
  else if (state.tab === 'desk') root.innerHTML = viewDesk();
  else if (state.tab === 'health') root.innerHTML = viewHealth();
  else root.innerHTML = viewProfile();
}

// ============================================================================
//  1. HOME VIEW
// ============================================================================
function viewHome() {
  const plan = WEEKLY_PLAN[todayPlanIndex()];
  const isDone = !!state.completedDays[todayKey()];
  const waterMl = getWaterToday(), waterPct = Math.min(100, Math.round((waterMl/state.profile.waterGoalMl)*100));
  const meals = getMealsToday(), totalP = meals.reduce((s,m)=>s+m.p,0), totalCal = meals.reduce((s,m)=>s+m.kcal,0);
  const ak = t().kneeStates.find(k => k.id === state.kneeStatus);
  const lv = getLevelInfo();

  return `
    <div class="fade-up flex items-start justify-between gap-3">
      <div><h1 class="h1">${t().greeting(state.profile.name.split(' ')[0])}</h1><p class="xs muted mt-1">${t().greetingSub}</p></div>
      <div class="card shrink-0 flex items-center gap-1" style="padding:8px 12px;border-radius:14px;">
        <span style="color:#F59E0B;">${ICONS.flame}</span>
        <span class="xs bold tabular">${calcStreak()} <span class="muted">${t().streak}</span></span>
      </div>
    </div>

    <!-- XP & Level Card -->
    <button onclick="setTab('profile')" class="card fade-up w-full text-start flex-col gap-2" style="padding:12px 15px;">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 sm bold"><span style="color:#F59E0B;">${ICONS.trophy}</span>${t().level} ${lv.lvl} • ${lv.title}</div>
        <span class="xs bold tabular" style="color:var(--brand);">${lv.xp} XP</span>
      </div>
      <div class="bar-track"><div class="bar-fill xp" style="width:${lv.pct}%"></div></div>
    </button>

    <!-- Left-Knee Safety Check -->
    <div class="card fade-up flex-col gap-2">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 sm bold"><span style="color:${ak.color};">${ICONS.shield}</span>${t().kneeCheckTitle}</div>
        <span class="pill" style="color:${ak.color};background:${ak.bg};">${ak.label}</span>
      </div>
      <div class="grid-3 mt-1">
        ${t().kneeStates.map(ks => {
          const on = state.kneeStatus === ks.id;
          return `<button onclick="setKneeStatus('${ks.id}')" class="xs bold text-center" style="padding:9px 6px;border-radius:12px;border:1px solid ${on?ks.color:'var(--line)'};background:${on?ks.bg:'var(--surface-2)'};color:${on?ks.color:'var(--ink)'};">${ks.label}</button>`;
        }).join('')}
      </div>
      <p class="xs mt-1" style="color:${state.kneeStatus==='rest'?'#EF4444':'var(--muted)'};">${state.kneeStatus==='rest'?t().kneeRestWarn:ak.desc}</p>
    </div>

    <!-- Today's Featured Workout with LIVE Animated Preview -->
    <div class="hero-card fade-up ${plan.isRest?'rest':''}">
      <div class="flex items-center justify-between mb-3">
        <span class="pill" style="background:rgba(255,255,255,0.18);">${t().todayPlan} • ${t().daysShort[plan.dayIdx]}</span>
        ${isDone ? `<span class="pill" style="background:rgba(16,185,129,0.92);">${ICONS.check} ${t().completed}</span>` : `<span class="pill" style="background:rgba(16,185,129,0.3);">${t().demoLive}</span>`}
      </div>
      <div class="flex items-center justify-between gap-3 mb-3">
        <div class="flex-1">
          <h2 class="h2">${plan[state.lang].title}</h2>
          <p class="xs mt-1" style="opacity:0.9;">${plan[state.lang].focus}</p>
          <div class="flex wrap gap-3 xs mt-2 tabular" style="opacity:0.95;">
            <span>⏱ ${plan.estMin} ${t().min}</span><span>🔥 ~${plan.estKcal} ${t().kcal}</span><span>📋 ${plan.exercises.length} ${t().exercisesCount}</span>
          </div>
        </div>
        <div class="pose-box" style="background:rgba(255,255,255,0.12);border-color:rgba(255,255,255,0.22);">${animatedPoseSVG(plan.isRest?'walk':'bridge','#6EE7B7',false)}</div>
      </div>
      <button onclick="startWorkout(${plan.dayIdx})" class="btn-white">${ICONS.play} ${t().startWorkout}</button>
    </div>

    <!-- Quick Desk Break & Custom Builder Strip -->
    <div class="grid-2 fade-up">
      <button onclick="startDeskSequence()" class="desk-card text-start flex-col gap-2">
        <span class="pill" style="background:rgba(255,255,255,0.2);width:fit-content;">5 ${t().min}</span>
        <div class="sm extrabold">${isAr()?'فك قعدة المكتب':'Desk Relief Break'}</div>
        <div class="xs" style="opacity:0.88;">${isAr()?'رقبة • ظهر • رسغ':'Neck • Back • Wrists'}</div>
      </button>
      <button onclick="openBuilder()" class="builder-banner text-start flex-col gap-2">
        <span class="pill" style="background:rgba(16,185,129,0.25);color:#6EE7B7;width:fit-content;">${ICONS.plus} ${isAr()?'مخصص':'Custom'}</span>
        <div class="sm extrabold">${t().buildCustom}</div>
        <div class="xs" style="opacity:0.82;">${isAr()?'30 تمرين متحرك':'30 animated moves'}</div>
      </button>
    </div>

    <!-- Daily Trio -->
    <div class="grid-3 fade-up">
      <div class="card flex-col gap-2" style="padding:12px;">
        <div class="flex items-center justify-between"><span style="color:var(--water);">${ICONS.drop}</span><button onclick="addWater(250)" class="pill" style="background:var(--water-soft);color:var(--water);">+250</button></div>
        <div><div class="sm extrabold tabular">${(waterMl/1000).toFixed(2)}L</div><div class="xs muted">${t().water}</div></div>
        <div class="bar-track"><div class="bar-fill water" style="width:${waterPct}%"></div></div>
      </div>
      <button onclick="setTab('health')" class="card text-start flex-col gap-2" style="padding:12px;">
        <span style="color:var(--brand);">${ICONS.flame}</span>
        <div><div class="sm extrabold tabular">${totalP}/${state.profile.proteinGoal}g</div><div class="xs muted">${t().protein}</div></div>
        <div class="bar-track"><div class="bar-fill brand" style="width:${Math.min(100,Math.round((totalP/state.profile.proteinGoal)*100))}%"></div></div>
      </button>
      <button onclick="setTab('desk')" class="card text-start flex-col gap-2" style="padding:12px;">
        <span style="color:#F59E0B;">${ICONS.desk}</span>
        <div><div class="sm extrabold tabular">${getBreaksToday()}</div><div class="xs muted">${t().breaks}</div></div>
        <div class="xs muted tabular">${totalCal} ${t().kcal}</div>
      </button>
    </div>
  `;
}

// ============================================================================
//  2. WORKOUTS VIEW (with Interactive Muscle Map + Custom Plans + Animated Cards)
// ============================================================================
function renderMuscleMapSVG() {
  const trained = getRecentlyTrainedMuscles();
  const sel = state.selectedMuscle;
  const fill = (m) => sel === m ? '#F59E0B' : (trained.has(m) ? '#10B981' : 'rgba(148,163,184,0.32)');
  return `
    <div class="muscle-grid">
      <!-- Front Body -->
      <div class="soft text-center" style="padding:10px;">
        <div class="xs bold muted mb-2">${isAr()?'الأمام':'Front'}</div>
        <svg viewBox="0 0 120 210" style="width:100%;max-height:200px;">
          <circle class="muscle-zone" onclick="pickMuscle('neck')" cx="60" cy="24" r="14" fill="${fill('neck')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('neck')" x="53" y="37" width="14" height="10" rx="4" fill="${fill('neck')}"/>
          <ellipse class="muscle-zone" onclick="pickMuscle('shoulders')" cx="34" cy="56" rx="11" ry="9" fill="${fill('shoulders')}"/>
          <ellipse class="muscle-zone" onclick="pickMuscle('shoulders')" cx="86" cy="56" rx="11" ry="9" fill="${fill('shoulders')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('chest')" x="42" y="48" width="36" height="24" rx="8" fill="${fill('chest')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('core')" x="45" y="75" width="30" height="34" rx="8" fill="${fill('core')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('wrists')" x="18" y="64" width="11" height="44" rx="5" fill="${fill('wrists')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('wrists')" x="91" y="64" width="11" height="44" rx="5" fill="${fill('wrists')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('quads')" x="42" y="114" width="16" height="44" rx="7" fill="${fill('quads')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('quads')" x="62" y="114" width="16" height="44" rx="7" fill="${fill('quads')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('calves')" x="44" y="162" width="12" height="34" rx="5" fill="${fill('calves')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('calves')" x="64" y="162" width="12" height="34" rx="5" fill="${fill('calves')}"/>
        </svg>
      </div>
      <!-- Back Body -->
      <div class="soft text-center" style="padding:10px;">
        <div class="xs bold muted mb-2">${isAr()?'الخلف':'Back'}</div>
        <svg viewBox="0 0 120 210" style="width:100%;max-height:200px;">
          <circle class="muscle-zone" onclick="pickMuscle('neck')" cx="60" cy="24" r="14" fill="${fill('neck')}"/>
          <ellipse class="muscle-zone" onclick="pickMuscle('shoulders')" cx="34" cy="56" rx="11" ry="9" fill="${fill('shoulders')}"/>
          <ellipse class="muscle-zone" onclick="pickMuscle('shoulders')" cx="86" cy="56" rx="11" ry="9" fill="${fill('shoulders')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('back')" x="40" y="48" width="40" height="50" rx="10" fill="${fill('back')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('glutes')" x="41" y="101" width="38" height="22" rx="10" fill="${fill('glutes')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('hamstrings')" x="42" y="126" width="16" height="34" rx="7" fill="${fill('hamstrings')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('hamstrings')" x="62" y="126" width="16" height="34" rx="7" fill="${fill('hamstrings')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('calves')" x="44" y="164" width="12" height="32" rx="5" fill="${fill('calves')}"/>
          <rect class="muscle-zone" onclick="pickMuscle('calves')" x="64" y="164" width="12" height="32" rx="5" fill="${fill('calves')}"/>
        </svg>
      </div>
    </div>
  `;
}

function pickMuscle(m) {
  state.selectedMuscle = state.selectedMuscle === m ? null : m;
  saveState(); render();
}

function viewWorkouts() {
  const plan = WEEKLY_PLAN[state.selectedDay], filter = state.filter;
  const doneDays = new Set(Object.values(state.completedDays).map(x=>x.dayIdx));

  let ids = [];
  if (filter === 'week') ids = plan.exercises;
  else if (filter === 'muscle') ids = state.selectedMuscle ? Object.keys(EXERCISES).filter(k=>EXERCISES[k].targets.includes(state.selectedMuscle)) : Object.keys(EXERCISES);
  else if (filter === 'all') ids = Object.keys(EXERCISES);
  else if (filter !== 'custom') ids = Object.keys(EXERCISES).filter(k=>EXERCISES[k].cat===filter);

  return `
    <div class="flex items-center justify-between"><h1 class="h1">${t().nav.workouts}</h1><span class="pill soft">${Object.keys(EXERCISES).length} ${t().exercisesCount}</span></div>
    <div class="chip-scroll">${['week','muscle','custom','strength','knee','desk','all'].map(f=>`<button onclick="state.filter='${f}';saveState();render();" class="filter-chip ${filter===f?'active':''}">${t().filters[f]}</button>`).join('')}</div>

    ${filter==='week' ? `
      <div class="grid-7">${WEEKLY_PLAN.map((d,i)=>{
        const sel=i===state.selectedDay, isT=i===todayPlanIndex(), done=doneDays.has(i);
        return `<button onclick="state.selectedDay=${i};saveState();render();" class="day-btn ${sel?'selected':''} ${isT?'today':''}"><span>${t().daysShort[i].slice(0,isAr()?5:3)}</span><span class="day-dot" style="background:${done?(sel?'#fff':'#10B981'):(isT&&!sel?'#10B981':'transparent')};"></span></button>`;
      }).join('')}</div>
      <div class="card flex items-center justify-between gap-3">
        <div><div class="xs bold" style="color:var(--brand);">${t().daysShort[plan.dayIdx]}</div><h2 class="h2">${plan[state.lang].title}</h2><p class="xs muted">${plan[state.lang].focus} • ${plan.estMin} ${t().min}</p></div>
        <button onclick="startWorkout(${plan.dayIdx})" class="btn-primary shrink-0">${ICONS.play} ${isAr()?'ابدأ':'Start'}</button>
      </div>` : ''}

    ${filter==='muscle' ? `
      <div class="card flex-col gap-2">
        <h3 class="h3">${t().muscleTitle}</h3>
        <p class="xs muted">${t().muscleSub}</p>
        ${renderMuscleMapSVG()}
        <div class="chip-scroll mt-1">${Object.keys(MUSCLE_LABELS).map(m=>`<button onclick="pickMuscle('${m}')" class="filter-chip ${state.selectedMuscle===m?'active':''}">${MUSCLE_LABELS[m][state.lang]}</button>`).join('')}</div>
      </div>` : ''}

    ${filter==='custom' ? `
      <div class="flex-col gap-2">
        <button onclick="openBuilder()" class="btn-primary w-full">${ICONS.plus} ${t().buildCustom}</button>
        ${state.customWorkouts.map(cw=>`
          <div class="card flex items-center justify-between gap-3">
            <div class="flex-1">
              <div class="sm bold">${isAr()?(cw.nameAr||cw.name):(cw.nameEn||cw.name)}</div>
              <div class="xs muted tabular">${cw.exercises.length} ${t().exercisesCount} • ~${Math.max(5, cw.exercises.length*3)} ${t().min}</div>
            </div>
            <div class="flex gap-1">
              <button onclick="startCustomWorkout('${cw.id}')" class="btn-primary" style="padding:8px 12px;">${ICONS.play}</button>
              ${(cw.id!=='quick7'&&cw.id!=='noknee')?`<button onclick="deleteCustomWorkout('${cw.id}')" class="chip-btn" style="color:var(--danger);">${ICONS.trash}</button>`:''}
            </div>
          </div>
        `).join('')}
      </div>` : ''}

    ${state.kneeStatus==='rest' && filter!=='custom' ? `<div class="card xs" style="background:var(--danger-soft);border-color:rgba(239,68,68,0.35);color:#EF4444;">${t().kneeRestWarn}</div>` : ''}

    ${filter!=='custom' ? `
      <div class="flex-col gap-2">${ids.map(id=>{
        const ex = resolveExercise(id); if (!ex) return '';
        return `<button class="ex-card" onclick="openDetail('${ex.id}',${ex._isSwapped})">
          <div class="pose-box">${animatedPoseSVG(ex.pose, ex._isSwapped?'#F59E0B':'#10B981', true)}<div class="demo-tempo-bar"><div class="demo-tempo-fill"></div></div></div>
          <div class="flex-1">
            <div class="sm bold">${ex[state.lang].name}</div>
            <div class="xs muted tabular">${ex.sets} ${t().sets} × ${ex.reps} • ${t().tempo}: ${ex.tempo}</div>
            <div class="flex wrap gap-1 mt-1">
              <span class="pill" style="background:${ex._isSwapped?'var(--amber-soft)':'var(--brand-soft)'};color:${ex._isSwapped?'#F59E0B':'var(--brand)'};">${ex._isSwapped?t().kneeSwapBadge:t().kneeSafeBadge}</span>
              ${ex.kneeLoad==='cushion'?`<span class="pill" style="background:var(--amber-soft);color:#F59E0B;">${isAr()?'وسادة':'Cushion'}</span>`:''}
            </div>
          </div>
        </button>`;
      }).join('')}</div>` : ''}
  `;
}

// --- Custom Workout Builder ---
let builderPicked = [];
function openBuilder() {
  builderPicked = ['chin_tuck', 'incline_pushup', 'glute_bridge'];
  renderBuilderModal();
  document.getElementById('builder-modal').classList.remove('hidden');
}
function toggleBuilderEx(id) {
  if (builderPicked.includes(id)) builderPicked = builderPicked.filter(x=>x!==id);
  else builderPicked.push(id);
  renderBuilderModal();
}
function renderBuilderModal() {
  document.getElementById('builder-content').innerHTML = `
    <div class="flex items-center justify-between mb-3">
      <h2 class="h2">${t().buildCustom}</h2>
      <button onclick="document.getElementById('builder-modal').classList.add('hidden')" class="chip-btn">${ICONS.x}</button>
    </div>
    <input id="bld-name" class="input mb-3" placeholder="${isAr()?'اسم التمرين (مثلاً: تمرين الضهر السريع)':'Workout name (e.g. Quick Back Reset)'}" />
    <div class="xs bold muted mb-2">${isAr()?`اختار التمارين (${builderPicked.length} مختار)`:`Select exercises (${builderPicked.length} picked)`}</div>
    <div class="flex-col gap-1" style="max-height:46vh;overflow-y:auto;">
      ${Object.values(EXERCISES).map(ex=>{
        const on = builderPicked.includes(ex.id);
        return `<button onclick="toggleBuilderEx('${ex.id}')" class="pick-row ${on?'picked':''}">
          <span style="width:20px;height:20px;border-radius:6px;display:flex;align-items:center;justify-content:center;border:1px solid ${on?'var(--brand)':'var(--line)'};background:${on?'var(--brand)':'transparent'};color:#fff;">${on?ICONS.check:''}</span>
          <span class="xs bold flex-1">${ex[state.lang].name}</span>
          <span class="xs muted">${t()[ex.phase]}</span>
        </button>`;
      }).join('')}
    </div>
    <button onclick="saveCustomWorkout()" class="btn-primary w-full mt-3">${isAr()?'حفظ التمرين المخصص':'Save Custom Workout'}</button>
  `;
}
function saveCustomWorkout() {
  const name = (document.getElementById('bld-name').value || '').trim();
  if (!name || builderPicked.length < 2) { showToast(isAr()?'اكتب اسم واختار تمرينين على الأقل':'Enter a name & pick 2+ exercises'); return; }
  state.customWorkouts.unshift({ id: 'cw_' + Date.now(), name, nameAr: name, nameEn: name, exercises: [...builderPicked] });
  state.filter = 'custom'; state.tab = 'workouts';
  saveState();
  document.getElementById('builder-modal').classList.add('hidden');
  showToast(t().savedToast);
  renderBottomNav(); render();
}
function deleteCustomWorkout(id) {
  state.customWorkouts = state.customWorkouts.filter(w=>w.id!==id);
  saveState(); render();
}

// ============================================================================
//  3. DESK & BREATHING VIEW
// ============================================================================
let deskTimer = { running: false, remainingSec: (state.deskPresetMin || 45) * 60, handle: null };
function setDeskPreset(m) { stopDeskTimer(); state.deskPresetMin = m; deskTimer.remainingSec = m*60; saveState(); render(); }
function stopDeskTimer() { deskTimer.running = false; clearInterval(deskTimer.handle); deskTimer.handle = null; }
function resetDeskTimer() { stopDeskTimer(); deskTimer.remainingSec = state.deskPresetMin*60; render(); }
function toggleDeskTimer() {
  if (deskTimer.running) { stopDeskTimer(); render(); return; }
  deskTimer.running = true;
  deskTimer.handle = setInterval(() => {
    deskTimer.remainingSec -= 1;
    if (deskTimer.remainingSec <= 0) {
      stopDeskTimer(); deskTimer.remainingSec = state.deskPresetMin*60;
      const k = todayKey(); state.breaksByDate[k] = (state.breaksByDate[k]||0) + 1;
      saveState(); beep(784,0.22,3); speakCoach(t().deskDoneAlert); showToast(t().deskDoneAlert); render(); return;
    }
    const cd = document.getElementById('desk-countdown'), rg = document.getElementById('desk-ring');
    if (cd) cd.textContent = formatMMSS(deskTimer.remainingSec);
    if (rg) rg.setAttribute('stroke-dashoffset', String(339.29*(deskTimer.remainingSec/(state.deskPresetMin*60))));
  }, 1000);
  render();
}

// Box Breathing 4-4-4-4 Interactive Tool
let breath = { running: false, step: 0, sec: 4, handle: null };
function toggleBreath() {
  if (breath.running) { breath.running = false; clearInterval(breath.handle); render(); return; }
  breath.running = true; breath.step = 0; breath.sec = 4;
  const tick = () => {
    const lblsAr = ['شهيق','اثبت','زفير','اثبت'];
    const lblsEn = ['Inhale','Hold','Exhale','Hold'];
    const orb = document.getElementById('breath-orb'), txt = document.getElementById('breath-lbl'), cnt = document.getElementById('breath-sec');
    if (orb) {
      orb.classList.remove('expand','contract');
      if (breath.step === 0 || breath.step === 1) orb.classList.add('expand');
      else orb.classList.add('contract');
    }
    if (txt) txt.textContent = isAr() ? lblsAr[breath.step] : lblsEn[breath.step];
    if (cnt) cnt.textContent = breath.sec;
  };
  render(); tick();
  breath.handle = setInterval(() => {
    breath.sec -= 1;
    if (breath.sec <= 0) { breath.step = (breath.step + 1) % 4; breath.sec = 4; beep(breath.step===0?520:420, 0.08, 1); }
    tick();
  }, 1000);
}

function viewDesk() {
  const offset = 339.29 * (deskTimer.remainingSec / (state.deskPresetMin*60));
  const checks = getChecklistToday();
  return `
    <div><h1 class="h1">${t().deskTimerTitle}</h1><p class="xs muted mt-1">${t().deskTimerSub}</p></div>
    <div class="card flex-col items-center gap-3">
      <div class="flex gap-2">${[30,45,50,60].map(m=>`<button onclick="setDeskPreset(${m})" class="filter-chip ${state.deskPresetMin===m?'active':''}">${m} ${t().min}</button>`).join('')}</div>
      <div class="ring-wrap">
        <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" stroke="var(--line)" stroke-width="8" fill="none"/><circle id="desk-ring" cx="60" cy="60" r="54" stroke="#0EA5E9" stroke-width="8" stroke-linecap="round" fill="none" stroke-dasharray="339.29" stroke-dashoffset="${offset}" class="ring-anim"/></svg>
        <div class="ring-center"><div id="desk-countdown" class="ring-time">${formatMMSS(deskTimer.remainingSec)}</div><div class="xs muted">${isAr()?'جلسة مذاكرة':'Study Focus'}</div></div>
      </div>
      <div class="flex gap-2 w-full">
        <button onclick="toggleDeskTimer()" class="btn-primary flex-1" style="background:${deskTimer.running?'#F59E0B':'#0284C7'};">${deskTimer.running?ICONS.pause:ICONS.play} ${deskTimer.running?t().stopTimer:t().startTimer}</button>
        <button onclick="resetDeskTimer()" class="btn-soft">${t().reset}</button>
      </div>
      <p class="xs muted text-center">${t().eyeRule}</p>
    </div>

    <div class="desk-card flex-col gap-2">
      <div class="sm bold">${isAr()?'روتين فك تيبّس القعدة (6 دقائق)':'6-Min Anti-Sitting Sequence'}</div>
      <button onclick="startDeskSequence()" class="btn-white mt-2" style="color:#0C4A6E;">${ICONS.play} ${t().startDeskBreak}</button>
    </div>

    <!-- Box Breathing Card -->
    <div class="breath-card flex-col gap-2">
      <div class="flex items-center justify-between">
        <div><h3 class="h3">${t().breathTitle}</h3><p class="xs" style="opacity:0.86;">${t().breathSub}</p></div>
      </div>
      <div class="breath-stage">
        <div id="breath-orb" class="breath-orb"><div id="breath-lbl" class="sm">${breath.running?(isAr()?'شهيق':'Inhale'):(isAr()?'جاهز':'Ready')}</div><div id="breath-sec" class="h2 tabular">${breath.sec}</div></div>
        <button onclick="toggleBreath()" class="btn-white" style="width:auto;padding:9px 22px;color:#0F766E;">${breath.running?t().stopTimer:(isAr()?'ابدأ التنفس':'Start Breathing')}</button>
      </div>
    </div>

    <div class="card flex-col gap-2">
      <div class="flex items-center justify-between"><h3 class="h3">${t().deskChecklistTitle}</h3><span class="xs bold tabular" style="color:var(--brand);">${DESK_CHECKLIST.filter(c=>checks[c.id]).length}/${DESK_CHECKLIST.length}</span></div>
      ${DESK_CHECKLIST.map(c=>{
        const on = !!checks[c.id];
        return `<button onclick="toggleCheckItem('${c.id}')" class="soft flex items-center gap-3 w-full text-start" style="padding:10px 12px;">
          <span style="width:20px;height:20px;border-radius:6px;display:flex;align-items:center;justify-content:center;border:1px solid ${on?'var(--brand)':'var(--line)'};background:${on?'var(--brand)':'transparent'};color:#fff;">${on?ICONS.check:''}</span>
          <span class="xs bold ${on?'line-through':''}">${c[state.lang]}</span>
        </button>`;
      }).join('')}
    </div>
  `;
}

// ============================================================================
//  4. HEALTH & NUTRITION VIEW (with Weight Journey Chart)
// ============================================================================
function viewHealth() {
  const waterMl = getWaterToday(), goalMl = state.profile.waterGoalMl, waterPct = Math.min(100, Math.round((waterMl/goalMl)*100));
  const meals = getMealsToday(), totalCal = meals.reduce((s,m)=>s+m.kcal,0), totalP = meals.reduce((s,m)=>s+m.p,0);
  const sleep = state.sleepByDate[todayKey()] || { hrs: 7.5, q: 'good' };
  const logs = state.kneeLog.slice(-10), last = logs[logs.length-1] || { pain: 2 };
  const pts = logs.map((l,i)=>`${logs.length===1?150:20+(i/(logs.length-1))*260},${78-(l.pain/10)*60}`).join(' ');

  const wlogs = state.weightLog.slice(-10);
  const wMin = Math.min(...wlogs.map(w=>w.weight), state.profile.weightKg) - 1;
  const wMax = Math.max(...wlogs.map(w=>w.weight), state.profile.targetWeightKg) + 1;
  const wPts = wlogs.map((w,i)=>`${wlogs.length===1?150:20+(i/(wlogs.length-1))*260},${78-((w.weight-wMin)/(Math.max(1,wMax-wMin)))*60}`).join(' ');

  return `
    <h1 class="h1">${t().nav.health}</h1>
    <div class="card flex-col gap-2">
      <div class="flex items-center justify-between"><h3 class="h3 flex items-center gap-2"><span style="color:var(--water);">${ICONS.drop}</span>${t().hydrationTitle}</h3><span class="xs bold tabular" style="color:var(--water);">${waterMl}/${goalMl}ml</span></div>
      <div class="bar-track tall"><div class="bar-fill water" style="width:${waterPct}%"></div></div>
      <div class="xs muted">${Math.round(waterMl/250)}/${Math.round(goalMl/250)} ${t().cups}</div>
      <div class="grid-3 mt-1">
        <button onclick="addWater(250)" class="btn-primary" style="background:#0EA5E9;padding:9px;">+250 ml</button>
        <button onclick="addWater(500)" class="btn-soft" style="background:var(--water-soft);color:var(--water);">+500 ml</button>
        <button onclick="addWater(-250)" class="btn-soft">${t().undo}</button>
      </div>
    </div>

    <div class="card flex-col gap-2">
      <h3 class="h3">${t().nutritionTitle}</h3>
      <div class="grid-2 mt-1">
        <div class="soft" style="padding:11px;"><div class="xs muted">${t().kcal}</div><div class="sm extrabold tabular">${totalCal} / ${state.profile.calGoal}</div><div class="bar-track mt-1"><div class="bar-fill amber" style="width:${Math.min(100,Math.round((totalCal/state.profile.calGoal)*100))}%"></div></div></div>
        <div class="soft" style="padding:11px;"><div class="xs muted">${t().protein}</div><div class="sm extrabold tabular">${totalP}g / ${state.profile.proteinGoal}g</div><div class="bar-track mt-1"><div class="bar-fill brand" style="width:${Math.min(100,Math.round((totalP/state.profile.proteinGoal)*100))}%"></div></div></div>
      </div>
      <div class="xs bold muted mt-2">${t().quickAdd}</div>
      <div class="flex wrap gap-1">${QUICK_FOODS.map(f=>`<button onclick="addQuickMeal('${f.id}')" class="soft xs bold" style="padding:6px 10px;">+ ${f[state.lang]} <span style="color:var(--brand);">${f.p}g P</span></button>`).join('')}</div>
      <form onsubmit="addCustomMeal(event)" class="meal-form mt-2">
        <input id="cm-name" class="input" placeholder="${t().mealName}" />
        <input id="cm-kcal" type="number" class="input tabular" placeholder="${t().kcal}" />
        <input id="cm-p" type="number" class="input tabular" placeholder="P(g)" />
        <button type="submit" class="btn-primary" style="padding:8px;">${t().add}</button>
      </form>
      <div class="xs bold muted mt-2">${t().todayMeals}</div>
      ${meals.length===0?`<div class="xs muted">${t().noMeals}</div>`:meals.map(m=>`<div class="soft flex items-center justify-between xs" style="padding:8px 11px;"><span class="bold">${m.name}</span><span class="tabular">${m.kcal} ${t().kcal} • <strong style="color:var(--brand);">${m.p}g P</strong> <button onclick="deleteMeal(${m.id})" style="color:var(--danger);font-size:15px;">×</button></span></div>`).join('')}
    </div>

    <!-- Weight Journey Chart -->
    <div class="card flex-col gap-2">
      <div class="flex items-center justify-between"><h3 class="h3">${t().weightLogTitle}</h3><span class="xs bold tabular" style="color:var(--brand);">${state.profile.weightKg} kg → ${state.profile.targetWeightKg} kg</span></div>
      <svg viewBox="0 0 300 90" class="soft w-full" style="height:88px;">
        <line x1="16" y1="${78-((state.profile.targetWeightKg-wMin)/(Math.max(1,wMax-wMin)))*60}" x2="284" y2="${78-((state.profile.targetWeightKg-wMin)/(Math.max(1,wMax-wMin)))*60}" stroke="#10B981" stroke-opacity="0.4" stroke-dasharray="4 3"/>
        ${wlogs.length>1?`<polyline points="${wPts}" fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round"/>`:''}
        ${wlogs.map((w,i)=>`<circle cx="${wlogs.length===1?150:20+(i/(wlogs.length-1))*260}" cy="${78-((w.weight-wMin)/(Math.max(1,wMax-wMin)))*60}" r="4.5" fill="#10B981"/>`).join('')}
      </svg>
      <div class="flex gap-2">
        <input id="wt-input" type="number" step="0.2" class="input flex-1 tabular" value="${state.profile.weightKg}" />
        <button onclick="saveWeightLog()" class="btn-primary shrink-0">${t().logWeight}</button>
      </div>
    </div>

    <div class="card flex-col gap-2">
      <div class="flex items-center justify-between"><h3 class="h3 flex items-center gap-2"><span style="color:#F59E0B;">${ICONS.shield}</span>${t().kneeJournalTitle}</h3><span class="xs bold tabular" style="color:${last.pain>=4?'#EF4444':(last.pain>=2?'#F59E0B':'#10B981')};">${last.pain}/10</span></div>
      <svg viewBox="0 0 300 90" class="soft w-full" style="height:90px;">
        <line x1="16" y1="78" x2="284" y2="78" stroke="var(--line)"/><line x1="16" y1="48" x2="284" y2="48" stroke="#F59E0B" stroke-opacity="0.35" stroke-dasharray="3 3"/>
        ${logs.length>1?`<polyline points="${pts}" fill="none" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`:''}
        ${logs.map((l,i)=>`<circle cx="${logs.length===1?150:20+(i/(logs.length-1))*260}" cy="${78-(l.pain/10)*60}" r="4.5" fill="${l.pain>=4?'#EF4444':(l.pain>=2?'#F59E0B':'#10B981')}"/>`).join('')}
      </svg>
      <div class="flex justify-between xs"><span class="muted">${t().painLevel}</span><span id="knee-val" class="bold tabular">${last.pain}/10</span></div>
      <input id="knee-slider" type="range" min="0" max="10" value="${last.pain}" oninput="document.getElementById('knee-val').textContent=this.value+'/10'"/>
      <div class="flex gap-2"><input id="knee-note" class="input flex-1" placeholder="${t().painNotePh}"/><button onclick="saveKneeLog()" class="btn-primary shrink-0">${t().saveEntry}</button></div>
    </div>

    <div class="card flex-col gap-2">
      <h3 class="h3">${t().sleepTitle}</h3>
      <div class="sleep-form">
        <label class="xs muted">${t().sleepHours}<input id="sleep-hrs" type="number" step="0.5" value="${sleep.hrs}" class="input mt-1 tabular"/></label>
        <label class="xs muted">${isAr()?'الجودة':'Quality'}<select id="sleep-q" class="input mt-1"><option value="great" ${sleep.q==='great'?'selected':''}>${isAr()?'ممتاز':'Great'}</option><option value="good" ${sleep.q==='good'?'selected':''}>${isAr()?'كويس':'Good'}</option><option value="poor" ${sleep.q==='poor'?'selected':''}>${isAr()?'متقطع':'Restless'}</option></select></label>
        <button onclick="saveSleep()" class="btn-primary">${t().saveSleep}</button>
      </div>
    </div>
  `;
}

// ============================================================================
//  5. PROFILE, XP, BADGES & WEEKLY CHART VIEW
// ============================================================================
function viewProfile() {
  const avgKnee = state.kneeLog.length ? (state.kneeLog.reduce((s,l)=>s+l.pain,0)/state.kneeLog.length).toFixed(1) : '0.0';
  const lv = getLevelInfo(), badges = getBadges();
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const k = d.toISOString().slice(0,10);
    const mins = state.completedDays[k]?.mins || 0;
    last7.push({ lbl: t().daysShort[d.getDay()===6?0:d.getDay()+1].slice(0, isAr()?3:2), mins });
  }
  const maxM = Math.max(30, ...last7.map(x=>x.mins));

  return `
    <h1 class="h1">${t().profileTitle}</h1>
    <div class="card flex-col gap-2">
      <div class="flex items-center justify-between"><span class="sm bold flex items-center gap-2"><span style="color:#F59E0B;">${ICONS.trophy}</span>${t().level} ${lv.lvl} — ${lv.title}</span><span class="xs bold tabular" style="color:var(--brand);">${lv.xp} XP</span></div>
      <div class="bar-track tall"><div class="bar-fill xp" style="width:${lv.pct}%"></div></div>
      <div class="xs muted tabular">${lv.inLvl}/250 XP ${isAr()?'للمستوى التالي':'to next level'}</div>
    </div>

    <div class="grid-3 text-center">
      <div class="card"><div class="h2 tabular" style="color:var(--brand);">${state.history.length}</div><div class="xs muted">${t().totalWorkouts}</div></div>
      <div class="card"><div class="h2 tabular">${state.history.reduce((s,h)=>s+(h.mins||0),0)}</div><div class="xs muted">${t().totalMins}</div></div>
      <div class="card"><div class="h2 tabular" style="color:#F59E0B;">${avgKnee}</div><div class="xs muted">${t().avgKnee}</div></div>
    </div>

    <!-- Last 7 Days Bar Chart -->
    <div class="card flex-col gap-2">
      <h3 class="h3">${t().weekChartTitle}</h3>
      <div class="week-chart">
        ${last7.map(d=>`<div class="wc-col"><span class="xs muted tabular" style="font-size:10.5px;">${d.mins||''}</span><div class="wc-bar ${d.mins?'':'empty'}" style="height:${d.mins?Math.max(14,Math.round((d.mins/maxM)*72)):8}px;"></div><span class="xs muted">${d.lbl}</span></div>`).join('')}
      </div>
    </div>

    <!-- Badges -->
    <div class="card flex-col gap-2">
      <h3 class="h3">${t().badgesTitle} (${badges.filter(b=>b.ok).length}/${badges.length})</h3>
      <div class="badge-grid">
        ${badges.map(b=>`<div class="badge-item ${b.ok?'unlocked':'locked'}"><span class="badge-ico">${b.ico}</span><span class="xs bold">${isAr()?b.ar:b.en}</span></div>`).join('')}
      </div>
    </div>

    <form onsubmit="saveProfileForm(event)" class="card flex-col gap-3">
      <div class="flex items-center justify-between"><h3 class="h3">${t().profileTitle}</h3><span class="pill" style="background:var(--brand-soft);color:var(--brand);">BMI ${calcBMI().toFixed(1)}</span></div>
      <label class="xs muted">${t().nameLbl}<input id="pf-name" class="input mt-1" value="${state.profile.name}"/></label>
      <div class="grid-2">
        <label class="xs muted">${t().heightLbl}<input id="pf-height" type="number" class="input mt-1 tabular" value="${state.profile.heightCm}"/></label>
        <label class="xs muted">${t().weightLbl}<input id="pf-weight" type="number" step="0.5" class="input mt-1 tabular" value="${state.profile.weightKg}"/></label>
        <label class="xs muted">${t().targetWeightLbl}<input id="pf-target" type="number" step="0.5" class="input mt-1 tabular" value="${state.profile.targetWeightKg}"/></label>
        <label class="xs muted">${t().waterGoalLbl}<input id="pf-water" type="number" step="250" class="input mt-1 tabular" value="${state.profile.waterGoalMl}"/></label>
        <label class="xs muted">${t().calGoalLbl}<input id="pf-cal" type="number" step="50" class="input mt-1 tabular" value="${state.profile.calGoal}"/></label>
        <label class="xs muted">${t().protGoalLbl}<input id="pf-prot" type="number" step="5" class="input mt-1 tabular" value="${state.profile.proteinGoal}"/></label>
      </div>
      <button type="submit" class="btn-primary w-full">${t().saveProfile}</button>
    </form>

    <div class="card flex-col gap-2">
      <h3 class="h3">${t().historyTitle}</h3>
      ${state.history.length===0?`<p class="xs muted">${t().noHistory}</p>`:state.history.slice(0,8).map(h=>`<div class="soft flex items-center justify-between xs" style="padding:9px 12px;"><div><div class="bold">${h.title}</div><div class="muted">${h.date}${h.feel?' • '+h.feel:''}</div></div><div class="tabular bold" style="color:var(--brand);">${h.mins} ${t().min}</div></div>`).join('')}
    </div>

    <div class="card flex-col gap-2">
      <h3 class="h3">${t().settingsTitle}</h3>
      <button onclick="toggleVoiceCoach()" class="btn-soft w-full">${ICONS.mic} ${state.voiceCoach?t().voiceOn:t().voiceOff}</button>
      <div class="grid-2">
        <button onclick="exportBackup()" class="btn-soft">${t().exportData}</button>
        <button onclick="resetToday()" class="btn-soft" style="background:var(--danger-soft);color:var(--danger);">${t().resetDay}</button>
      </div>
    </div>
  `;
}

// ============================================================================
//  EXERCISE DETAIL MODAL (Live Animated Demo + Slow-Mo + YouTube Video Link!)
// ============================================================================
let demoSlow = false, demoPaused = false;
function openDetail(id, isSwapped) {
  demoSlow = false; demoPaused = false;
  const ex = EXERCISES[id]; if (!ex) return; const info = ex[state.lang];
  const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.yt || info.name + ' proper form')}`;
  document.getElementById('detail-content').innerHTML = `
    <div class="flex items-start justify-between gap-2 mb-3">
      <div><span class="pill" style="background:var(--brand-soft);color:var(--brand);">${isSwapped?t().kneeSwapBadge:t().kneeSafeBadge} • ${t()[ex.phase]}</span><h2 class="h2 mt-2">${info.name}</h2><div class="xs muted mt-1">${info.muscles.join(' • ')}</div></div>
      <button onclick="closeDetail()" class="chip-btn">${ICONS.x}</button>
    </div>
    <div id="detail-stage" class="pose-box lg mb-2">
      <span class="demo-live-tag">● ${t().demoLive}</span>
      ${animatedPoseSVG(ex.pose,'#10B981', true)}
      <div class="demo-tempo-bar"><div class="demo-tempo-fill"></div></div>
    </div>
    <div class="grid-2 mb-3">
      <button onclick="toggleDemoPause()" id="btn-dpause" class="btn-soft">${ICONS.pause} ${t().pause}</button>
      <button onclick="toggleDemoSlow()" id="btn-dslow" class="btn-soft">🐢 ${t().slowMo}</button>
    </div>
    <a href="${ytUrl}" target="_blank" rel="noopener noreferrer" class="btn-video mb-3">${ICONS.video} ${t().watchVideo}</a>
    <div class="grid-3 text-center mb-3 tabular">
      <div class="soft" style="padding:8px;"><div class="xs muted">${t().sets}</div><div class="sm bold">${ex.sets}</div></div>
      <div class="soft" style="padding:8px;"><div class="xs muted">${t().reps}</div><div class="sm bold">${ex.reps}</div></div>
      <div class="soft" style="padding:8px;"><div class="xs muted">${t().tempo}</div><div class="sm bold">${ex.tempo}</div></div>
    </div>
    ${ex.kneeLoad==='cushion'?`<div class="soft xs mb-3" style="padding:10px;background:var(--amber-soft);color:#F59E0B;">💡 ${t().cushionedTip}</div>`:''}
    <div class="flex-col gap-2 xs">
      <div><div class="bold mb-1">${t().howTo}</div><ol class="muted">${info.steps.map(s=>`<li>${s}</li>`).join('')}</ol></div>
      <div class="soft" style="padding:10px;"><div class="bold" style="color:#0EA5E9;">${t().breathing}</div><div class="muted">${info.breath}</div></div>
      <div class="soft" style="padding:10px;"><div class="bold" style="color:#EF4444;">${t().mistake}</div><div class="muted">${info.mistake}</div></div>
    </div>
  `;
  document.getElementById('detail-modal').classList.remove('hidden');
}
function toggleDemoPause() {
  demoPaused = !demoPaused;
  document.getElementById('detail-stage')?.classList.toggle('paused-demo', demoPaused);
  const b = document.getElementById('btn-dpause');
  if (b) b.innerHTML = `${demoPaused?ICONS.play:ICONS.pause} ${demoPaused?t().resume:t().pause}`;
}
function toggleDemoSlow() {
  demoSlow = !demoSlow;
  document.getElementById('detail-stage')?.classList.toggle('anim-slow', demoSlow);
  const b = document.getElementById('btn-dslow');
  if (b) b.innerHTML = demoSlow ? `⚡ ${t().normalSpeed}` : `🐢 ${t().slowMo}`;
}
function closeDetail() { document.getElementById('detail-modal').classList.add('hidden'); }
function closeModalBackdrop(e, id) { if (e.target.id === id) document.getElementById(id).classList.add('hidden'); }

// ============================================================================
//  FULL-SCREEN GUIDED WORKOUT PLAYER (Animated Demo + Voice Coach + Post Check-in)
// ============================================================================
let player = { active:false, isDesk:false, title:'', dayIdx:0, queue:[], idx:0, remaining:0, running:false, timerHandle:null, startedAt:0, kcalEst:0, targets:[], feelDiff:'ok', feelKnee:'good' };
function buildQueue(ids) {
  const q = [];
  ids.forEach(id => {
    const ex = resolveExercise(id); if (!ex) return;
    for (let s = 1; s <= ex.sets; s++) {
      q.push({ ex, isRest:false, durationSec: ex.holdSec||40, setNum:s, totalSets:ex.sets });
      if (ex.restSec > 0 && s < ex.sets) q.push({ ex, isRest:true, durationSec:ex.restSec, setNum:s, totalSets:ex.sets });
    }
  });
  return q;
}
function launchPlayer(title, ids, isDesk, dayIdx, kcalEst) {
  const targets = [...new Set(ids.flatMap(id => EXERCISES[id]?.targets || []))];
  player = { active:true, isDesk, title, dayIdx, queue:buildQueue(ids), idx:0, remaining:0, running:true, timerHandle:null, startedAt:Date.now(), kcalEst, targets, feelDiff:'ok', feelKnee:'good' };
  openPlayerStep(0);
}
function startWorkout(dayIdx) { const p = WEEKLY_PLAN[dayIdx]; launchPlayer(p[state.lang].title, p.exercises, false, dayIdx, p.estKcal); }
function startDeskSequence() { launchPlayer(isAr()?'استراحة المكتب (6 دقائق)':'6-Min Desk Break', DESK_BREAK_SEQUENCE, true, todayPlanIndex(), 30); }
function startCustomWorkout(id) {
  const cw = state.customWorkouts.find(w=>w.id===id); if (!cw) return;
  launchPlayer(isAr()?(cw.nameAr||cw.name):(cw.nameEn||cw.name), cw.exercises, false, todayPlanIndex(), cw.exercises.length * 18);
}

function openPlayerStep(idx) {
  clearInterval(player.timerHandle);
  if (idx >= player.queue.length) { finishWorkout(); return; }
  player.idx = Math.max(0, idx);
  const step = player.queue[player.idx];
  player.remaining = step.durationSec; player.running = true;
  document.getElementById('player-modal').classList.remove('hidden');
  renderPlayer();
  beep(step.isRest?480:660, 0.14, 1);
  speakCoach(step.isRest ? (isAr()?'راحة، خد نفسك':'Rest, catch your breath') : step.ex[state.lang].name);
  player.timerHandle = setInterval(() => {
    if (!player.running) return;
    player.remaining -= 1;
    if (player.remaining === Math.floor(step.durationSec/2) && step.durationSec >= 20 && !step.isRest) {
      speakCoach(isAr()?'منتصف الوقت':'Halfway there');
    }
    if (player.remaining <= 3 && player.remaining > 0) beep(520,0.06,1);
    if (player.remaining <= 0) { beep(820,0.14,2); openPlayerStep(player.idx+1); return; }
    const cd = document.getElementById('pl-time'), rg = document.getElementById('pl-ring');
    if (cd) cd.textContent = formatMMSS(Math.max(0, player.remaining));
    if (rg) rg.setAttribute('stroke-dashoffset', String(339.29*(1-player.remaining/step.durationSec)));
  }, 1000);
}
function togglePlayerRun() {
  player.running = !player.running;
  const b = document.getElementById('pl-toggle-btn');
  if (b) b.innerHTML = `${player.running?ICONS.pause:ICONS.play} ${player.running?t().pause:t().resume}`;
  document.getElementById('pl-stage')?.classList.toggle('paused-demo', !player.running);
}
function swapCurrentPlayerMove() {
  const step = player.queue[player.idx]; if (!step) return;
  const alt = EXERCISES[step.ex.swapId] || EXERCISES.thoracic_open;
  const oldId = step.ex.id;
  player.queue.forEach(it => { if (it.ex.id === oldId) it.ex = { ...alt, _isSwapped:true }; });
  showToast(t().swappedToast); renderPlayer();
}
function renderPlayer() {
  const step = player.queue[player.idx], info = step.ex[state.lang];
  const color = step.isRest ? '#0EA5E9' : '#10B981';
  const offset = 339.29 * (1 - player.remaining / step.durationSec);
  const pct = Math.round(((player.idx+1)/player.queue.length)*100);
  const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(step.ex.yt || info.name + ' proper form')}`;
  document.getElementById('player-content').innerHTML = `
    <div class="flex-col gap-2">
      <div class="flex items-center justify-between gap-2">
        <button onclick="closePlayer()" class="chip-btn">${ICONS.x}</button>
        <span class="xs bold" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${player.title}</span>
        <div class="flex gap-1 items-center">
          <button onclick="toggleVoiceCoach()" class="chip-btn" style="color:${state.voiceCoach?'var(--brand)':'var(--muted)'};">${ICONS.mic}</button>
          <span class="pill soft tabular">${player.idx+1}/${player.queue.length}</span>
        </div>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color};"></div></div>
    </div>
    <div class="flex-col items-center justify-center gap-3 flex-1">
      <span class="pill" style="background:${step.isRest?'var(--water-soft)':'var(--brand-soft)'};color:${color};">${step.isRest?t().rest:t()[step.ex.phase]} • ${step.setNum}/${step.totalSets}</span>
      <h2 class="h2 text-center">${step.isRest?(isAr()?'خد نفسك واستعد':'Catch Your Breath'):info.name}</h2>
      <div id="pl-stage" class="pose-box player">
        ${!step.isRest?`<span class="demo-live-tag">● ${t().demoLive}</span>`:''}
        ${animatedPoseSVG(step.ex.pose, color, !step.isRest)}
        ${!step.isRest?'<div class="demo-tempo-bar"><div class="demo-tempo-fill"></div></div>':''}
      </div>
      <div class="ring-wrap" style="width:138px;height:138px;">
        <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" stroke="var(--line)" stroke-width="8" fill="none"/><circle id="pl-ring" cx="60" cy="60" r="54" stroke="${color}" stroke-width="8" stroke-linecap="round" fill="none" stroke-dasharray="339.29" stroke-dashoffset="${offset}" class="ring-anim"/></svg>
        <div class="ring-center"><div id="pl-time" class="ring-time" style="font-size:27px;">${formatMMSS(player.remaining)}</div><div class="xs muted">${step.isRest?t().rest:step.ex.reps}</div></div>
      </div>
      ${!step.isRest?`
        <div class="soft xs muted text-center w-full" style="padding:9px 12px;">${info.steps[0]}${step.ex.kneeLoad==='cushion'?`<div class="mt-1 bold" style="color:#F59E0B;">💡 ${t().cushionedTip}</div>`:''}</div>
        <div class="flex wrap justify-center gap-2">
          <button onclick="swapCurrentPlayerMove()" class="pill" style="background:var(--amber-soft);color:#F59E0B;border:1px solid rgba(245,158,11,0.4);padding:6px 12px;">${ICONS.shield} ${t().swapLabel}</button>
          <a href="${ytUrl}" target="_blank" rel="noopener noreferrer" class="pill" style="background:rgba(220,38,38,0.16);color:#F87171;border:1px solid rgba(220,38,38,0.35);padding:6px 12px;">${ICONS.video} ${isAr()?'فيديو':'Video'}</a>
        </div>`
      :`<div class="xs muted">${isAr()?'التالي':'Next'}: <strong style="color:var(--ink);">${player.queue[player.idx+1]?.ex[state.lang].name||''}</strong></div>`}
    </div>
    <div class="grid-3">
      <button onclick="openPlayerStep(${player.idx-1})" class="btn-soft">${t().prev}</button>
      <button id="pl-toggle-btn" onclick="togglePlayerRun()" class="btn-primary" style="background:${color};">${player.running?ICONS.pause:ICONS.play} ${player.running?t().pause:t().resume}</button>
      <button onclick="openPlayerStep(${player.idx+1})" class="btn-soft">${step.isRest?t().skip:t().next}</button>
    </div>
  `;
}

function finishWorkout() {
  clearInterval(player.timerHandle);
  const mins = Math.max(1, Math.round((Date.now()-player.startedAt)/60000));
  player._mins = mins;
  beep(880,0.16,3);
  speakCoach(isAr()?'عاش يا بطل! خلصت تمرين اليوم':'Awesome work! Workout complete');
  renderFinishScreen();
}
function setPostFeel(type, val) { player[type] = val; renderFinishScreen(); }
function renderFinishScreen() {
  const diffOpts = [{v:'easy',ar:'سهل',en:'Easy'},{v:'ok',ar:'مناسب',en:'Just Right'},{v:'hard',ar:'صعب',en:'Hard'}];
  const kneeOpts = [{v:'good',ar:'مرتاحة',en:'Great'},{v:'mild',ar:'بسيط',en:'Mild'},{v:'rest',ar:'مضايقة',en:'Sore'}];
  document.getElementById('player-content').innerHTML = `
    <div class="flex-col items-center justify-center gap-4 text-center flex-1">
      <div style="width:84px;height:84px;border-radius:999px;background:var(--brand-soft);color:var(--brand);display:flex;align-items:center;justify-content:center;">${ICONS.check}</div>
      <h2 class="h1">${t().finishTitle}</h2><p class="sm muted">${t().finishSub}</p>
      <div class="grid-3 w-full" style="max-width:340px;">
        <div class="card" style="padding:10px;"><div class="xs muted">${isAr()?'الوقت':'Time'}</div><div class="sm extrabold tabular">${player._mins} ${t().min}</div></div>
        <div class="card" style="padding:10px;"><div class="xs muted">${t().kcal}</div><div class="sm extrabold tabular" style="color:var(--brand);">~${player.kcalEst}</div></div>
        <div class="card" style="padding:10px;"><div class="xs muted">XP</div><div class="sm extrabold tabular" style="color:#F59E0B;">+${player.isDesk?20:100}</div></div>
      </div>
      <div class="card w-full flex-col gap-2" style="max-width:360px;">
        <div class="xs bold">${t().rateDiff}</div>
        <div class="grid-3">${diffOpts.map(o=>`<button onclick="setPostFeel('feelDiff','${o.v}')" class="filter-chip ${player.feelDiff===o.v?'active':''}">${isAr()?o.ar:o.en}</button>`).join('')}</div>
        <div class="xs bold mt-2">${t().rateKnee}</div>
        <div class="grid-3">${kneeOpts.map(o=>`<button onclick="setPostFeel('feelKnee','${o.v}')" class="filter-chip ${player.feelKnee===o.v?'active':''}">${isAr()?o.ar:o.en}</button>`).join('')}</div>
      </div>
      <button onclick="saveFinishedAndClose()" class="btn-primary" style="padding:13px 28px;">${t().backHome}</button>
    </div>
  `;
}
function saveFinishedAndClose() {
  const k = todayKey();
  if (player.isDesk) state.breaksByDate[k] = (state.breaksByDate[k]||0) + 1;
  else {
    state.completedDays[k] = { dayIdx:player.dayIdx, mins:player._mins, kcal:player.kcalEst, title:player.title };
    state.history.unshift({ date:k, title:player.title, mins:player._mins, kcal:player.kcalEst, targets:player.targets, feel:player.feelDiff });
    if (state.history.length > 50) state.history = state.history.slice(0,50);
  }
  if (player.feelKnee === 'rest') { state.kneeStatus = 'rest'; state.kneeLog.push({ date:k, pain:5, note:'بعد التمرين' }); }
  else if (player.feelKnee === 'mild') state.kneeLog.push({ date:k, pain:2, note:'بعد التمرين' });
  saveState();
  closePlayer(true);
  showToast(isAr()?`+${player.isDesk?20:100} XP تم حفظ التمرين!`:`+${player.isDesk?20:100} XP saved!`);
}
function closePlayer(goHome = false) {
  clearInterval(player.timerHandle); player.active = false;
  try { window.speechSynthesis?.cancel(); } catch {}
  document.getElementById('player-modal').classList.add('hidden');
  if (goHome) state.tab = 'home';
  renderBottomNav(); render();
}

// Boot
applyChrome();
render();
