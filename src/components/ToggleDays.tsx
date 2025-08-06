import React from "react"

const DAYS = [
  { label: "S", fullLabel: "Sun", value: 0 },
  { label: "M", fullLabel: "Mon", value: 1 },
  { label: "T", fullLabel: "Tue", value: 2 },
  { label: "W", fullLabel: "Wed", value: 3 },
  { label: "T", fullLabel: "Thu", value: 4 },
  { label: "F", fullLabel: "Fri", value: 5 },
  { label: "S", fullLabel: "Sat", value: 6 },
]

type Props = {
  value: number[]
  onChange: (days: number[]) => void
}

const ToggleDays: React.FC<Props> = ({ value, onChange }) => {
  const toggle = (day: number) => {
    const updated = value.includes(day)
      ? value.filter(d => d !== day)
      : [...value, day].sort()
    onChange(updated)
  }

  return (
    <div className="flex items-center gap-1">
      {DAYS.map(({ label, fullLabel, value: dayValue }) => (
        <button
          key={dayValue}
          type="button"
          onClick={() => toggle(dayValue)}
          className={`
            w-8 h-8 rounded-md text-xs font-medium transition-colors
            ${value.includes(dayValue)
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : "bg-white text-muted-foreground hover:bg-gray-100 border border-gray-200"
            }
          `}
          title={fullLabel}
          aria-label={`${fullLabel} ${value.includes(dayValue) ? 'selected' : 'unselected'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export default ToggleDays 