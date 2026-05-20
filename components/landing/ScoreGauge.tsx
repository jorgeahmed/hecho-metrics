'use client'

interface ScoreGaugeProps {
  score: number
  label: string
  size?: number
}

function getColor(score: number) {
  if (score >= 90) return '#22c55e'
  if (score >= 50) return '#f59e0b'
  return '#ef4444'
}

function getLabel(score: number) {
  if (score >= 90) return 'Bueno'
  if (score >= 50) return 'Mejorable'
  return 'Crítico'
}

export default function ScoreGauge({ score, label, size = 120 }: ScoreGaugeProps) {
  const color = getColor(score)
  const radius = 44
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (score / 100) * circumference
  const center = size / 2

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Track */}
        <svg width={size} height={size} className="rotate-[-90deg]">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="8"
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
          />
        </svg>
        {/* Score number */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black" style={{ color }}>{score}</span>
          <span className="text-[9px] font-medium uppercase tracking-wider" style={{ color }}>
            {getLabel(score)}
          </span>
        </div>
      </div>
      <span className="text-sm text-white/60 font-medium text-center">{label}</span>
    </div>
  )
}
