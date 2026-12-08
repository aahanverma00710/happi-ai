export type MobileTab = 'chat' | 'day'

const TABS: { id: MobileTab; label: string }[] = [
  { id: 'chat', label: 'Chat' },
  { id: 'day', label: 'My Day' },
]

export function BottomTabs({ active, onChange }: { active: MobileTab; onChange: (tab: MobileTab) => void }) {
  return (
    <nav className="border-t border-line bg-white px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <div role="tablist" aria-label="Sections" className="grid grid-cols-2 gap-2">
        {TABS.map((tab) => {
          const selected = tab.id === active
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(tab.id)}
              className={`min-h-11 rounded-full text-sm font-bold transition ${selected ? 'bg-blush text-coral-ink' : 'text-body hover:bg-subtle'}`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
