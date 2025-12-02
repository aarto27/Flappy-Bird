import React from "react";

export default function TitleScreen({ visible }) {
  if (!visible) return null;

  return (
    <div className="title-screen">
      <h1 className="title-main">FLAPPY BIRD</h1>
      <p className="title-sub">Tap to Start</p>
    </div>
  );
}
