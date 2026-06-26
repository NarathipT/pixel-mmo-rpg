import { STARTER_PRESETS, STARTING_STAT_TOTAL, STAT_KEYS, type Stats } from '@pixel-mmo/shared';
import { useMemo, useState } from 'react';
import type { CreateCharacterInput } from '../api/client';

type Props = {
  onCreate: (input: CreateCharacterInput) => void | Promise<void>;
  onBack: () => void;
};

const STAT_LABELS: Record<keyof Stats, string> = {
  str: 'STR',
  vit: 'VIT',
  agi: 'AGI',
  dex: 'DEX',
  int: 'INT',
  wis: 'WIS'
};

function statTotal(stats: Stats) {
  return STAT_KEYS.reduce((sum, key) => sum + stats[key], 0);
}

function shiftPoint(stats: Stats, key: keyof Stats, delta: 1 | -1): Stats {
  if (delta === -1) {
    return { ...stats, [key]: Math.max(3, stats[key] - 1) };
  }

  const donor = STAT_KEYS.find((candidate) => candidate !== key && stats[candidate] > 3);
  if (!donor) return stats;
  return { ...stats, [key]: stats[key] + 1, [donor]: stats[donor] - 1 };
}

export function CharacterCreateScreen({ onCreate, onBack }: Props) {
  const [name, setName] = useState('');
  const [appearance, setAppearance] = useState('sprout-01');
  const [selectedPresetId, setSelectedPresetId] = useState(STARTER_PRESETS[0].id);
  const [stats, setStats] = useState<Stats>(STARTER_PRESETS[0].stats);
  const total = useMemo(() => statTotal(stats), [stats]);
  const isValid = name.trim().length >= 2 && total === STARTING_STAT_TOTAL;

  function choosePreset(presetId: string) {
    const preset = STARTER_PRESETS.find((item) => item.id === presetId) ?? STARTER_PRESETS[0];
    setSelectedPresetId(preset.id);
    setStats(preset.stats);
  }

  function submit() {
    if (!isValid) return;
    void onCreate({ name: name.trim(), appearance, stats });
  }

  return (
    <section className="creation-shell" aria-label="Create character">
      <div className="creation-header">
        <button type="button" className="ghost-button" onClick={onBack}>
          Back
        </button>
        <div>
          <p className="ui-kicker">New character</p>
          <h1>Shape your first path</h1>
        </div>
      </div>

      <label className="field-line">
        Character name
        <input aria-label="Character name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Mira" />
      </label>

      <label className="field-line">
        Appearance
        <select value={appearance} onChange={(event) => setAppearance(event.target.value)}>
          <option value="sprout-01">Sprout Cloak</option>
          <option value="ember-01">Ember Wrap</option>
          <option value="ranger-01">Ranger Hood</option>
        </select>
      </label>

      <div className="preset-grid" aria-label="Starter presets">
        {STARTER_PRESETS.map((preset) => (
          <button key={preset.id} type="button" className={selectedPresetId === preset.id ? 'preset-card active' : 'preset-card'} onClick={() => choosePreset(preset.id)}>
            <strong>{preset.name}</strong>
            <span>{preset.description}</span>
          </button>
        ))}
      </div>

      <div className="stat-board">
        <div className="stat-board-header">
          <h2>Stats</h2>
          <span>{total}/{STARTING_STAT_TOTAL}</span>
        </div>
        {STAT_KEYS.map((key) => (
          <div className="stat-row" key={key}>
            <span>{STAT_LABELS[key]}</span>
            <div className="stepper">
              <button type="button" aria-label={`decrease ${key}`} onClick={() => setStats((current) => shiftPoint(current, key, -1))}>
                -
              </button>
              <strong>{stats[key]}</strong>
              <button type="button" aria-label={`increase ${key}`} onClick={() => setStats((current) => shiftPoint(current, key, 1))}>
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      <button className="primary-button" type="button" onClick={submit} disabled={!isValid}>
        Create character
      </button>
    </section>
  );
}