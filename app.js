const WIDTH = 1125;
const HEIGHT = 684;
const CELL_SIZE = 9;
const COLS = Math.floor(WIDTH / CELL_SIZE);
const ROWS = Math.floor(HEIGHT / CELL_SIZE);
const CAT_CX = 535;
const TREE_X = 620;
const TREE_SCALE = 1.12;
const TREE_ANCHOR_Y = 170;
const CAMERA_ZOOM = 1.15;
const CAMERA_CENTER_X = WIDTH * 0.5;
const CAMERA_CENTER_Y = HEIGHT * 0.47;
const YAWN_PERIOD = 20;
const YAWN_START = 3.5;
const YAWN_DURATION = 4.5;
const CHRISTMAS_TICKER_DURATION = 6;
const CHRISTMAS_TICKER_FADE_DURATION = 1.6;
const TARGET_FRAME_MS = 1000 / 30;
const ASCII_CHARS = " .:-=+*#%@";
const SKY_TWINKLES = [
  [282, 66, 0.2],
  [462, 54, 1.9],
  [750, 66, 3.4],
  [954, 90, 5.1],
  [246, 222, 2.7],
  [822, 294, 4.3],
];

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
function resizeCanvasForDisplay() {
  const pixelRatio = 2;
  canvas.width = Math.round(WIDTH * pixelRatio);
  canvas.height = Math.round(HEIGHT * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

resizeCanvasForDisplay();
window.addEventListener("resize", resizeCanvasForDisplay);

const welcomeLayer = document.getElementById("welcome-layer");
const welcomeForm = document.getElementById("welcome-form");
const nameInput = document.getElementById("guest-name");
const statusMessage = document.getElementById("status-message");
const backgroundMusic = document.getElementById("background-music");
const musicTrack = document.getElementById("music-track");
const musicPanel = document.getElementById("music-panel");
const musicBubble = document.getElementById("music-bubble");
const musicStatus = document.getElementById("music-status");
const volumeLevel = document.getElementById("volume-level");
const toggleMusicButton = document.getElementById("toggle-music");
const visitorCounter = document.getElementById("visitor-counter");
const visitorCounterStatus = document.getElementById("visitor-counter-status");

const MUSIC_TRACKS = [
  { name: "Nhạc 1", src: "assets/track01.mp3" },
  { name: "Nhạc 2", src: "assets/track02.mp3" },
  { name: "Nhạc 3", src: "assets/track03.mp3" },
  { name: "Nhạc 4", src: "assets/track04.mp3" },
  { name: "Nhạc 5", src: "assets/track05.mp3" },
  { name: "Nhạc 6", src: "assets/track06.mp3" },
  { name: "Nhạc 7", src: "assets/track07.mp3" },
  { name: "Nhạc 8", src: "assets/track08.mp3" },
  { name: "Nhạc 9", src: "assets/track09.mp3" },
  { name: "Nhạc 10", src: "assets/track10.mp3" },
  { name: "Nhạc 11", src: "assets/track11.mp3" },
  { name: "M4A 1 (MP3)", src: "assets/track12.mp3" },
  { name: "M4A 2 (MP3)", src: "assets/track13.mp3" },
  { name: "M4A 3 (MP3)", src: "assets/track14.mp3" },
];
const DEFAULT_VOLUME = 0.45;
const VOLUME_STEP = 0.1;

if (location.hostname === "huybu4542.github.io") {
  visitorCounter.addEventListener("load", () => {
    visitorCounter.hidden = false;
    visitorCounterStatus.hidden = true;
  }, { once: true });
  visitorCounter.addEventListener("error", () => {
    visitorCounterStatus.textContent = "Bộ đếm tạm thời không khả dụng";
  }, { once: true });
  visitorCounter.src = "https://api.visitorbadge.io/api/visitors?path=huybu4542.github.io%2Fchristmas-cat-project%2F&label=L%C6%B0%E1%BB%A3t%20xem&labelColor=%231a382e&countColor=%23d3a85e&style=flat";
} else {
  visitorCounterStatus.textContent = "Bộ đếm hiển thị trên trang đã xuất bản";
}

const state = {
  started: false,
  name: "Bạn của tôi",
  tickerStartedAt: -1,
  time: 0,
  catMotionTime: 0,
  mouseX: CAT_CX,
  mouseY: 300,
  lightMode: 0,
  musicPlaying: false,
  musicError: "",
  musicAnalysisError: "",
  musicEnergy: 0,
  musicAverage: 0,
  musicBeatPulse: 0,
  lastMusicBeatAt: -1,
  pawStartedAt: -1,
  pawUntil: -1,
  pawTargetX: CAT_CX,
  pawTargetY: 300,
  pawSide: 1,
  pawContactAt: -1,
  meowUntil: -1,
};

const effects = {
  snow: [],
  particles: [],
};
let pointerOnCat = false;
let musicAudioContext = null;
let musicAnalyser = null;
let musicMediaSource = null;
let musicFrequencyData = null;
let musicAnalysisUnavailable = false;

MUSIC_TRACKS.forEach((track, index) => {
  const option = document.createElement("option");
  option.value = String(index);
  option.textContent = track.name;
  musicTrack.append(option);
});
backgroundMusic.src = MUSIC_TRACKS[0].src;
backgroundMusic.volume = DEFAULT_VOLUME;
volumeLevel.textContent = `${Math.round(DEFAULT_VOLUME * 100)}%`;

function selectedMusicTrack() {
  return MUSIC_TRACKS[Number(musicTrack.value)];
}

function updateMusicControls(message) {
  toggleMusicButton.textContent = state.musicPlaying ? "Ⅱ" : "▶";
  toggleMusicButton.setAttribute("aria-label", state.musicPlaying ? "Tạm dừng nhạc" : "Phát nhạc");
  toggleMusicButton.title = state.musicPlaying ? "Tạm dừng nhạc" : "Phát nhạc";
  toggleMusicButton.setAttribute("aria-pressed", String(state.musicPlaying));
  volumeLevel.textContent = `${Math.round(backgroundMusic.volume * 100)}%`;
  musicBubble.classList.toggle("is-playing", state.musicPlaying);
  musicBubble.setAttribute("aria-label", state.musicPlaying ? "Mở trình phát nhạc đang phát" : "Mở trình phát nhạc");
  musicStatus.textContent = message || state.musicError || state.musicAnalysisError || (state.musicPlaying
    ? `Đang phát: ${selectedMusicTrack().name}`
    : `Đã dừng: ${selectedMusicTrack().name}`);
}

function initializeMusicAnalysis() {
  if (musicAnalyser || musicAnalysisUnavailable) return;
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    musicAnalysisUnavailable = true;
    state.musicAnalysisError = "Trình duyệt không hỗ trợ hiệu ứng theo nhịp nhạc.";
    return;
  }

  try {
    musicAudioContext = new AudioContextConstructor();
    musicAnalyser = musicAudioContext.createAnalyser();
    musicAnalyser.fftSize = 512;
    musicAnalyser.smoothingTimeConstant = 0.45;
    musicMediaSource = musicAudioContext.createMediaElementSource(backgroundMusic);
    musicMediaSource.connect(musicAnalyser);
    musicAnalyser.connect(musicAudioContext.destination);
    musicFrequencyData = new Uint8Array(musicAnalyser.frequencyBinCount);
  } catch (error) {
    if (musicMediaSource) musicMediaSource.connect(musicAudioContext.destination);
    musicAnalyser = null;
    musicAnalysisUnavailable = true;
    const detail = error instanceof Error && error.message ? ` ${error.message}` : "";
    state.musicAnalysisError = `Không phân tích được nhịp nhạc.${detail}`;
    statusMessage.textContent = state.musicAnalysisError;
  }
}

function updateMusicMotion(delta) {
  let energy = 0;
  if (state.musicPlaying && musicAnalyser && musicFrequencyData) {
    musicAnalyser.getByteFrequencyData(musicFrequencyData);
    const endBin = Math.min(7, musicFrequencyData.length);
    for (let bin = 1; bin < endBin; bin += 1) {
      energy += musicFrequencyData[bin];
    }
    energy /= Math.max(1, endBin - 1) * 255;
    state.musicAverage += (energy - state.musicAverage) * 0.035;
    const beatThreshold = Math.max(0.18, state.musicAverage * 1.28);
    if (energy > beatThreshold && energy > 0.22 && state.time - state.lastMusicBeatAt > 0.24) {
      state.musicBeatPulse = 1;
      state.lastMusicBeatAt = state.time;
    }
  }

  const targetEnergy = state.musicPlaying ? energy : 0;
  const smoothing = targetEnergy > state.musicEnergy ? 0.3 : 0.09;
  state.musicEnergy += (targetEnergy - state.musicEnergy) * smoothing;
  state.musicBeatPulse = Math.max(0, state.musicBeatPulse - delta * 3);
  const speed = state.musicPlaying
    ? 1 + state.musicEnergy * 1.25 + state.musicBeatPulse * 0.9
    : 1;
  state.catMotionTime += delta * speed;
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

for (let layer = 0; layer < 3; layer += 1) {
  const count = [55, 38, 18][layer];
  for (let index = 0; index < count; index += 1) {
    effects.snow.push({
      x: randomBetween(0, WIDTH),
      y: randomBetween(0, HEIGHT),
      speed: [18, 34, 58][layer] * randomBetween(0.75, 1.25),
      drift: randomBetween(0, Math.PI * 2),
      symbol: ["✧", "❅", "❄"][layer],
      color: ["#c5dcf5", "#e7f5ff", "#ffffff"][layer],
      layer,
    });
  }
}

function clamp(value) {
  return Math.max(0, Math.min(255, Math.floor(value)));
}

function makeScene() {
  const distantPines = [
    [228, 390, 566, 63, [36, 91, 105]],
    [900, 363, 554, 75, [39, 101, 114]],
    [1005, 410, 565, 52, [42, 99, 110]],
  ];
  const ornaments = [
    [TREE_X - 42, 220, [255, 207, 91]],
    [TREE_X + 45, 286, [255, 116, 128]],
    [TREE_X - 40, 330, [139, 213, 255]],
    [TREE_X + 70, 400, [255, 207, 91]],
    [TREE_X - 95, 465, [255, 116, 128]],
    [TREE_X + 32, 510, [139, 213, 255]],
  ];
  const gifts = [
    [CAT_CX - 186, 570, 54, 40, [215, 38, 52], [248, 210, 65]],
    [CAT_CX + 178, 575, 48, 34, [42, 115, 225], [245, 245, 250]],
    [TREE_X + 178, 565, 58, 42, [230, 165, 35], [215, 35, 50]],
  ];
  const clouds = [
    [366, 174, 0.9],
    [930, 236, 1],
    [270, 340, 0.68],
  ];
  const stars = [
    [282, 66, [188, 162, 116]],
    [366, 90, [116, 159, 180]],
    [462, 54, [226, 205, 158]],
    [750, 66, [116, 159, 180]],
    [954, 90, [188, 162, 116]],
    [1074, 150, [116, 159, 180]],
    [246, 222, [226, 205, 158]],
    [402, 270, [116, 159, 180]],
    [822, 294, [188, 162, 116]],
    [1050, 330, [226, 205, 158]],
    [318, 378, [116, 159, 180]],
  ];
  const scene = new Array(ROWS);

  for (let row = 0; row < ROWS; row += 1) {
    const py = row * CELL_SIZE + CELL_SIZE / 2;
    const line = new Array(COLS);
    for (let col = 0; col < COLS; col += 1) {
      const px = col * CELL_SIZE + CELL_SIZE / 2;
      const treeLocalX = TREE_X + (px - TREE_X) / TREE_SCALE;
      const treeLocalY = TREE_ANCHOR_Y + (py - TREE_ANCHOR_Y) / TREE_SCALE;
      const sky = py / HEIGHT;
      let color = [
        clamp(18 + sky * 13),
        clamp(23 + sky * 15),
        clamp(31 + sky * 18),
      ];

      const moonDistance = Math.hypot(px - 135, py - 105);
      if (moonDistance < 135) {
        const glow = (1 - moonDistance / 135) ** 2;
        color = [
          clamp(color[0] + 42 * glow),
          clamp(color[1] + 34 * glow),
          clamp(color[2] + 16 * glow),
        ];
      }
      if (moonDistance < 42 && Math.hypot(px - 152, py - 96) > 35) {
        color = [255, 247, 218];
      }

      for (const [cloudX, cloudY, scale] of clouds) {
        const base = ((px - cloudX) / (82 * scale)) ** 2
          + ((py - cloudY) / (14 * scale)) ** 2;
        const leftPuff = ((px - (cloudX - 36 * scale)) / (24 * scale)) ** 2
          + ((py - (cloudY - 6 * scale)) / (18 * scale)) ** 2;
        const centerPuff = ((px - cloudX) / (31 * scale)) ** 2
          + ((py - (cloudY - 10 * scale)) / (21 * scale)) ** 2;
        const rightPuff = ((px - (cloudX + 38 * scale)) / (25 * scale)) ** 2
          + ((py - (cloudY - 5 * scale)) / (17 * scale)) ** 2;
        const cloudNorm = Math.min(base, leftPuff, centerPuff, rightPuff);
        if (cloudNorm <= 1) {
          const strength = 0.54 + (1 - cloudNorm) * 0.18;
          const cloudColor = py < cloudY
            ? [145, 163, 173]
            : [105, 127, 144];
          color = color.map((channel, index) => (
            clamp(channel + (cloudColor[index] - channel) * strength)
          ));
        }
      }
      for (const [starX, starY, starColor] of stars) {
        if (Math.abs(px - starX) <= CELL_SIZE / 2
          && Math.abs(py - starY) <= CELL_SIZE / 2) {
          color = starColor;
          break;
        }
      }

      const groundY = 588 + Math.sin(px * 0.008) * 14 + Math.cos(px * 0.022) * 6;
      if (py >= groundY) {
        const depth = Math.min(1, (py - groundY) / 85);
        const snow = 224 - depth * 36 + Math.sin(px * 0.18 + py * 0.25) * 7;
        color = [
          clamp(snow * 0.91),
          clamp(snow * 0.96),
          clamp(snow + 18),
        ];
      }

      for (const [treeX, treeTop, treeBase, treeWidth, pineColor] of distantPines) {
        if (py < treeTop || py > treeBase) continue;
        const progress = (py - treeTop) / (treeBase - treeTop);
        const halfWidth = treeWidth * progress;
        const edge = Math.abs(px - treeX);
        if (edge <= halfWidth + Math.sin(px * 0.12 + py * 0.09) * 3) {
          color = progress > 0.86 && edge > halfWidth * 0.82
            ? [147, 168, 181]
            : pineColor;
        }
      }

      if (py >= 465 && py <= 595 && px < 235) {
        if (Math.abs(py - 505) < 6 || Math.abs(py - 555) < 6) {
          color = [78, 61, 48];
        } else if (px % 48 < 12) {
          color = py < 473 ? [220, 232, 244] : [82, 64, 50];
        }
        if (px >= 72 && px <= 132 && py >= 504 && py <= 552) {
          if (px <= 78 || px >= 126 || py <= 510 || py >= 546) {
            color = [116, 72, 48];
          } else {
            const glow = 0.5 + 0.5 * Math.sin(px * 0.08 + py * 0.05);
            color = [
              clamp(255 * glow),
              clamp(184 + 45 * glow),
              clamp(87 + 45 * glow),
            ];
          }
        }
      }

      if (treeLocalY >= 80 && treeLocalY <= 590 && Math.abs(treeLocalX - TREE_X) < 340) {
        if (treeLocalY >= 535 && treeLocalY <= 592 && Math.abs(treeLocalX - TREE_X) <= 24) {
          color = [92, 58, 36];
        } else if (treeLocalY >= 80 && treeLocalY <= 550) {
          const tier = Math.floor((treeLocalY - 80) / 67);
          if (tier >= 0 && tier < 7) {
            const yTop = 80 + tier * 67;
            const progress = (treeLocalY - yTop) / 78;
            const widthLimit = (54 + tier * 44) * progress * 1.12;
            const jagged = Math.sin(treeLocalX * 0.24 + tier * 1.9) * 8;
            if (Math.abs(treeLocalX - TREE_X) <= widthLimit + jagged) {
              const rim = progress > 0.82
                && Math.abs(treeLocalX - TREE_X) > widthLimit * 0.35;
              if (rim) {
                color = [233, 244, 255];
              } else {
                const shade = 0.85 + 0.15 * (
                  1 - Math.abs(treeLocalX - TREE_X) / Math.max(1, widthLimit)
                );
                const texture = 0.88 + 0.12 * Math.sin(treeLocalX * 0.4 + treeLocalY * 0.3);
                color = [
                  clamp(72 * shade * texture),
                  clamp(228 * shade * texture),
                  clamp(124 * shade * texture),
                ];
              }
            }
          }
        }
      }

      const starX = TREE_X;
      const starY = TREE_ANCHOR_Y + (88 - TREE_ANCHOR_Y) * TREE_SCALE;
      if (Math.abs(px - starX) <= 7 * TREE_SCALE && Math.abs(py - starY) <= 7 * TREE_SCALE) {
        color = [255, 218, 112];
      }
      for (const [ox, oy, ornamentColor] of ornaments) {
        const ornamentX = TREE_X + (ox - TREE_X) * TREE_SCALE;
        const ornamentY = TREE_ANCHOR_Y + (oy - TREE_ANCHOR_Y) * TREE_SCALE;
        if (Math.hypot(px - ornamentX, py - ornamentY) <= 7 * TREE_SCALE) {
          color = ornamentColor;
        }
      }
      for (let giftIndex = 0; giftIndex < gifts.length; giftIndex += 1) {
        const [gx, gy, gw, gh, boxColor, ribbonColor] = gifts[giftIndex];
        const scale = giftIndex === 2 ? TREE_SCALE : 1;
        const giftX = giftIndex === 2 ? TREE_X + (gx - TREE_X) * scale : gx;
        const giftY = giftIndex === 2 ? TREE_ANCHOR_Y + (gy - TREE_ANCHOR_Y) * scale : gy;
        if (Math.abs(px - giftX) <= gw * scale / 2 && Math.abs(py - giftY) <= gh * scale / 2) {
          color = Math.abs(px - giftX) <= 4 * scale || Math.abs(py - giftY) <= 3 * scale
            ? ribbonColor
            : boxColor;
          break;
        }
      }
      line[col] = color;
    }
    scene[row] = line;
  }
  return scene;
}

const sceneCache = makeScene();

function brightState(red, green, blue, minimumBrightness = 10) {
  red = clamp(red * 1.18);
  green = clamp(green * 1.18);
  blue = clamp(blue * 1.18);
  const brightness = 0.299 * red + 0.587 * green + 0.114 * blue;
  if (brightness < minimumBrightness) return ["", ""];
  const charIndex = Math.min(
    ASCII_CHARS.length - 1,
    Math.floor((brightness / 255) * (ASCII_CHARS.length - 1)),
  );
  return [ASCII_CHARS[charIndex], `#${red.toString(16).padStart(2, "0")}${green.toString(16).padStart(2, "0")}${blue.toString(16).padStart(2, "0")}`];
}

function makeBulbs(time) {
  const palette = [
    [92, 205, 255],
    [105, 255, 158],
    [255, 226, 105],
    [255, 112, 132],
    [226, 164, 255],
  ];
  const bulbs = [];
  let index = 0;
  for (let tier = 0; tier < 7; tier += 1) {
    const localYTop = 80 + tier * 67;
    const yTop = TREE_ANCHOR_Y + (localYTop - TREE_ANCHOR_Y) * TREE_SCALE;
    for (const fraction of [0.4, 0.77]) {
      const localBaseY = localYTop + fraction * 78;
      if (localBaseY > 538) continue;
      const baseY = TREE_ANCHOR_Y + (localBaseY - TREE_ANCHOR_Y) * TREE_SCALE;
      const halfWidth = (54 + tier * 44) * fraction * 1.12 * 0.82 * TREE_SCALE;
      for (let lx = TREE_X - halfWidth; lx <= TREE_X + halfWidth; lx += 24 * TREE_SCALE) {
        const norm = (lx - TREE_X) / Math.max(1, halfWidth);
        const ly = baseY + (1 - norm * norm) * 6 * TREE_SCALE;
        const [red, green, blue] = palette[index % palette.length];
        let pulse = 0.78 + 0.22 * Math.sin(time * 3.8 + index * 1.37);
        if (state.lightMode === 1) {
          pulse = ((time * 4.5 + index * 0.42) % 5) < 2.4 ? 1 : 0.62;
        } else if (state.lightMode === 2) {
          pulse = 0.84 + 0.16 * Math.sin(time * 1.8 + index * 0.48);
        }
        bulbs.push([lx, ly, red * pulse, green * pulse, blue * pulse]);
        index += 1;
      }
    }
  }
  return bulbs;
}

function yawnAmount(time) {
  const phase = time % YAWN_PERIOD;
  if (phase < YAWN_START || phase > YAWN_START + YAWN_DURATION) return 0;
  return Math.sin(((phase - YAWN_START) / YAWN_DURATION) * Math.PI);
}

function catColor(px, py, cx, cy, time, motionTime, mouseX, mouseY) {
  const headCy = cy - 137 + Math.sin(motionTime * 1.9) * 1.8;
  const yawn = yawnAmount(time);
  const tailProgress = (cy + 230 - py) / 260;
  if (px >= cx - 255 && px <= cx - 95 && tailProgress >= 0 && tailProgress <= 1) {
    const base = -Math.sin(tailProgress * 2.5) * 78 - tailProgress ** 1.8 * 32;
    const wave = Math.sin(motionTime * 2.6 - tailProgress * 4.2) * (12 + tailProgress * 26);
    const tailX = cx - 122 + base + wave;
    const thickness = 20 * (1 - 0.35 * tailProgress ** 2.2);
    if (Math.abs(px - tailX) <= thickness) {
      const shade = 1 - 0.32 * (Math.abs(px - tailX) / thickness) ** 2;
      const stripe = Math.floor(tailProgress * 11) % 2 === 0 ? 0.62 : 1;
      const value = clamp((164 + Math.sin(px * 0.75 + py * 0.45) * 12) * shade * stripe);
      return [value, value, clamp(value + 8)];
    }
  }

  const bowY = cy - 14;
  if (Math.abs(py - bowY) < 24 && Math.abs(px - cx) < 44) {
    if (Math.abs(px - cx) < 11 && Math.abs(py - bowY) < 11) return [246, 58, 68];
    if (Math.abs(py - bowY) <= Math.abs(px - cx) * 0.52 + 5) {
      const shade = 0.82 + 0.18 * Math.cos((px - cx) * 0.14);
      return [clamp(225 * shade), clamp(28 * shade), clamp(38 * shade)];
    }
  }

  const phase = time % YAWN_PERIOD;
  const turnStart = YAWN_START - 0.7;
  const turnDuration = YAWN_DURATION + 1.4;
  const yawnTurn = phase >= turnStart && phase <= turnStart + turnDuration
    ? Math.sin(((phase - turnStart) / turnDuration) * Math.PI) * 0.26
    : 0;
  const gazeTurn = Math.max(-1, Math.min(1, (mouseX - cx) / 260)) * 0.15;
  const headTurn = Math.sin(motionTime * 0.38) * 0.07 + gazeTurn + yawnTurn;
  const headCx = cx + headTurn * 16;
  const headScale = 1 - Math.min(0.13, Math.abs(headTurn) * 0.3);
  const angle = Math.sin(motionTime * 0.52) * 0.025 + yawn * 0.24;
  const headDx = (px - headCx) * headScale;
  const headDy = py - headCy;
  const faceX = headCx + headDx * Math.cos(angle) + headDy * Math.sin(angle);
  const faceY = headCy - headDx * Math.sin(angle) + headDy * Math.cos(angle);
  const headNorm = ((faceX - headCx) / (132 * headScale)) ** 2
    + ((faceY - headCy) / 112) ** 2;
  const hatTopY = headCy - 144;
  const hatBaseY = headCy - 87;
  const hatTipX = headCx + 22 * headScale;
  if (Math.hypot(faceX - hatTipX, faceY - (hatTopY - 2)) <= 9) {
    return [255, 250, 239];
  }
  if (faceY >= hatBaseY - 5 && faceY <= hatBaseY + 9
    && Math.abs(faceX - headCx) <= 72 * headScale) {
    return [255, 249, 235];
  }
  if (faceY >= hatTopY && faceY < hatBaseY - 5) {
    const progress = (faceY - hatTopY) / (hatBaseY - 5 - hatTopY);
    const hatCenterX = hatTipX + (headCx - hatTipX) * progress;
    const halfWidth = 5 + progress * 66 * headScale;
    if (Math.abs(faceX - hatCenterX) <= halfWidth) {
      const shade = Math.abs(faceX - hatCenterX) < 5 ? 1 : 0.88;
      return [clamp(222 * shade), clamp(38 * shade), clamp(52 * shade)];
    }
  }
  const leftEarX = headCx - 92 * headScale;
  const earTipRight = motionTime % 4.5 < 0.7
    ? headCx + 92 * headScale + Math.sin((motionTime % 4.5) * 18) * 7
    : headCx + 92 * headScale;
  const leftEar = faceY >= headCy - 155 && faceY <= headCy - 45
    && faceX >= headCx - 125 * headScale && faceX <= headCx - 22 * headScale
    && faceY - (headCy - 155) > Math.abs(faceX - leftEarX) * 1.25;
  const rightEar = faceY >= headCy - 155 && faceY <= headCy - 45
    && faceX >= headCx + 22 * headScale && faceX <= headCx + 128 * headScale
    && faceY - (headCy - 155) > Math.abs(faceX - earTipRight) * 1.25;

  if (headNorm <= 1 || leftEar || rightEar) {
    if (leftEar && faceY > headCy - 128 && Math.abs(faceX - leftEarX) < 32) {
      return [226, 154, 171];
    }
    if (rightEar && faceY > headCy - 128 && Math.abs(faceX - earTipRight) < 32) {
      return [226, 154, 171];
    }

    const blinkPhase = time % 4.8;
    const blink = (start, end) => {
      if (blinkPhase < start || blinkPhase > end) return 0;
      return Math.sin(((blinkPhase - start) / (end - start)) * Math.PI);
    };
    const close = Math.max(blink(0.12, 0.34), blink(0.43, 0.59) * 0.78);
    const eyeClose = Math.max(close, yawn * 0.98);
    for (const side of [-1, 1]) {
      const ex = headCx + side * 52 * headScale;
      const ey = headCy + 8;
      const eyeHeight = Math.max(CELL_SIZE * 0.72, 17 * (1 - eyeClose * 0.56));
      const eyeNorm = ((faceX - ex) / 27) ** 2 + ((faceY - ey) / eyeHeight) ** 2;
      if (eyeNorm <= 1) {
        if (eyeClose > 0.7) return [84, 61, 66];
        const lookX = Math.max(-1, Math.min(1, (mouseX - headCx) / 150));
        const lookY = Math.max(-1, Math.min(1, (mouseY - headCy) / 150));
        const pupilX = ex + lookX * 8;
        const pupilY = ey + lookY * 5;
        const pupil = ((faceX - pupilX) / 5) ** 2 + ((faceY - pupilY) / 10) ** 2;
        const glint = ((faceX - (pupilX - 2)) / 3) ** 2 + ((faceY - (pupilY - 3)) / 3) ** 2;
        const sparkle = ((faceX - (ex - 11)) / 2.5) ** 2 + ((faceY - (ey - 7)) / 2.5) ** 2;
        if (sparkle <= 1 || glint <= 1) return [255, 255, 239];
        if (pupil <= 1) return [38, 29, 34];
        const amber = 1 - eyeNorm * 0.12;
        return [clamp(255 * amber), clamp(202 * amber), clamp(76 * amber)];
      }
    }

    const noseDrop = faceY - (headCy + 28);
    if (noseDrop >= 0 && noseDrop <= 7 && Math.abs(faceX - headCx) <= noseDrop * 0.72 + 1) {
      return [238, 132, 153];
    }
    const mouthCenterY = headCy + 61;
    if (yawn > 0.08) {
      const mouthOpen = Math.pow(yawn, 0.82);
      const mouthWidth = 6 + mouthOpen * 25;
      const mouthHeight = 3 + mouthOpen * 31;
      const mouthX = (faceX - headCx) / mouthWidth;
      const mouthY = (faceY - mouthCenterY) / mouthHeight;
      const mouthNorm = mouthX ** 2 + mouthY ** 2;
      if (mouthNorm <= 1) {
        const fangTopY = mouthCenterY - mouthHeight * 0.76;
        const fangTipY = mouthCenterY - mouthHeight * 0.24;
        const fangProgress = (faceY - fangTopY) / (fangTipY - fangTopY);
        const fangCenterX = headCx + mouthWidth * 0.28;
        const fangHalfWidth = 4.5 * (1 - fangProgress) + 0.8;
        if (
          mouthOpen > 0.5
          && fangProgress >= 0
          && fangProgress <= 1
          && Math.abs(faceX - fangCenterX) <= fangHalfWidth
        ) {
          return [255, 242, 224];
        }

        const tongueNorm = ((faceX - headCx) / (mouthWidth * 0.58)) ** 2
          + ((faceY - (mouthCenterY + mouthHeight * 0.4)) / (mouthHeight * 0.36)) ** 2;
        if (tongueNorm <= 1) {
          return [
            clamp(244 - tongueNorm * 15),
            clamp(127 - tongueNorm * 46),
            clamp(151 - tongueNorm * 23),
          ];
        }
        return mouthNorm > 0.72 ? [58, 25, 35] : [82, 34, 45];
      }
    } else {
      const mouthY = headCy + 37 + Math.abs(faceX - headCx) * 0.28;
      if (Math.abs(faceX - headCx) <= 11 && Math.abs(faceY - mouthY) < 1.6) {
        return [103, 77, 82];
      }
    }

    for (const side of [-1, 1]) {
      for (const level of [-16, 0, 16]) {
        const startX = headCx + side * 24;
        const endX = headCx + side * 112;
        if (faceX >= Math.min(startX, endX) && faceX <= Math.max(startX, endX)) {
          const lineY = headCy + 38 + level + side * (faceX - headCx) * 0.12;
          if (Math.abs(faceY - lineY) < 1.4) return [225, 225, 232];
        }
      }
    }

    const muzzle = ((faceX - headCx) / 42) ** 2 + ((faceY - (headCy + 36)) / 25) ** 2;
    if (muzzle <= 1) {
      const value = clamp(238 + Math.sin(faceX * 0.55 + faceY * 0.35) * 5);
      return [value, clamp(value - 3), clamp(value + 2)];
    }

    const vWidth = Math.max(0, (faceY - (headCy - 48)) * 0.88);
    const white = faceY >= headCy - 48 && Math.abs(faceX - headCx) <= vWidth;
    const texture = Math.sin(faceX * 0.65 + Math.cos(faceY * 0.4) * 2.2) * 14;
    const edge = Math.max(0.55, 1 - 0.22 * Math.min(1, headNorm));
    if (white) {
      const value = clamp((232 + texture * 0.5) * edge);
      const cheek = Math.min(
        Math.hypot((faceX - headCx + 68) / 1.45, faceY - headCy - 31),
        Math.hypot((faceX - headCx - 68) / 1.45, faceY - headCy - 31),
      );
      if (cheek < 20) {
        const blush = (1 - cheek / 20) * 0.42;
        return [
          clamp(value + 24 * blush),
          clamp(value - 47 * blush),
          clamp(value - 35 * blush),
        ];
      }
      return [value, value, clamp(value + 5)];
    }

    let stripe = 1;
    if (faceY >= headCy - 105 && faceY <= headCy - 52
      && [-26, 0, 26].some((offset) => Math.abs(faceX - (headCx + offset)) < 6.5)) {
      stripe = 0.48;
    } else if (faceY >= headCy - 15 && faceY <= headCy + 35 && Math.abs(faceX - headCx) > 85) {
      stripe = Math.floor((faceY - headCy) / 11) % 2 === 0 ? 0.55 : 1;
    }
    const value = clamp((166 + texture) * edge * stripe);
    return [value, value, clamp(value + 5)];
  }

  if (py >= cy - 25 && py <= cy + 275) {
    const collarY = cy + 4 + Math.abs(px - cx) * 0.11;
    const bell = ((px - cx) / 13) ** 2 + ((py - (cy + 18)) / 15) ** 2;
    if (bell <= 1) {
      const shine = px < cx - 3 && py < cy + 17;
      return shine ? [255, 228, 145] : [218, 157, 48];
    }
    if (Math.abs(px - cx) <= 70 && Math.abs(py - collarY) <= 5) {
      return Math.abs(py - collarY) < 1.8 ? [246, 198, 91] : [45, 130, 91];
    }

    if (py >= cy + 225 && py <= cy + 272) {
      const paws = [
        [cx - 115, cy + 245, 34, 22],
        [cx - 44, cy + 252, 32, 21],
        [cx + 44, cy + 252, 32, 21],
        [cx + 115, cy + 245, 34, 22],
      ];
      for (const [pawX, pawY, rx, ry] of paws) {
        const norm = ((px - pawX) / rx) ** 2 + ((py - pawY) / ry) ** 2;
        if (norm <= 1) {
          const value = clamp(238 * (1 - 0.28 * norm));
          if (py > pawY + 2 && [-10, 10].some((toe) => Math.abs(px - (pawX + toe)) < 1.8)) {
            return [95, 95, 105];
          }
          for (const toe of [-11, 0, 11]) {
            if (((px - (pawX + toe)) / 7) ** 2 + ((py - (pawY + 5)) / 6) ** 2 <= 1) {
              return [232, 142, 148];
            }
          }
          return [value, value, clamp(value + 6)];
        }
      }
    }

    for (const side of [-1, 1]) {
      const armX = cx + side * 44;
      if (Math.abs(px - armX) <= 31) {
        const armProgress = (py - (cy + 25)) / 223;
        const cylinder = 1 - 0.25 * ((px - armX) / 31) ** 2;
        let value;
        if (armProgress > 0.68) {
          value = clamp((243 + Math.sin(px * 0.7 + py * 0.4) * 7) * cylinder);
        } else {
          const stripe = Math.floor(py / 18) % 2 === 0 ? 0.65 : 1;
          value = clamp((166 + Math.sin(px * 0.7 + py * 0.4) * 10) * cylinder * stripe);
        }
        return [value, value, clamp(value + 5)];
      }
    }

    const bodyProgress = (py - (cy - 25)) / 275;
    let halfWidth = 104 + bodyProgress * 58;
    if (py > cy + 215) halfWidth -= (py - (cy + 215)) * 0.9;
    if (Math.abs(px - cx) <= halfWidth) {
      const texture = Math.sin(px * 0.65 + py * 0.35) * 14;
      if (Math.abs(px - cx) <= 22) {
        const value = clamp(240 + texture * 0.4);
        return [value, value, clamp(value + 4)];
      }
      const stripe = Math.floor(py / 20) % 2 === 0 ? 0.62 : 1;
      const edge = Math.max(0.55, 1 - 0.25 * (Math.abs(px - cx) / Math.max(1, halfWidth)) ** 2);
      const value = clamp((145 + texture) * stripe * edge);
      return [value, value, clamp(value + 5)];
    }
  }
  return null;
}

function getPawPose(time, catY) {
  const elapsed = time - state.pawStartedAt;
  if (elapsed < 0 || time > state.pawUntil) return null;

  const reachTime = 0.26;
  const holdTime = 0.7;
  const retractTime = 0.34;
  let progress;
  if (elapsed < reachTime) {
    const amount = elapsed / reachTime;
    progress = amount * amount * (3 - 2 * amount);
  } else if (elapsed < reachTime + holdTime) {
    progress = 1;
  } else {
    const amount = Math.max(0, 1 - (elapsed - reachTime - holdTime) / retractTime);
    progress = amount * amount * (3 - 2 * amount);
  }
  if (state.pawContactAt >= state.pawStartedAt) {
    const contactAge = time - state.pawContactAt;
    if (contactAge >= 0 && contactAge < 0.24) {
      progress *= 1 - 0.24 * Math.sin((contactAge / 0.24) * Math.PI);
    }
  }

  const shoulderX = CAT_CX + state.pawSide * 43;
  const shoulderY = catY + 92;
  let dx = state.pawTargetX - shoulderX;
  let dy = state.pawTargetY - shoulderY;
  const length = Math.hypot(dx, dy) || 1;
  const reach = Math.min(330, Math.max(38, length));
  dx = (dx / length) * reach * progress;
  dy = (dy / length) * reach * progress;
  return {
    startX: shoulderX,
    startY: shoulderY,
    endX: shoulderX + dx,
    endY: shoulderY + dy,
  };
}

function pawColor(px, py, pose) {
  if (!pose) return null;
  const dx = pose.endX - pose.startX;
  const dy = pose.endY - pose.startY;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared < 4) return null;

  const projection = Math.max(
    0,
    Math.min(1, ((px - pose.startX) * dx + (py - pose.startY) * dy) / lengthSquared),
  );
  const nearestX = pose.startX + projection * dx;
  const nearestY = pose.startY + projection * dy;
  const armDistance = Math.hypot(px - nearestX, py - nearestY);
  const handDistance = Math.hypot(px - pose.endX, py - pose.endY);
  const length = Math.sqrt(lengthSquared);
  const tangentX = dx / length;
  const tangentY = dy / length;
  const normalX = -tangentY;
  const normalY = tangentX;
  for (const toeOffset of [-1, 0, 1]) {
    const toeX = pose.endX + tangentX * 5 + normalX * toeOffset * 7;
    const toeY = pose.endY + tangentY * 5 + normalY * toeOffset * 7;
    if (Math.hypot(px - toeX, py - toeY) <= 3.5) return [232, 142, 148];
  }
  if (handDistance <= 13) return [243, 235, 222];
  if (armDistance <= 12) return [182, 136, 99];
  return null;
}

function checkPawCollision(pose) {
  if (!pose || state.pawContactAt >= state.pawStartedAt
    || state.time - state.pawStartedAt < 0.1) return;

  const dx = pose.endX - pose.startX;
  const dy = pose.endY - pose.startY;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared < 4) return;
  const projection = Math.max(
    0,
    Math.min(1, ((state.mouseX - pose.startX) * dx + (state.mouseY - pose.startY) * dy) / lengthSquared),
  );
  const nearestX = pose.startX + projection * dx;
  const nearestY = pose.startY + projection * dy;
  if (Math.hypot(state.mouseX - nearestX, state.mouseY - nearestY) > 15) return;

  state.pawContactAt = state.time;
  state.meowUntil = state.time + 2.2;
  statusMessage.textContent = "Miu chạm vào tay bạn: meow~~";
  burst(state.mouseX, state.mouseY, true);
}

