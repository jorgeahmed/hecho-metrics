'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'

// ─── FrameLayer ──────────────────────────────────────────────────────────────
// Componente separado para poder usar hooks por frame (regla de hooks en React)

interface FrameLayerProps {
  progress:  MotionValue<number>
  index:     number
  count:     number
  children:  React.ReactNode
  className?: string
}

function FrameLayer({ progress, index, count, children, className }: FrameLayerProps) {
  const start = index / count
  const end   = (index + 1) / count
  const pad   = 0.06

  const opacity = useTransform(progress,
    [Math.max(0, start - pad), start + pad, end - pad, Math.min(1, end + pad)],
    [0, 1, 1, 0],
  )
  const y     = useTransform(progress, [start, start + pad * 1.5], [48, 0])
  const scale = useTransform(progress, [start, start + pad * 1.5], [0.97, 1])

  return (
    <motion.div
      style={{ opacity, y, scale, willChange: 'opacity, transform' }}
      className={`absolute inset-0 flex items-center justify-center ${className ?? ''}`}
    >
      {children}
    </motion.div>
  )
}

// ─── ScrollStory ─────────────────────────────────────────────────────────────
// Parent ultra-alto → hijo sticky = "GIF controlado por scroll"

interface ScrollStoryProps {
  frames:     React.ReactNode[]
  heightPerFrame?: number       // vh por frame (default: 120)
  bgClassName?: string
  className?: string
}

export default function ScrollStory({
  frames,
  heightPerFrame = 120,
  bgClassName,
  className,
}: ScrollStoryProps) {
  const ref = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target:  ref,
    offset:  ['start start', 'end end'],
  })

  const totalVh = frames.length * heightPerFrame

  return (
    <div
      ref={ref}
      style={{ height: `${totalVh}vh` }}
      className={`relative ${className ?? ''}`}
    >
      <div className={`sticky top-0 h-screen overflow-hidden ${bgClassName ?? ''}`}>
        {frames.map((frame, i) => (
          <FrameLayer
            key={i}
            progress={scrollYProgress}
            index={i}
            count={frames.length}
          >
            {frame}
          </FrameLayer>
        ))}
      </div>
    </div>
  )
}
