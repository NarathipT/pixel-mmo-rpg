export function GameHost() {
  return (
    <div className="game-host" aria-label="Game canvas">
      <div className="zone-label village">Village Hub</div>
      <div className="zone-label wildwood">Wildwood Outskirts</div>
      <div className="pixel-player" aria-hidden="true" />
    </div>
  );
}