function updateEffects(delta, time) {
  const wind = Math.sin(time * 0.55) * 17;
  for (const flake of effects.snow) {
    flake.y += flake.speed * delta;
    flake.x += (wind + Math.sin(time * 1.7 + flake.drift) * 8) * delta;
    if (flake.y > HEIGHT) {
      flake.y = -8;
      flake.x = randomBetween(0, WIDTH);
    }
    if (flake.x < 0) flake.x = WIDTH;
    else if (flake.x > WIDTH) flake.x = 0;
  }

  const kept = [];
  for (const particle of effects.particles) {
    particle.life -= delta;
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.vy += 24 * delta;
    if (particle.life > 0) kept.push(particle);
  }
  effects.particles = kept;
}

function burst(x, y, hearts = false) {
  const palette = hearts
    ? ["#ff91ad", "#ffc4d4", "#fff2a6", "#fff8ef"]
    : ["#fff2a6", "#7dd3fc", "#fda4af", "#86efac", "#c4b5fd"];
  const symbols = hearts ? ["♥", "✦", "+", "*"] : ["+", "*", ".", "x"];
  const count = hearts ? 24 : 28;
  for (let index = 0; index < count; index += 1) {
    const angle = randomBetween(0, Math.PI * 2);
    const speed = randomBetween(35, 105);
    effects.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: randomBetween(0.7, 1.4),
      symbol: symbols[Math.floor(Math.random() * symbols.length)],
      color: palette[Math.floor(Math.random() * palette.length)],
    });
  }
}

