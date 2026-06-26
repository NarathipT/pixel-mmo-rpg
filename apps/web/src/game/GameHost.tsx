import { useEffect, useRef } from 'react';
import { createGame } from './createGame';
import type { WorldSceneCallbacks } from './scenes/WorldScene';

type GameHostProps = WorldSceneCallbacks;

export function GameHost(props: GameHostProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hostRef.current) return;
    const game = createGame(hostRef.current, props);
    return () => {
      game.destroy(true);
    };
  }, [props]);

  return <div className="game-host" ref={hostRef} aria-label="Game canvas" />;
}