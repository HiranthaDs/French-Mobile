import React from 'react';

const flakes = Array.from({ length: 32 }, (_, i) => ({
  left: `${(i * 37.73) % 100}%`,
  size: `${3 + (i * 7) % 5}px`,
  delay: `${-((i * 3.9) % 18)}s`,
  duration: `${10 + (i * 11) % 13}s`,
  drift: `${-35 + (i * 19) % 70}px`,
  opacity: .38 + ((i * 13) % 5) / 10
}));

export default function Snowfall() {
  return <div className="seasonal-snow" aria-hidden="true">{flakes.map((flake, i) => <i key={i} style={{ '--left': flake.left, '--size': flake.size, '--delay': flake.delay, '--duration': flake.duration, '--drift': flake.drift, '--opacity': flake.opacity }}/>)}</div>;
}
