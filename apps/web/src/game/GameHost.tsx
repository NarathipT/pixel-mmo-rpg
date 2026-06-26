import { useEffect, useMemo, useRef } from 'react';
import { createGame } from './createGame';
import type { WorldSceneCallbacks } from './scenes/WorldScene';

type GameHostProps = WorldSceneCallbacks;

export function GameHost({ onTargetChange, onZoneChange, onGather, onMonsterDefeat, onCraftRequest }: GameHostProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const callbacks = useMemo(
    () => ({ onTargetChange, onZoneChange, onGather, onMonsterDefeat, onCraftRequest }),
    [onTargetChange, onZoneChange, onGather, onMonsterDefeat, onCraftRequest]
  );

  useEffect(() => {
    if (!hostRef.current) return;
    const game = createGame(hostRef.current, callbacks);
    return () => {
      game.destroy(true);
    };
  }, [callbacks]);

  return <div className="game-host" ref={hostRef} aria-label="Game canvas" />;
}