function makeCellOverlay(items) {
  const overlay = new Map();
  for (const item of items) {
    const col = Math.floor(item.x / CELL_SIZE);
    const row = Math.floor(item.y / CELL_SIZE);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) continue;
    const key = row * COLS + col;
    if (!overlay.has(key)) overlay.set(key, item);
  }
  return overlay;
}

function drawMeowBubble() {
  const remaining = state.meowUntil - state.time;
  if (remaining <= 0) return;

  ctx.save();
  ctx.globalAlpha = Math.min(1, remaining / 0.18);
  ctx.font = "bold 17px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const textWidth = ctx.measureText("meow~~").width;
  const width = textWidth + 24;
  const height = 34;
  const left = Math.max(8, Math.min(WIDTH - width - 8, state.pawTargetX - width / 2));
  const top = Math.max(42, Math.min(HEIGHT - height - 12, state.pawTargetY - 55));
  const tailX = Math.max(left + 12, Math.min(left + width - 12, state.pawTargetX));

  ctx.fillStyle = "#fff8ef";
  ctx.strokeStyle = "#e99da6";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tailX - 7, top + height - 3);
  ctx.lineTo(state.pawTargetX, state.pawTargetY - 2);
  ctx.lineTo(tailX + 7, top + height - 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(left + 9, top);
  ctx.lineTo(left + width - 9, top);
  ctx.quadraticCurveTo(left + width, top, left + width, top + 9);
  ctx.lineTo(left + width, top + height - 9);
  ctx.quadraticCurveTo(left + width, top + height, left + width - 9, top + height);
  ctx.lineTo(left + 9, top + height);
  ctx.quadraticCurveTo(left, top + height, left, top + height - 9);
  ctx.lineTo(left, top + 9);
  ctx.quadraticCurveTo(left, top, left + 9, top);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#7b4d57";
  ctx.fillText("meow~~", left + width / 2, top + height / 2 + 1);
  ctx.restore();
}

