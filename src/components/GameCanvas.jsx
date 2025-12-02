import React, { useEffect, useRef } from "react";

export default function GameCanvas({ onUpdateScore }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const flapSfx = new Audio("https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg");
    const hitSfx = new Audio("https://actions.google.com/sounds/v1/impacts/crash.ogg");
    const pointSfx = new Audio("https://actions.google.com/sounds/v1/cartoon/pop.ogg");
    const scoreSfx = new Audio("https://actions.google.com/sounds/v1/cartoon/slide_whistle_to_drum_hit.ogg");
    const passSfx = new Audio("https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg");
    const groundSfx = new Audio("https://actions.google.com/sounds/v1/impacts/splat.ogg");
    const restartSfx = new Audio("https://actions.google.com/sounds/v1/cartoon/air_whip.ogg");
    const idleSfx = new Audio("https://actions.google.com/sounds/v1/cartoon/bubble_pop.ogg");
    const pauseSfx = new Audio("https://actions.google.com/sounds/v1/cartoon/wood_tap.ogg");
    const unpauseSfx = new Audio("https://actions.google.com/sounds/v1/cartoon/boing.ogg");
    const music = new Audio(
      "https://cdn.pixabay.com/download/audio/2022/03/15/audio_4bfed960c8.mp3?filename=fun-game-loop-113397.mp3"
    );
    music.loop = true;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let W = canvas.width;
    let H = canvas.height;

    let frames = 0;
    let pipes = [];
    let score = 0;
    let best = Number(localStorage.getItem("flappy_best")) || 0;
    let running = false;
    let gameOver = false;

    function tryPlay(a) {
      try {
        a.currentTime = 0;
        a.play();
      } catch {}
    }

    function tryPause(a) {
      try {
        a.pause();
      } catch {}
    }

    const bird = {
      x: 90,
      y: H / 2,
      radius: 14,
      vel: 0,
      gravity: 0.5,
      jumpStrength: -9,
      rotation: 0,

      update() {
        this.vel += this.gravity;
        this.y += this.vel;
        this.rotation = Math.max(-0.6, Math.min(0.9, this.vel / 15));

        if (this.y + this.radius > H - 80) {
          this.y = H - 80 - this.radius;
          this.vel = 0;
          tryPlay(groundSfx);
          if (!gameOver) endGame();
        }

        if (this.y - this.radius < 0) {
          this.y = this.radius;
          this.vel = 0;
        }
      },

      flap() {
        this.vel = this.jumpStrength;
        running = true;

        tryPlay(flapSfx);
        tryPlay(music);

        onUpdateScore(score, best, false, true); // ← tell UI game started
      }
    };

    function spawnPipe() {
      const gap = 150;
      const minTop = 60;
      const maxTop = Math.max(minTop, H - 80 - gap - 60);
      const top = Math.floor(Math.random() * (maxTop - minTop + 1)) + minTop;

      pipes.push({ x: W + 10, top, gap, passed: false });
    }

    function updatePipes() {
      for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= 2.8;

        if (!p.passed && p.x + 30 < bird.x - bird.radius) {
          score++;
          p.passed = true;

          tryPlay(passSfx);
          tryPlay(scoreSfx);
          tryPlay(pointSfx);

          if (score > best) {
            best = score;
            localStorage.setItem("flappy_best", String(best));
          }

          onUpdateScore(score, best, false, true);
        }

        if (p.x < -80) pipes.splice(i, 1);

        const topRect = { x: p.x, y: 0, w: 60, h: p.top };
        const bottomRect = {
          x: p.x,
          y: p.top + p.gap,
          w: 60,
          h: H - 80 - (p.top + p.gap)
        };

        if (
          circleRectCollide(bird.x, bird.y, bird.radius, topRect) ||
          circleRectCollide(bird.x, bird.y, bird.radius, bottomRect)
        ) {
          if (!gameOver) endGame();
        }
      }
    }

    function circleRectCollide(cx, cy, r, rect) {
      const rx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
      const ry = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
      return (cx - rx) ** 2 + (cy - ry) ** 2 <= r * r;
    }

    function endGame() {
      gameOver = true;
      running = false;

      tryPlay(hitSfx);
      tryPause(music);

      onUpdateScore(score, best, true, false);
    }

    function drawBackground() {
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 180 + (frames % 600)) % (W + 200)) - 100;
        ctx.beginPath();
        ctx.ellipse(cx, 80 + 30 * Math.sin(i + frames / 100), 40, 20, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawGround() {
      ctx.fillStyle = "#DEB887";
      ctx.fillRect(0, H - 80, W, 80);

      ctx.fillStyle = "#6FAF4B";
      for (let x = 0; x < W; x += 16) {
        ctx.fillRect(x, H - 86 - (x % 32 === 0 ? 6 : 2), 12, 6);
      }
    }

    function drawPipes() {
      for (const p of pipes) {
        ctx.fillStyle = "#2E8B57";
        ctx.fillRect(p.x, 0, 60, p.top);
        ctx.fillRect(p.x, p.top + p.gap, 60, H - 80 - (p.top + p.gap));

        ctx.fillStyle = "#1E6B40";
        ctx.fillRect(p.x - 2, p.top - 10, 64, 10);
        ctx.fillRect(p.x - 2, p.top + p.gap, 64, 10);
      }
    }

    function drawBird() {
      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.rotate(bird.rotation);

      ctx.beginPath();
      ctx.arc(0, 0, bird.radius, 0, Math.PI * 2);
      ctx.fillStyle = "#FFDD44";
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(-4, 0, 8, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#F7A400";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(6, -4, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#222";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(bird.radius - 2, 0);
      ctx.lineTo(bird.radius + 10, 4);
      ctx.lineTo(bird.radius + 10, -4);
      ctx.closePath();
      ctx.fillStyle = "#FF7A00";
      ctx.fill();

      ctx.restore();
    }

    function drawHUD() {}

    function loop() {
      frames++;
      ctx.clearRect(0, 0, W, H);

      drawBackground();
      if (running && frames % 120 === 0) spawnPipe();
      if (running) {
        bird.update();
        updatePipes();
      }

      drawPipes();
      drawBird();
      drawGround();
      drawHUD();

      requestAnimationFrame(loop);
    }

    onUpdateScore(0, best, false, false);
    tryPlay(idleSfx);

    function flap() {
      if (!gameOver) bird.flap();
    }

    function onKey(e) {
      if (e.code === "Space") {
        e.preventDefault();
        flap();
      }
      if (e.key === "r" || e.key === "R") reset();
    }

    window.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerdown", () => flap());

    function reset() {
      frames = 0;
      pipes = [];
      score = 0;
      gameOver = false;
      running = false;

      bird.y = H / 2;
      bird.vel = 0;
      bird.rotation = 0;

      tryPlay(restartSfx);

      onUpdateScore(0, best, false, false);
    }

    function resize() {
      const maxW = Math.min(window.innerWidth - 20, 720);
      const maxH = Math.min(window.innerHeight - 20, 960);
      const scale = Math.min(maxW / 480, maxH / 640);

      canvas.style.width = Math.round(480 * scale) + "px";
      canvas.style.height = Math.round(640 * scale) + "px";
    }

    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", resize);

    resize();
    reset();
    loop();

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", resize);
    };
  }, []);

  return <canvas ref={canvasRef} id="game" width="480" height="640" />;
}
