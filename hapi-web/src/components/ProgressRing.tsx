import { colors } from '../theme/tokens'
import { ringGeometry } from '../utils/ring'

export interface ProgressRingProps {
  /** 0..1 (clamped) */
  value: number
  color: string
  label: string
  size?: number
  strokeWidth?: number
  /** "beside": label to the right (desktop); "under": label below (mobile strip). */
  labelPosition?: 'beside' | 'under'
}

export function ProgressRing({ value, color, label, size = 48, strokeWidth = 5, labelPosition = 'beside' }: ProgressRingProps) {
  const { radius, circumference, offset, clamped } = ringGeometry(size, strokeWidth, value)
  const percent = Math.round(clamped * 100)
  const center = size / 2

  return (
    <div className={`flex items-center ${labelPosition === 'under' ? 'flex-col gap-1' : 'flex-row gap-2'}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${label} ${percent}%`} className="shrink-0">
        <circle cx={center} cy={center} r={radius} fill="none" stroke={colors.ringTrack} strokeWidth={strokeWidth} />
        <circle
          data-testid="ring-progress"
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap={clamped > 0 ? 'round' : 'butt'}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: 'stroke-dashoffset 600ms ease' }}
        />
        <text
          x="50%"
          y="50%"
          dominantBaseline="central"
          textAnchor="middle"
          fill={colors.ink}
          style={{ fontSize: size * 0.24, fontWeight: 700 }}
        >
          {percent}%
        </text>
      </svg>
      <span className="text-xs font-semibold text-muted lowercase">{label}</span>
    </div>
  )
}
