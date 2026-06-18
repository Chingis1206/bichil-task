import { useRef, useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import Popover from './Popover';
import type { Card, CardLabel } from '../types/board';
import { DEFAULT_LABELS } from '../data/boardData';

const DEFAULT_LABEL_NAMES: Record<string, string> = {
  'lbl-1': 'Ногоон',
  'lbl-2': 'Шар',
  'lbl-3': 'Улбар шар',
  'lbl-4': 'Улаан',
  'lbl-5': 'Нил ягаан',
  'lbl-6': 'Цэнхэр',
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const normalizeHex = (value: string) => {
  const clean = value.replace(/[^0-9a-f]/gi, '').slice(0, 6);
  return `#${clean.padEnd(6, '0')}`;
};

const hexToRgb = (hex: string) => {
  const clean = normalizeHex(hex).slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
};

const rgbToHex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

const hsvToRgb = (h: number, s: number, v: number) => {
  const sat = s / 100;
  const val = v / 100;
  const c = val * sat;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = val - c;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return {
    r: (r + m) * 255,
    g: (g + m) * 255,
    b: (b + m) * 255,
  };
};

const hsvToHex = (h: number, s: number, v: number) => {
  const { r, g, b } = hsvToRgb(h, s, v);
  return rgbToHex(r, g, b);
};

const hexToHsv = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  let h = 0;

  if (delta !== 0) {
    if (max === red) h = 60 * (((green - blue) / delta) % 6);
    else if (max === green) h = 60 * ((blue - red) / delta + 2);
    else h = 60 * ((red - green) / delta + 4);
  }

  if (h < 0) h += 360;

  return {
    h: Math.round(h),
    s: max === 0 ? 0 : Math.round((delta / max) * 100),
    v: Math.round(max * 100),
  };
};

interface Props {
  card: Card;
  onUpdate: (card: Card, activityText?: string) => void;
  onClose: () => void;
  onBack?: () => void;
}

export default function LabelsPanel({ card, onUpdate, onClose, onBack }: Props) {
  const colorAreaRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState('');
  const [editingLabel, setEditingLabel] = useState<CardLabel | null>(null);
  const [editText, setEditText] = useState('');
  const [editColor, setEditColor] = useState('');
  const [allLabels, setAllLabels] = useState<CardLabel[]>(() => {
    const existing = [...DEFAULT_LABELS];
    card.labels?.forEach((cl) => {
      const existingIndex = existing.findIndex((e) => e.id === cl.id);
      if (existingIndex >= 0) {
        existing[existingIndex] = cl;
      } else {
        existing.push(cl);
      }
    });
    return existing;
  });

  const selected = card.labels || [];
  const editHsv = hexToHsv(editColor || editingLabel?.color || '#579dff');
  const hueColor = `hsl(${editHsv.h}, 100%, 50%)`;

  const getLabelText = (label: CardLabel) =>
    (label.text || '').trim() || DEFAULT_LABEL_NAMES[label.id] || 'Нэргүй label';

  const openEditor = (label: CardLabel) => {
    setEditingLabel(label);
    setEditText(label.text || '');
    setEditColor(label.color);
  };

  const toggle = (label: CardLabel) => {
    const has = selected.find((l) => l.id === label.id);
    const next = has ? selected.filter((l) => l.id !== label.id) : [...selected, label];
    const action = has ? 'хаслаа' : 'нэмлээ';
    onUpdate({ ...card, labels: next }, `"${getLabelText(label)}" шошгыг ${action}`);
  };

  const createLabel = () => {
    const id = `lbl-${Date.now()}`;
    const newLabel: CardLabel = { id, color: '#579dff', text: 'Шинэ label' };
    openEditor(newLabel);
  };

  const saveEdit = () => {
    if (!editingLabel) return;
    const updatedLabel = {
      ...editingLabel,
      text: editText.trim(),
      color: editColor || editingLabel.color,
    };

    const existing = allLabels.find((l) => l.id === editingLabel.id);
    if (existing) {
      setAllLabels(allLabels.map((l) => l.id === editingLabel.id ? updatedLabel : l));
      const updatedSel = selected.map((l) => l.id === editingLabel.id ? updatedLabel : l);
      onUpdate(
        { ...card, labels: updatedSel },
        `"${getLabelText(existing)}" шошгыг засаж "${getLabelText(updatedLabel)}" болгов`
      );
    } else {
      setAllLabels([...allLabels, updatedLabel]);
      onUpdate(
        { ...card, labels: [...selected, updatedLabel] },
        `"${getLabelText(updatedLabel)}" шошго үүсгээд картанд нэмлээ`
      );
    }
    setEditingLabel(null);
  };

  const clearSelected = () => {
    const names = selected.map(getLabelText).join(', ');
    onUpdate(
      { ...card, labels: [] },
      names ? `"${names}" шошгуудыг бүгдийг нь хаслаа` : 'бүх шошгыг хаслаа'
    );
  };

  const deleteLabel = () => {
    if (!editingLabel) return;
    setAllLabels(allLabels.filter((l) => l.id !== editingLabel.id));
    onUpdate(
      { ...card, labels: selected.filter((l) => l.id !== editingLabel.id) },
      `"${getLabelText(editingLabel)}" шошгыг устгалаа`
    );
    setEditingLabel(null);
  };

  const filtered = allLabels.filter((l) =>
    !search || getLabelText(l).toLowerCase().includes(search.toLowerCase())
  );

  const updateColorFromPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = colorAreaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const s = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
    const v = clamp(100 - ((event.clientY - rect.top) / rect.height) * 100, 0, 100);
    setEditColor(hsvToHex(editHsv.h, s, v));
  };

  const updateHue = (hue: number) => {
    setEditColor(hsvToHex(hue, editHsv.s, editHsv.v));
  };

  return (
    <Popover title="Labels" onClose={onClose} onBack={onBack}>
      <div className="labels-search-wrap">
        <input
          className="pop-input labels-search-input"
          placeholder="Label хайх..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button className="labels-search-clear" onClick={() => setSearch('')} title="Хайлтыг арилгах">
            <X size={14} />
          </button>
        )}
      </div>

      <div className="labels-panel-meta">
        <span className="pop-label labels-panel-title">Labels</span>
        {selected.length > 0 && (
          <button className="labels-clear-selected" onClick={clearSelected}>
            Сонгосныг арилгах ({selected.length})
          </button>
        )}
      </div>

      <div className="labels-list">
        {filtered.map((label) => {
          const checked = !!selected.find((l) => l.id === label.id);
          return (
            <div key={label.id} className={`label-row ${checked ? 'selected' : ''}`}>
              <button
                className={`label-check-btn ${checked ? 'checked' : ''}`}
                onClick={() => toggle(label)}
                title={checked ? 'Label хасах' : 'Label нэмэх'}
              >
                {checked && <Check size={14} />}
              </button>
              <button
                className="label-swatch"
                style={{ background: label.color }}
                onClick={() => toggle(label)}
              >
                <span>{getLabelText(label)}</span>
              </button>
              <button
                className="label-edit-btn"
                onClick={() => openEditor(label)}
                title="Label засах"
              >
                <Pencil size={14} />
              </button>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="labels-empty-state">
            Илэрц олдсонгүй. Шинээр label үүсгэж болно.
          </div>
        )}
      </div>
      <button className="pop-btn labels-create-btn" onClick={createLabel}>
        <Plus size={15} />
        Шинэ label үүсгэх
      </button>

      {editingLabel && (
        <div className="label-edit-overlay">
          <Popover
            title="Edit label"
            onClose={() => setEditingLabel(null)}
            onBack={() => setEditingLabel(null)}
          >
            <div className="label-edit-preview" style={{ background: editColor || editingLabel.color }}>
              {editText.trim() || getLabelText(editingLabel)}
            </div>

            <div className="pop-row">
              <span className="pop-label">Нэр</span>
              <input
                className="pop-input"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                placeholder="Label нэр"
                autoFocus
              />
            </div>

            <div className="pop-row">
              <span className="pop-label">Өнгө сонгох</span>
              <div className="label-color-picker">
                <div
                  ref={colorAreaRef}
                  className="label-sv-area"
                  style={{
                    background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hueColor})`,
                  }}
                  onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    updateColorFromPointer(event);
                  }}
                  onPointerMove={(event) => {
                    if (event.buttons === 1) updateColorFromPointer(event);
                  }}
                >
                  <span
                    className="label-sv-thumb"
                    style={{
                      left: `${editHsv.s}%`,
                      top: `${100 - editHsv.v}%`,
                    }}
                  />
                </div>
                <input
                  className="label-hue-slider"
                  type="range"
                  min="0"
                  max="360"
                  value={editHsv.h}
                  onChange={(event) => updateHue(Number(event.target.value))}
                />
                <div className="label-color-value-row">
                  <span className="label-color-current" style={{ background: editColor || editingLabel.color }} />
                  <input
                    className="pop-input label-hex-input"
                    value={(editColor || editingLabel.color).toUpperCase()}
                    onChange={(event) => setEditColor(normalizeHex(event.target.value))}
                  />
                </div>
              </div>
            </div>

            <button className="label-remove-color" onClick={() => setEditColor('#3a3f44')}>
              <X size={14} /> Өнгө арилгах
            </button>

            <div className="label-edit-actions">
              <button className="pop-btn label-save-btn" onClick={saveEdit}>Хадгалах</button>
              <button className="label-delete-btn" onClick={deleteLabel}>
                <Trash2 size={14} />
                Устгах
              </button>
            </div>
          </Popover>
        </div>
      )}
    </Popover>
  );
}