function drawYawnEffect(time, catY) {
  const amount = yawnAmount(time);
  if (amount < 0.25) return;

  const phase = ((time % YAWN_PERIOD) - YAWN_START) / YAWN_DURATION;
  const rise = (phase * 16) % 22;
  ctx.save();
  ctx.globalAlpha = Math.min(0.9, amount);
  const bubbleX = CAT_CX + 68 + rise * 0.18;
  const bubbleY = catY - 228 - rise * 0.2;
  ctx.fillStyle = "#fff8ef";
  ctx.strokeStyle = "#e9b99b";
  ctx.lineWidth = 1.5;
  ctx.fillRect(bubbleX, bubbleY, 76, 28);
  ctx.strokeRect(bubbleX, bubbleY, 76, 28);
  ctx.fillStyle = "#765760";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 13px 'Segoe UI', sans-serif";
  ctx.fillText("ngáp~", bubbleX + 38, bubbleY + 14);
  ctx.fillStyle = "#fff0bd";
  ctx.font = "bold 19px 'Segoe UI', sans-serif";
  ctx.fillText("Z", CAT_CX + 132 + rise * 0.4, catY - 199 - rise);
  ctx.font = "bold 13px 'Segoe UI', sans-serif";
  ctx.fillText("z", CAT_CX + 153 + rise * 0.55, catY - 217 - rise);
  ctx.restore();
}

