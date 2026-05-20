'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'

// ─── Helpers ─────────────────────────────────────────────────

// Ideal scroll position for slide i out of total slides
function slideCenter(i: number, total: number): number {
  return total <= 1 ? 0.5 : i / (total - 1)
}

// Returns [lo, center, hi] clamped so lo >= 0 and hi <= 1 (always valid WAAPI offsets)
function clampedRange(center: number, half: number): [number, number, number] {
  const c = Math.min(Math.max(center, half), 1 - half)
  return [c - half, c, c + half]
}

// ─── Dot indicator (un componente = hooks válidos) ─────────────
function Dot({ progress, i, total }: { progress: MotionValue<number>; i: number; total: number }) {
  const rW = clampedRange(slideCenter(i, total), 0.15)
  const rO = clampedRange(slideCenter(i, total), 0.20)
  const w  = useTransform(progress, rW, [6, 28, 6])
  const o  = useTransform(progress, rO, [0.25, 1, 0.25])
  return <motion.div style={{ width: w, opacity: o }} className="h-1.5 bg-white rounded-full flex-shrink-0" />
}

// ─── Label por slide (un componente = hooks válidos) ─────────
function FrameLabelItem({ progress, i, total, label }: {
  progress: MotionValue<number>
  i: number
  total: number
  label: string
}) {
  const r       = clampedRange(slideCenter(i, total), 0.15)
  const opacity = useTransform(progress, r, [0, 1, 0])
  const y       = useTransform(progress, r, [12, 0, -12])
  return (
    <motion.p style={{ opacity, y }}
      className="absolute inset-0 text-white/40 text-xs font-bold uppercase tracking-widest text-center">
      {label}
    </motion.p>
  )
}

function FrameLabel({ progress, labels }: { progress: MotionValue<number>; labels: string[] }) {
  return (
    <div className="relative h-6 overflow-hidden">
      {labels.map((label, i) => (
        <FrameLabelItem key={label} progress={progress} i={i} total={labels.length} label={label} />
      ))}
    </div>
  )
}

// ─── HorizontalScroll ────────────────────────────────────────
interface HorizontalScrollProps {
  slides:          React.ReactNode[]
  slideLabels?:    string[]
  bgClassName?:    string
  heightPerSlide?: number   // vh por slide (default: 100)
}

export default function HorizontalScroll({
  slides,
  slideLabels,
  bgClassName,
  heightPerSlide = 100,
}: HorizontalScrollProps) {
  const ref = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target:  ref,
    offset:  ['start start', 'end end'],
  })

  const x = useTransform(
    scrollYProgress,
    [0, 1],
    ['0vw', `${-(slides.length - 1) * 100}vw`],
  )

  return (
    <div ref={ref} style={{ height: `${slides.length * heightPerSlide}vh` }} className="relative">
      <div className={`sticky top-0 h-screen overflow-hidden ${bgClassName ?? ''}`}>

        {/* Track horizontal */}
        <motion.div
          className="flex h-full"
          style={{ x, width: `${slides.length * 100}vw`, willChange: 'transform' }}
        >
          {slides.map((slide, i) => (
            <div key={i} className="w-screen h-full flex-shrink-0">
              {slide}
            </div>
          ))}
        </motion.div>

        {/* Dots + label */}
        <div className="absolute bottom-10 left-0 right-0 flex flex-col items-center gap-2 z-10 pointer-events-none">
          {slideLabels && (
            <FrameLabel progress={scrollYProgress} labels={slideLabels} />
          )}
          <div className="flex items-center gap-2">
            {slides.map((_, i) => (
              <Dot key={i} progress={scrollYProgress} i={i} total={slides.length} />
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
