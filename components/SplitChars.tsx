"use client";

import { motion } from "framer-motion";

/**
 * SplitChars — rivela testo lettera per lettera con stagger morbido.
 *
 * Usato sui titoli editoriali per dare il "reveal cinematografico" tipo
 * Hermès, Bottega Veneta. Si attiva quando entra nel viewport (whileInView).
 *
 * Accessibilità: aria-label tiene il testo originale per gli screen reader,
 * mentre gli span interni sono aria-hidden.
 */
export function SplitChars({
  text,
  className = "",
  delay = 0,
  stagger = 0.018,
  duration = 0.7,
  yShift = 22,
  once = true,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  yShift?: number;
  once?: boolean;
}) {
  return (
    <motion.span
      aria-label={text}
      className={["inline-block", className].join(" ")}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, margin: "-12%" }}
      variants={{
        visible: {
          transition: { staggerChildren: stagger, delayChildren: delay },
        },
      }}
    >
      {Array.from(text).map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          variants={{
            hidden: { opacity: 0, y: yShift, rotateX: -45 },
            visible: {
              opacity: 1,
              y: 0,
              rotateX: 0,
              transition: { duration, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          className="inline-block will-change-transform"
          style={{
            // preserve i whitespace (spazi) come blocchi non collassati
            whiteSpace: ch === " " ? "pre" : undefined,
          }}
        >
          {ch}
        </motion.span>
      ))}
    </motion.span>
  );
}

/**
 * SplitWords — variante più rapida che fa lo split per parole invece che per
 * caratteri. Utile su titoli molto lunghi o claim per non perdere ritmo.
 */
export function SplitWords({
  text,
  className = "",
  delay = 0,
  stagger = 0.06,
  duration = 0.75,
  yShift = 22,
  once = true,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  yShift?: number;
  once?: boolean;
}) {
  return (
    <motion.span
      aria-label={text}
      className={["inline-block", className].join(" ")}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, margin: "-12%" }}
      variants={{
        visible: {
          transition: { staggerChildren: stagger, delayChildren: delay },
        },
      }}
    >
      {text.split(" ").map((word, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          variants={{
            hidden: { opacity: 0, y: yShift },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          className="inline-block whitespace-pre will-change-transform"
        >
          {word + " "}
        </motion.span>
      ))}
    </motion.span>
  );
}