function drawSkyTwinkles(time) {
  ctx.save();
  ctx.lineWidth = 1;
  ctx.lineCap = "round";
  SKY_TWINKLES.forEach(([x, y, phase], index) => {
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.85 + phase);
    const size = 2 + pulse * 2;
    ctx.globalAlpha = 0.12 + pulse * 0.34;
    ctx.strokeStyle = index % 2 === 0 ? "#f1d99f" : "#c2e0eb";
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x + size, y);
    ctx.moveTo(x, y - size * 1.5);
    ctx.lineTo(x, y + size * 1.5);
    ctx.stroke();
  });
  ctx.restore();
}

function greetingParticleRandom(lineIndex, glyphIndex, particleIndex, salt) {
  const seed = Math.sin(
    (lineIndex + 1) * 12.9898
    + (glyphIndex + 1) * 78.233
    + (particleIndex + 1) * 37.719
    + salt * 19.193,
  ) * 43758.5453;
  return seed - Math.floor(seed);
}

function drawAnimatedGreetingLine(text, centerX, y, font, fontSize, color, elapsed, lineIndex) {
  const revealDelay = 0.22 + lineIndex * 0.2;
  const fadeStart = CHRISTMAS_TICKER_DURATION - CHRISTMAS_TICKER_FADE_DURATION;
  const fadeSpan = CHRISTMAS_TICKER_FADE_DURATION - 0.15;
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = lineIndex === 0 ? 13 : 8;

  const glyphs = Array.from(text);
  const widths = glyphs.map((glyph) => ctx.measureText(glyph).width);
  const totalWidth = widths.reduce((sum, width) => sum + width, 0);
  let x = centerX - totalWidth / 2;
  glyphs.forEach((glyph, index) => {
    const revealAt = revealDelay + index * 0.055;
    const reveal = Math.max(0, Math.min(1, (elapsed - revealAt) / 0.11));
    const fadeAt = fadeStart + index * 0.006 + lineIndex * 0.03;
    const dissolve = Math.max(0, Math.min(1, (elapsed - fadeAt) / fadeSpan));
    if (glyph !== " ") {
      const glyphAlpha = reveal * Math.max(0, 1 - dissolve * 1.4);
      if (glyphAlpha > 0) {
        ctx.globalAlpha = glyphAlpha;
        ctx.fillText(glyph, x, y);
      }

      const particleCount = 8;
      for (let particleIndex = 0; particleIndex < particleCount; particleIndex += 1) {
        const delay = greetingParticleRandom(lineIndex, index, particleIndex, 0) * 0.24;
        const particleAge = elapsed - fadeAt - delay;
        if (particleAge < 0 || dissolve <= 0) continue;

        const particleDuration = 1.15;
        const progress = Math.max(0, Math.min(1, particleAge / particleDuration));
        const angle = greetingParticleRandom(lineIndex, index, particleIndex, 1) * Math.PI * 2;
        const distance = 20 + greetingParticleRandom(lineIndex, index, particleIndex, 2) * 52;
        const originX = x + widths[index] * greetingParticleRandom(lineIndex, index, particleIndex, 3);
        const originY = y + (greetingParticleRandom(lineIndex, index, particleIndex, 4) - 0.5) * fontSize * 0.72;
        const particleX = originX + Math.cos(angle) * distance * progress;
        const particleY = originY + Math.sin(angle) * distance * progress - progress * progress * 18;
        const particleAlpha = reveal * Math.sqrt(1 - progress);
        if (particleAlpha <= 0) continue;

        const symbols = [".", "*", "+"];
        const symbolIndex = Math.floor(greetingParticleRandom(lineIndex, index, particleIndex, 5) * symbols.length);
        ctx.globalAlpha = particleAlpha;
        ctx.font = `bold ${8 + greetingParticleRandom(lineIndex, index, particleIndex, 6) * 5}px Consolas, monospace`;
        ctx.shadowBlur = 3;
        ctx.fillText(symbols[symbolIndex], particleX, particleY);
        ctx.font = font;
        ctx.shadowBlur = lineIndex === 0 ? 13 : 8;
      }
    }
    x += widths[index];
  });
}

