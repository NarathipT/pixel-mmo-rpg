import { useEffect, useRef } from 'react';
import { createGame } from './createGame';
import type { WorldSceneCallbacks } from './scenes/WorldScene';

type GameHostProps = WorldSceneCallbacks;

export function GameHost(props: GameHostProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const callbacksRef = useRef<GameHostProps>({});
  callbacksRef.current = props;

  useEffect(() => {
    if (!hostRef.current) return;
    const game = createGame(hostRef.current, {
      onTargetChange: (targetName) => callbacksRef.current.onTargetChange?.(targetName),
      onZoneChange: (zoneId) => callbacksRef.current.onZoneChange?.(zoneId),
      onGather: (nodeId, actionId) => callbacksRef.current.onGather?.(nodeId, actionId),
      onMonsterDefeat: (monsterId, usedSkillId) => callbacksRef.current.onMonsterDefeat?.(monsterId, usedSkillId),
      onCraftRequest: () => callbacksRef.current.onCraftRequest?.(),
      onPositionSave: (zoneId, x, y) => callbacksRef.current.onPositionSave?.(zoneId, x, y)
    });
    return () => {
      game.destroy(true);
    };
  }, []);

  return <div className="game-host" ref={hostRef} aria-label="Game canvas" />;
}