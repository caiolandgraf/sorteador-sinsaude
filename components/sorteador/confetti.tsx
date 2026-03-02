"use client"

import { useEffect, useRef, useCallback } from "react"

interface ConfettiProps {
  active: boolean
  duration?: number
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  color: string
  size: number
  rotation: number
  rotationSpeed: number
  shape: "rect" | "circle" | "strip"
  opacity: number
  gravity: number
}

const COLORS = [
  "#1e3a8a", // blue-900
  "#2563eb", // blue-600
  "#3b82f6", // blue-500
  "#93c5fd", // blue-300
  "#dc2626", // red-600
  "#ef4444", // red-500
  "#ffffff", // white
  "#dbeafe", // blue-100
  "#1d4ed8", // blue-700
  "#f87171", // red-400
]

function createParticle(canvasWidth: number): Particle {
  const shapes: Array<"rect" | "circle" | "strip"> = ["rect", "circle", "strip"]
  return {
    x: Math.random() * canvasWidth,
    y: -20 - Math.random() * 200,
    vx: (Math.random() - 0.5) * 8,
    vy: Math.random() * 4 + 2,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: Math.random() * 8 + 4,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 12,
    shape: shapes[Math.floor(Math.random() * shapes.length)],
    opacity: 1,
    gravity: 0.08 + Math.random() * 0.04,
  }
}

export function Confetti({ active, duration = 5000 }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const particlesRef = useRef<Particle[]>([])
  const animationRef = useRef<number | null>(null)
  const isSpawningRef = useRef(false)
  const spawnIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopSpawning = useCallback(() => {
    isSpawningRef.current = false
    if (spawnIntervalRef.current) {
      clearInterval(spawnIntervalRef.current)
      spawnIntervalRef.current = null
    }
  }, [])

  const animate = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    particlesRef.current = particlesRef.current.filter((p) => {
      p.vy += p.gravity
      p.x += p.vx
      p.y += p.vy
      p.rotation += p.rotationSpeed
      p.vx *= 0.99

      // Fade out when near bottom
      if (p.y > canvas.height * 0.75) {
        p.opacity -= 0.02
      }

      if (p.opacity <= 0 || p.y > canvas.height + 50) return false

      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate((p.rotation * Math.PI) / 180)
      ctx.globalAlpha = p.opacity

      if (p.shape === "rect") {
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6)
      } else if (p.shape === "circle") {
        ctx.beginPath()
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.fill()
      } else {
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -1, p.size, 3)
      }

      ctx.restore()
      return true
    })

    if (particlesRef.current.length > 0 || isSpawningRef.current) {
      animationRef.current = requestAnimationFrame(animate)
    } else {
      animationRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!active) return

    const canvas = canvasRef.current
    if (!canvas) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const handleResize = () => {
      if (canvas) {
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight
      }
    }
    window.addEventListener("resize", handleResize)

    // Start spawning
    isSpawningRef.current = true
    particlesRef.current = []

    // Initial burst
    for (let i = 0; i < 100; i++) {
      particlesRef.current.push(createParticle(canvas.width))
    }

    // Continue spawning
    spawnIntervalRef.current = setInterval(() => {
      if (!isSpawningRef.current) return
      for (let i = 0; i < 8; i++) {
        particlesRef.current.push(createParticle(canvas.width))
      }
    }, 100)

    // Start animation
    if (!animationRef.current) {
      animationRef.current = requestAnimationFrame(animate)
    }

    // Stop spawning after duration
    const stopTimeout = setTimeout(stopSpawning, duration)

    return () => {
      window.removeEventListener("resize", handleResize)
      clearTimeout(stopTimeout)
      stopSpawning()
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
        animationRef.current = null
      }
    }
  }, [active, duration, animate, stopSpawning])

  if (!active && particlesRef.current.length === 0) return null

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50"
      style={{ width: "100vw", height: "100vh" }}
    />
  )
}
