"use client"

import { motion } from "framer-motion"

export const FloatingBrick = ({ className, color = "var(--primary)", delay = 0 }: { className?: string, color?: string, delay?: number }) => (
  <motion.svg
    width="40"
    height="30"
    viewBox="0 0 40 30"
    className={className}
    initial={{ y: 0, rotate: 0 }}
    animate={{ 
        y: [0, -20, 0],
        rotate: [0, 5, -5, 0]
    }}
    transition={{ 
        duration: 4, 
        repeat: Infinity, 
        delay,
        ease: "easeInOut"
    }}
  >
    <rect x="2" y="8" width="36" height="20" rx="4" fill={color} />
    <circle cx="10" cy="5" r="4" fill={color} />
    <circle cx="20" cy="5" r="4" fill={color} />
    <circle cx="30" cy="5" r="4" fill={color} />
  </motion.svg>
)

export const Blob = ({ className, color = "var(--accent)", delay = 0, size = 100 }: { className?: string, color?: string, delay?: number, size?: number }) => (
  <motion.div
    className={className}
    style={{ 
        width: size, 
        height: size, 
        backgroundColor: color, 
        borderRadius: "40% 60% 70% 30% / 40% 50% 60% 50%",
        filter: "blur(20px)",
        opacity: 0.2
    }}
    animate={{ 
        borderRadius: [
            "40% 60% 70% 30% / 40% 50% 60% 50%",
            "60% 40% 30% 70% / 50% 60% 40% 60%",
            "40% 60% 70% 30% / 40% 50% 60% 50%"
        ],
        scale: [1, 1.1, 1]
    }}
    transition={{ 
        duration: 8, 
        repeat: Infinity, 
        delay,
        ease: "easeInOut"
    }}
  />
)

export const PlayfulStar = ({ className, delay = 0 }: { className?: string, delay?: number }) => (
  <motion.svg
    width="30"
    height="30"
    viewBox="0 0 24 24"
    fill="var(--accent)"
    className={className}
    initial={{ scale: 0.8, opacity: 0 }}
    animate={{ 
        scale: [0.8, 1.2, 0.8],
        opacity: [0.3, 0.8, 0.3],
        rotate: [0, 90, 180, 270, 360]
    }}
    transition={{ 
        duration: 5, 
        repeat: Infinity, 
        delay,
        ease: "linear"
    }}
  >
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01L12 2z" />
  </motion.svg>
)
