import React, { useState } from "react";
import GameCanvas from "./components/GameCanvas";
import ScoreBoard from "./components/ScoreBoard";
import Instructions from "./components/Instructions";
import TitleScreen from "./components/TitleScreen";

export default function App() {
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [running, setRunning] = useState(false);

  function onUpdateScore(score, best, isGameOver, isRunning) {
    setScore(score);
    setBest(best);
    setGameOver(isGameOver);
    setRunning(isRunning);
  }

  return (
    <div className="wrap">
      <TitleScreen visible={!running && !gameOver} />

      <GameCanvas
        onUpdateScore={(s, b, over) => {
          onUpdateScore(s, b, over, !over && s > 0);
        }}
      />

      <ScoreBoard
        score={score}
        best={best}
        gameOver={gameOver}
        running={running}
        canvasHeight={640}
      />

      <Instructions />
    </div>
  );
}
