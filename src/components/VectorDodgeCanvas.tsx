import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowCounterClockwise, Pause, Play } from '@phosphor-icons/react';

interface Hazard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
}

const WORLD_W = 640;
const WORLD_H = 400;
const PLAYER_RADIUS = 11;
const PLAYER_SPEED = 300;
const STORAGE_KEY = 'phamson_vector_dodge_best';

function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(score));
  } catch {
    // Ignore storage quota or private mode restrictions.
  }
}

export function VectorDodgeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore());
  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const stateRef = useRef({
    px: WORLD_W / 2,
    py: WORLD_H / 2,
    hazards: [] as Hazard[],
    elapsed: 0,
    spawnTimer: 0,
    keys: new Set<string>(),
    pointerTarget: null as { x: number; y: number } | null,
    paused: false,
    gameOver: false,
    best: readBestScore(),
    lastShownScore: 0,
  });

  const resetGame = useCallback(() => {
    const state = stateRef.current;
    state.px = WORLD_W / 2;
    state.py = WORLD_H / 2;
    state.hazards = [];
    state.elapsed = 0;
    state.spawnTimer = 0.25;
    state.pointerTarget = null;
    state.paused = false;
    state.gameOver = false;
    state.lastShownScore = 0;
    setScore(0);
    setPaused(false);
    setGameOver(false);
  }, []);

  const togglePause = useCallback(() => {
    const state = stateRef.current;
    if (state.gameOver) {
      resetGame();
      return;
    }
    state.paused = !state.paused;
    setPaused(state.paused);
  }, [resetGame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }
    const ctx: CanvasRenderingContext2D = context;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = WORLD_W * dpr;
    canvas.height = WORLD_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    function spawnHazard(elapsedSeconds: number) {
      const side = Math.floor(Math.random() * 4);
      const size = 12 + Math.random() * 14;
      const baseSpeed = 120 + Math.min(elapsedSeconds * 6, 220) + Math.random() * 60;
      let x: number;
      let y: number;
      if (side === 0) {
        x = Math.random() * WORLD_W;
        y = -size;
      } else if (side === 1) {
        x = WORLD_W + size;
        y = Math.random() * WORLD_H;
      } else if (side === 2) {
        x = Math.random() * WORLD_W;
        y = WORLD_H + size;
      } else {
        x = -size;
        y = Math.random() * WORLD_H;
      }

      const targetX = stateRef.current.px + (Math.random() - 0.5) * 140;
      const targetY = stateRef.current.py + (Math.random() - 0.5) * 140;
      const dx = targetX - x;
      const dy = targetY - y;
      const dist = Math.hypot(dx, dy) || 1;
      const color = Math.random() > 0.25 ? '#ff4d84' : '#f5c43d';

      stateRef.current.hazards.push({
        x,
        y,
        vx: (dx / dist) * baseSpeed,
        vy: (dy / dist) * baseSpeed,
        size,
        color,
      });
    }

    function handleKeyDown(event: KeyboardEvent) {
      const code = event.code;
      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD'
      ) {
        event.preventDefault();
        stateRef.current.keys.add(code);
        stateRef.current.pointerTarget = null;
      } else if (code === 'Space') {
        event.preventDefault();
        togglePause();
      } else if (code === 'KeyR') {
        event.preventDefault();
        resetGame();
      }
    }

    function handleKeyUp(event: KeyboardEvent) {
      stateRef.current.keys.delete(event.code);
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let animId = 0;
    let lastTime = performance.now();

    function frame(now: number) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const state = stateRef.current;

      if (!state.paused && !state.gameOver) {
        state.elapsed += dt;
        const currentScore = Math.floor(state.elapsed * 10);
        if (currentScore !== state.lastShownScore) {
          state.lastShownScore = currentScore;
          setScore(currentScore);
          if (currentScore > state.best) {
            state.best = currentScore;
            setBestScore(currentScore);
            saveBestScore(currentScore);
          }
        }

        let moveX = 0;
        let moveY = 0;
        if (state.keys.has('ArrowLeft') || state.keys.has('KeyA')) moveX -= 1;
        if (state.keys.has('ArrowRight') || state.keys.has('KeyD')) moveX += 1;
        if (state.keys.has('ArrowUp') || state.keys.has('KeyW')) moveY -= 1;
        if (state.keys.has('ArrowDown') || state.keys.has('KeyS')) moveY += 1;

        if (moveX !== 0 || moveY !== 0) {
          const norm = Math.hypot(moveX, moveY);
          state.px += (moveX / norm) * PLAYER_SPEED * dt;
          state.py += (moveY / norm) * PLAYER_SPEED * dt;
        } else if (state.pointerTarget) {
          const dx = state.pointerTarget.x - state.px;
          const dy = state.pointerTarget.y - state.py;
          const dist = Math.hypot(dx, dy);
          if (dist > 3) {
            const step = Math.min(dist, PLAYER_SPEED * 1.15 * dt);
            state.px += (dx / dist) * step;
            state.py += (dy / dist) * step;
          }
        }

        state.px = Math.max(PLAYER_RADIUS + 4, Math.min(WORLD_W - PLAYER_RADIUS - 4, state.px));
        state.py = Math.max(PLAYER_RADIUS + 4, Math.min(WORLD_H - PLAYER_RADIUS - 4, state.py));

        state.spawnTimer -= dt;
        if (state.spawnTimer <= 0) {
          spawnHazard(state.elapsed);
          const interval = Math.max(0.22, 0.72 - state.elapsed * 0.012);
          state.spawnTimer = interval;
        }

        for (let i = state.hazards.length - 1; i >= 0; i -= 1) {
          const h = state.hazards[i];
          h.x += h.vx * dt;
          h.y += h.vy * dt;

          if (h.x < -60 || h.x > WORLD_W + 60 || h.y < -60 || h.y > WORLD_H + 60) {
            state.hazards.splice(i, 1);
            continue;
          }

          const closestX = Math.max(h.x - h.size / 2, Math.min(state.px, h.x + h.size / 2));
          const closestY = Math.max(h.y - h.size / 2, Math.min(state.py, h.y + h.size / 2));
          const distSq = (state.px - closestX) ** 2 + (state.py - closestY) ** 2;
          if (distSq < (PLAYER_RADIUS - 2) ** 2) {
            state.gameOver = true;
            setGameOver(true);
            break;
          }
        }
      }

      // Render world
      ctx.fillStyle = '#060a14';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      ctx.strokeStyle = 'rgba(5, 217, 232, 0.1)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < WORLD_W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, WORLD_H);
        ctx.stroke();
      }
      for (let gy = 40; gy < WORLD_H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(WORLD_W, gy);
        ctx.stroke();
      }

      for (const h of state.hazards) {
        ctx.fillStyle = h.color;
        ctx.fillRect(h.x - h.size / 2, h.y - h.size / 2, h.size, h.size);
      }

      ctx.fillStyle = '#05d9e8';
      ctx.beginPath();
      ctx.arc(state.px, state.py, PLAYER_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#eaf4fb';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (state.paused || state.gameOver) {
        ctx.fillStyle = 'rgba(6, 10, 20, 0.72)';
        ctx.fillRect(0, 0, WORLD_W, WORLD_H);
        ctx.fillStyle = '#eaf4fb';
        ctx.font = '700 24px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          state.gameOver ? 'KẾT THÚC LƯỢT CHƠI' : 'ĐANG TẠM DỪNG',
          WORLD_W / 2,
          WORLD_H / 2 - 10,
        );
        ctx.fillStyle = '#9bb0c6';
        ctx.font = '500 13px "JetBrains Mono", monospace';
        ctx.fillText(
          state.gameOver ? 'Bấm phím R hoặc nút Chơi lại để bắt đầu' : 'Bấm Space để tiếp tục',
          WORLD_W / 2,
          WORLD_H / 2 + 20,
        );
      }

      animId = window.requestAnimationFrame(frame);
    }

    animId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [resetGame, togglePause]);

  function updatePointer(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * WORLD_W;
    const y = ((clientY - rect.top) / rect.height) * WORLD_H;
    stateRef.current.pointerTarget = { x, y };
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono-tech flex items-center gap-4 text-xs text-[var(--ink-2)] sm:text-sm">
          <span>
            ĐIỂM: <strong className="text-[var(--accent)]">{score}</strong>
          </span>
          <span>
            CAO NHẤT: <strong className="text-[var(--ink)]">{bestScore}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!gameOver && (
            <button
              type="button"
              onClick={togglePause}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--line)] bg-[var(--card)] px-3 py-1.5 text-xs font-medium text-[var(--ink)]"
            >
              {paused ? (
                <>
                  <Play size={14} weight="fill" aria-hidden="true" />
                  <span>Tiếp tục</span>
                </>
              ) : (
                <>
                  <Pause size={14} weight="fill" aria-hidden="true" />
                  <span>Tạm dừng</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={resetGame}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: gameOver ? 'var(--accent)' : '#ffffff',
              borderColor: gameOver ? 'var(--accent)' : 'var(--line)',
              color: gameOver ? '#ffffff' : 'var(--ink-2)',
            }}
          >
            <ArrowCounterClockwise size={14} weight="bold" aria-hidden="true" />
            <span>Chơi lại</span>
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onPointerDown={(event) => updatePointer(event.clientX, event.clientY)}
        onPointerMove={(event) => {
          if (event.buttons > 0) {
            updatePointer(event.clientX, event.clientY);
          }
        }}
        className="aspect-[16/10] w-full touch-none rounded-[8px] border border-[var(--line)]"
        aria-label="Khung chơi game Vector Dodge"
      />
    </div>
  );
}