function drawChristmasTicker(time) {
  const elapsed = time - state.tickerStartedAt;
  const centerX = WIDTH / 2;
  const centerY = HEIGHT / 2;
  const title = `CHÀO GIÁNG SINH, ${state.name.toLocaleUpperCase("vi")}!`;
  const wish = "CHÚC BẠN MỘT MÙA AN LÀNH";
  const greeting = "✦ MERRY CHRISTMAS ✦";

  ctx.save();
  ctx.textBaseline = "middle";
  drawAnimatedGreetingLine(title, centerX, centerY - 28, "700 28px 'Segoe UI', sans-serif", 28, "#fff0c7", elapsed, 0);
  drawAnimatedGreetingLine(wish, centerX, centerY + 12, "600 19px 'Segoe UI', sans-serif", 19, "#f7e7c7", elapsed, 1);
  drawAnimatedGreetingLine(greeting, centerX, centerY + 46, "600 15px 'Segoe UI', sans-serif", 15, "#f4c96e", elapsed, 2);
  ctx.restore();
}

function draw(time) {
  ctx.fillStyle = "#15191f";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.save();
  ctx.translate(
    CAMERA_CENTER_X * (1 - CAMERA_ZOOM),
    CAMERA_CENTER_Y * (1 - CAMERA_ZOOM),
  );
  ctx.scale(CAMERA_ZOOM, CAMERA_ZOOM);
  const catY = 344 + Math.sin(state.catMotionTime * 2.2) * 2;
  const bulbs = makeBulbs(time);
  let pawPose = state.started ? getPawPose(time, catY) : null;
  checkPawCollision(pawPose);
  if (pawPose && state.pawContactAt === state.time) {
    pawPose = getPawPose(time, catY);
  }
  const snowCells = makeCellOverlay(effects.snow);
  const particleCells = makeCellOverlay(effects.particles);
  ctx.textBaseline = "top";
  ctx.font = "bold 8px Consolas, monospace";

  for (let row = 0; row < ROWS; row += 1) {
    const py = row * CELL_SIZE + CELL_SIZE / 2;
    for (let col = 0; col < COLS; col += 1) {
      const index = row * COLS + col;
      const px = col * CELL_SIZE + CELL_SIZE / 2;
      const flake = snowCells.get(index);
      let char;
      let color;
      let useSnowFont = false;

      if (flake && !(px >= CAT_CX - 200 && px <= CAT_CX + 200 && py >= 170 && py <= 620)) {
        char = flake.symbol;
        color = flake.color;
        useSnowFont = true;
      } else {
        const baseColor = sceneCache[row][col];
        const evergreen = baseColor[1] > 140 && baseColor[0] < 120 && baseColor[2] < 180;
        let [red, green, blue] = baseColor;
        let cat = null;
        let bulbCore = false;
        if (state.started) {
          cat = catColor(
            px,
            py,
            CAT_CX,
            catY,
            time,
            state.catMotionTime,
            state.mouseX,
            state.mouseY,
          );
        }
        const paw = state.started ? pawColor(px, py, pawPose) : null;
        if (paw) {
          [red, green, blue] = paw;
        } else if (cat) {
          [red, green, blue] = cat;
        } else {
          for (const [lx, ly, lr, lg, lb] of bulbs) {
            const dx = px - lx;
            const dy = py - ly;
            const radius = 42;
            const distanceSquared = dx * dx + dy * dy;
            if (distanceSquared < radius * radius) {
              const core = Math.max(0, 1 - distanceSquared / 64);
              if (core > 0) {
                bulbCore = true;
                red += (lr - red) * core;
                green += (lg - green) * core;
                blue += (lb - blue) * core;
              }
              const glow = (1 - distanceSquared / (radius * radius)) * 0.14;
              red += lr * glow;
              green += lg * glow;
              blue += lb * glow;
            }
          }
        }
        [char, color] = brightState(red, green, blue, cat || paw ? 10 : 47);
        if (evergreen && !cat && !paw && !bulbCore) {
          const foliage = (row + col) % 4;
          char = ["+", "*", "#", "*"][foliage];
          color = foliage === 0 ? "#48c96e" : "#69e889";
        }
      }

      const particle = particleCells.get(index);
      if (particle) {
        char = particle.symbol;
        color = particle.color;
        useSnowFont = false;
      }
      if (!char) continue;

      ctx.font = useSnowFont
        ? "bold 10px 'Segoe UI Symbol', 'Segoe UI', sans-serif"
        : "bold 8px Consolas, monospace";
      ctx.fillStyle = color;
      ctx.fillText(char, col * CELL_SIZE, row * CELL_SIZE);
    }
  }

  drawSkyTwinkles(time);
  drawYawnEffect(time, catY);
  drawMeowBubble();
  ctx.restore();

  if (state.started) {
    const tickerElapsed = time - state.tickerStartedAt;
    if (tickerElapsed < CHRISTMAS_TICKER_DURATION + 0.55) drawChristmasTicker(time);
  }

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = "bold 10px Consolas, monospace";
  ctx.fillStyle = "#415a77";
  const musicLabel = state.musicError
    ? "MP3 chưa phát được"
    : state.musicPlaying
      ? "M: tắt nhạc"
      : "M: bật nhạc";
  ctx.fillText(`30 FPS  |  Click: Miu vươn chân & đổi đèn  |  ${musicLabel}`, 14, HEIGHT - 14);
  if (state.musicError) {
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffe5bd";
    ctx.fillText(state.musicError, WIDTH - 14, HEIGHT - 14);
    ctx.textAlign = "left";
  }
}

