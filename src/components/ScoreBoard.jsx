import React from "react";

export default function ScoreBoard({ score, best, gameOver, running, canvasHeight }) {
  return (
    <div className="score-ui">
      <div className="current-score">{score}</div>

      {!running && !gameOver && (
        <div className="start-text">Click / Tap / Space to start</div>
      )}

      {gameOver && (
        <div className="gameover-box" style={{ top: canvasHeight / 2 - 70 }}>
          <h2>Game Over</h2>
          <p>Score: {score}</p>
          <p>Best: {best}</p>
          <p className="restart-hint">Press R to restart</p>
        </div>
      )}
    </div>
  );
}
