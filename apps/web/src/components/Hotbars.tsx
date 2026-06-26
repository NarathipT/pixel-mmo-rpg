type HotbarsProps = {
  skillSlots: (string | null)[];
  itemSlots: (string | null)[];
};

function labelFor(value: string | null) {
  return value ? value.replace(/-/g, ' ') : 'Empty';
}

export function Hotbars({ skillSlots, itemSlots }: HotbarsProps) {
  return (
    <div className="hotbars" aria-label="Hotbars">
      <div className="skill-bar" aria-label="Skill bar">
        {skillSlots.map((slot, index) => (
          <button key={`skill-${index}`} type="button" className="hotbar-slot" aria-label={`skill slot ${index + 1}`}>
            <span className="slot-key">{index === 9 ? '0' : String(index + 1)}</span>
            <strong>{labelFor(slot)}</strong>
          </button>
        ))}
      </div>
      <div className="item-bar" aria-label="Item bar">
        {itemSlots.map((slot, index) => (
          <button key={`item-${index}`} type="button" className="hotbar-slot item-slot" aria-label={`item slot ${index + 1}`}>
            <span className="slot-key">Shift+{index + 1}</span>
            <strong>{labelFor(slot)}</strong>
          </button>
        ))}
      </div>
    </div>
  );
}