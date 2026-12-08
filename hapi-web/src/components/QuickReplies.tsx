import { PillButton } from './PillButton'

interface QuickRepliesProps {
  options: string[]
  onSelect: (option: string) => void
  disabled?: boolean
}

export function QuickReplies({ options, onSelect, disabled }: QuickRepliesProps) {
  if (options.length === 0) return null
  return (
    <div role="group" aria-label="Suggested replies" className="flex flex-wrap gap-2 pl-9">
      {options.map((option) => (
        <PillButton key={option} variant="secondary" disabled={disabled} onClick={() => onSelect(option)} className="text-sm">
          {option}
        </PillButton>
      ))}
    </div>
  )
}