function pointOnEllipse(x, y, centerX, centerY, radiusX, radiusY) {
  return ((x - centerX) / radiusX) ** 2 + ((y - centerY) / radiusY) ** 2 <= 1;
}

function pointTouchesCat(point) {
  const catY = 344 + Math.sin(state.catMotionTime * 2.2) * 2;
  const headY = catY - 137 + Math.sin(state.catMotionTime * 1.9) * 1.8;
  return pointOnEllipse(point.x, point.y, CAT_CX, headY, 145, 124)
    || pointOnEllipse(point.x, point.y, CAT_CX, catY + 126, 166, 157)
    || pointOnEllipse(point.x, point.y, CAT_CX - 142, catY + 115, 64, 119);
}

function touchCat(point) {
  const catY = 344 + Math.sin(state.catMotionTime * 2.2) * 2;
  state.pawSide = point.x < CAT_CX ? -1 : point.x > CAT_CX ? 1 : -state.pawSide;
  const shoulderX = CAT_CX + state.pawSide * 43;
  const shoulderY = catY + 92;
  const towardX = point.x - shoulderX;
  const towardY = point.y - shoulderY;
  const towardLength = Math.hypot(towardX, towardY) || 1;
  state.pawTargetX = Math.max(12, Math.min(WIDTH - 12, point.x + towardX / towardLength * 28));
  state.pawTargetY = Math.max(40, Math.min(HEIGHT - 24, point.y + towardY / towardLength * 28));
  state.pawStartedAt = state.time;
  state.pawUntil = state.time + 1.3;
  state.meowUntil = state.time + 2.2;
  statusMessage.textContent = "Miu đưa chân chạm lại bạn: meow~~";
  burst(point.x, point.y, true);
  return true;
}

