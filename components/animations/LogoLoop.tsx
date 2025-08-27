"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { useRef, useState, useEffect } from "react";

/**
 * LogoLoop displays partner logos in a continuous horizontal marquee.
 * Logos scroll from right to left in a loop, similar to the ReactBits
 * logo-loop demo but arranged in a single row.  To achieve an infinite
 * scroll effect without gaps, the logos array is concatenated with
 * itself.  Each logo image is displayed in grayscale with a subtle
 * hover fade.
 */
export default function LogoLoop({
  logos,
  duration = 30,
  gap = 80,
}: {
  logos: { src: string; alt: string }[];
  /** Duration for one full loop, in seconds */
  duration?: number;
  /** Horizontal space (in pixels) between logos */
  gap?: number;
}) {
  /**
   * To create a smooth horizontal marquee we measure the width of a
   * single row of logos (rowWidth). We then render two identical rows
   * side by side inside a container twice as wide as the first row. By
   * animating the container's x position from 0 to -rowWidth, the
   * second row seamlessly follows the first and the animation repeats
   * infinitely. This avoids gaps and ensures that logos scroll at a
   * consistent speed regardless of screen size or the number of items.
   */
  const rowRef = useRef<HTMLDivElement>(null);
  const [rowWidth, setRowWidth] = useState(0);

  useEffect(() => {
    if (!rowRef.current) return;
    const measure = () => {
      const rect = rowRef.current!.getBoundingClientRect();
      setRowWidth(rect.width);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
    };
  }, [logos]);

  const shouldAnimate = logos.length > 0 && rowWidth > 0;

  return (
    <div className="relative overflow-hidden w-full">
      {shouldAnimate && (
        <motion.div
          className="flex items-center"
          style={{ width: rowWidth * 2 }}
          animate={{ x: [0, -rowWidth] }}
          transition={{ repeat: Infinity, duration, ease: "linear" }}
        >
          {/* First row: actual logos used for measuring width */}
          <div ref={rowRef} className="flex items-center">
            {logos.map((logo, idx) => (
              <div
                key={logo.src + idx}
                className="flex-none flex items-center"
                style={{ marginRight: gap }}
              >
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  width={80}
                  height={80}
                  className="h-12 w-auto object-contain grayscale opacity-80 hover:opacity-100 transition-opacity"
                />
              </div>
            ))}
          </div>
          {/* Second row: duplicate of the first for seamless looping */}
          <div className="flex items-center">
            {logos.map((logo, idx) => (
              <div
                key={logo.src + "-dup-" + idx}
                className="flex-none flex items-center"
                style={{ marginRight: gap }}
              >
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  width={80}
                  height={80}
                  className="h-12 w-auto object-contain grayscale opacity-80 hover:opacity-100 transition-opacity"
                />
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}