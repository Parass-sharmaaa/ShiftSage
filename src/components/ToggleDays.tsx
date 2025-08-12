import React from "react"
import { DAYS, DayValue } from "@/constants/days"

type Props = {
  value: number[]
  onChange: (days: number[]) => void
}

const ToggleDays: React.FC<Props> = ({ value, onChange }) => {
  const toggle = (day: DayValue) => {
    const updated = value.includes(day)
      ? value.filter(d => d !== day)
      : [...value, day].sort()
    onChange(updated)
  }

  return (
    <div className="flex items-center gap-1">
      {DAYS.map(({ shortLabel, fullLabel, value: dayValue }) => (
        <button
          key={dayValue}
          type="button"
          onClick={() => toggle(dayValue)}
          className={`
            w-8 h-8 rounded-md text-xs font-medium transition-colors
            ${value.includes(dayValue)
              ? "bg-gray-400 text-gray-900 hover:bg-gray-500"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-300"
            }
          `}
          title={fullLabel}
          aria-label={`${fullLabel} ${value.includes(dayValue) ? 'selected' : 'unselected'}`}
        >
          {shortLabel}
        </button>
      ))}
    </div>
  )
}

export default ToggleDays 