async function playMusic() {
  state.musicError = "";
  initializeMusicAnalysis();
  try {
    if (musicAudioContext && musicAudioContext.state === "suspended") {
      try {
        await musicAudioContext.resume();
      } catch (error) {
        const detail = error instanceof Error && error.message ? ` ${error.message}` : "";
        state.musicAnalysisError = `Không kích hoạt được phân tích nhịp nhạc.${detail}`;
        if (musicMediaSource) musicMediaSource.connect(musicAudioContext.destination);
      }
    }
    await backgroundMusic.play();
    state.musicPlaying = true;
    updateMusicControls();
  } catch (error) {
    state.musicPlaying = false;
    state.musicError = `Không phát được ${selectedMusicTrack().name}`;
    const detail = error instanceof Error && error.message ? ` ${error.message}` : "";
    statusMessage.textContent = `${state.musicError}.${detail}`;
    updateMusicControls(state.musicError);
  }
}

function stopMusic() {
  backgroundMusic.pause();
  state.musicPlaying = false;
  state.musicError = "";
  statusMessage.textContent = "Đã tạm dừng nhạc nền.";
  updateMusicControls();
}

function toggleMusic() {
  if (backgroundMusic.paused) {
    void playMusic();
  } else {
    stopMusic();
  }
}

function changeVolume(amount) {
  backgroundMusic.volume = Math.max(0, Math.min(1, backgroundMusic.volume + amount));
  updateMusicControls();
}

function playNextTrack() {
  musicTrack.selectedIndex = (musicTrack.selectedIndex + 1) % MUSIC_TRACKS.length;
  backgroundMusic.src = selectedMusicTrack().src;
  backgroundMusic.load();
  state.musicError = "";
  void playMusic();
}

function startGame(event) {
  event.preventDefault();
  let name = nameInput.value.trim();
  if (!name || name === "Tên của bạn") name = "Bạn của tôi";
  state.started = true;
  state.name = name;
  state.tickerStartedAt = state.time;
  welcomeLayer.hidden = true;
  statusMessage.textContent = `Chào Giáng Sinh, ${name}!`;
  burst(CAT_CX, 300);
  void playMusic();
  nameInput.blur();
}

function toScenePoint(event) {
  const bounds = canvas.getBoundingClientRect();
  const screenX = ((event.clientX - bounds.left) / bounds.width) * WIDTH;
  const screenY = ((event.clientY - bounds.top) / bounds.height) * HEIGHT;
  return {
    x: (screenX - CAMERA_CENTER_X * (1 - CAMERA_ZOOM)) / CAMERA_ZOOM,
    y: (screenY - CAMERA_CENTER_Y * (1 - CAMERA_ZOOM)) / CAMERA_ZOOM,
  };
}

canvas.addEventListener("pointermove", (event) => {
  const point = toScenePoint(event);
  state.mouseX = point.x;
  state.mouseY = point.y;
  const touchesCat = state.started && pointTouchesCat(point);
  if (touchesCat && !pointerOnCat) touchCat(point);
  pointerOnCat = touchesCat;
});

canvas.addEventListener("pointerleave", () => {
  pointerOnCat = false;
});

canvas.addEventListener("click", (event) => {
  if (!state.started) return;
  state.lightMode = (state.lightMode + 1) % 3;
  const point = toScenePoint(event);
  state.mouseX = point.x;
  state.mouseY = point.y;
  touchCat(point);
});

welcomeForm.addEventListener("submit", startGame);
document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() !== "m") return;
  if (event.target instanceof HTMLElement
    && (event.target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName))) {
    return;
  }
  event.preventDefault();
  toggleMusic();
});

document.getElementById("volume-down").addEventListener("click", () => changeVolume(-VOLUME_STEP));
document.getElementById("volume-up").addEventListener("click", () => changeVolume(VOLUME_STEP));
toggleMusicButton.addEventListener("click", toggleMusic);
musicTrack.addEventListener("change", () => {
  backgroundMusic.src = selectedMusicTrack().src;
  backgroundMusic.load();
  state.musicError = "";
  if (state.started) void playMusic();
  else updateMusicControls(`Đã chọn: ${selectedMusicTrack().name}`);
});
document.getElementById("hide-music").addEventListener("click", () => {
  musicPanel.hidden = true;
  musicBubble.hidden = false;
});
musicBubble.addEventListener("click", () => {
  musicPanel.hidden = false;
  musicBubble.hidden = true;
});
backgroundMusic.addEventListener("play", () => {
  state.musicPlaying = true;
  updateMusicControls();
});
backgroundMusic.addEventListener("pause", () => {
  state.musicPlaying = false;
  updateMusicControls();
});
backgroundMusic.addEventListener("ended", playNextTrack);
backgroundMusic.addEventListener("error", () => {
  state.musicPlaying = false;
  state.musicError = `Không tìm thấy hoặc không đọc được ${selectedMusicTrack().name}`;
  updateMusicControls(state.musicError);
  statusMessage.textContent = state.musicError;
});

let lastFrameTime = 0;
let lastDrawTime = 0;
function frame(timestamp) {
  if (!lastFrameTime) lastFrameTime = timestamp;
  const delta = Math.max(0.001, Math.min(0.05, (timestamp - lastFrameTime) / 1000));
  lastFrameTime = timestamp;
  state.time += delta;
  updateMusicMotion(delta);
  updateEffects(delta, state.time);
  if (!lastDrawTime || timestamp - lastDrawTime >= TARGET_FRAME_MS) {
    draw(state.time);
    lastDrawTime = timestamp;
  }
  window.requestAnimationFrame(frame);
}

window.requestAnimationFrame(frame);
