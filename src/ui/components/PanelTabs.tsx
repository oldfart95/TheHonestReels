type PanelKey = 'paytable' | 'anatomy' | 'myth';

interface PanelTabsProps {
  activePanel: PanelKey;
  onSelect: (panel: PanelKey) => void;
}

const tabs: Array<{ key: PanelKey; label: string }> = [
  { key: 'paytable', label: 'Paytable + Odds' },
  { key: 'anatomy', label: 'Machine Anatomy' },
  { key: 'myth', label: 'Myth / Reality' },
];

export const PanelTabs = ({ activePanel, onSelect }: PanelTabsProps) => (
  <div className="flex flex-wrap gap-2">
    {tabs.map((tab) => (
      <button
        key={tab.key}
        type="button"
        onClick={() => onSelect(tab.key)}
        className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
          activePanel === tab.key
            ? 'border-gold bg-gold/15 text-gold'
            : 'border-white/10 bg-white/5 text-emerald-50 hover:border-gold/40'
        }`}
      >
        {tab.label}
      </button>
    ))}
  </div>
);
