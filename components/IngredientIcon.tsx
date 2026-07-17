/**
 * IngredientIcon — libreria di illustrazioni SVG editoriali per ingredienti.
 * Stile: thin-stroke, tinte problematica/oro, coerenti col resto del sito.
 * Fallback su goccia generica se l'ingrediente non è mappato.
 */

interface Props {
  name: string;
  className?: string;
  color?: string;
  size?: number;
}

export function IngredientIcon({ name, className, color = "currentColor", size = 72 }: Props) {
  const key = matchIngredient(name);
  const Icon = ICONS[key] ?? ICONS.default;
  return (
    <div
      className={className}
      style={{ width: size, height: size, color }}
      aria-hidden="true"
    >
      <Icon />
    </div>
  );
}

function matchIngredient(name: string): keyof typeof ICONS {
  const n = name.toLowerCase();
  if (n.includes("aloe")) return "aloe";
  if (n.includes("menta") || n.includes("mint") || n.includes("piperita")) return "menta";
  if (n.includes("camomilla") || n.includes("chamom")) return "camomilla";
  if (n.includes("calendula")) return "calendula";
  if (n.includes("limone") || n.includes("citrus")) return "limone";
  if (n.includes("inulin")) return "inulina";
  if (n.includes("ceramid")) return "ceramidi";
  if (n.includes("cheratin") || n.includes("keratin")) return "cheratina";
  if (n.includes("panthenol") || n.includes("pantenol")) return "panthenolo";
  if (n.includes("acido ialuron") || n.includes("hyaluron")) return "acidoialuronico";
  if (n.includes("olio") || n.includes("oil")) return "olio";
  if (n.includes("vitamin")) return "vitamina";
  return "default";
}

const stroke = { stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };

const ICONS = {
  // ── Aloe Vera: foglia allungata con nervature e spine ──
  aloe: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      <path d="M40 12 C 44 22, 48 38, 47 55 C 46 63, 43 68, 40 70 C 37 68, 34 63, 33 55 C 32 38, 36 22, 40 12 Z" {...stroke} />
      <path d="M40 22 L 40 62" {...stroke} strokeWidth={0.7} opacity={0.55} />
      <path d="M35 30 L 32 28 M 45 30 L 48 28" {...stroke} strokeWidth={0.9} />
      <path d="M34 42 L 30 40 M 46 42 L 50 40" {...stroke} strokeWidth={0.9} />
      <path d="M34 54 L 30 53 M 46 54 L 50 53" {...stroke} strokeWidth={0.9} />
    </svg>
  ),

  // ── Menta Piperita: due foglie con nervature ──
  menta: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      <path d="M40 68 L 40 42" {...stroke} strokeWidth={0.9} />
      <path d="M40 42 C 32 40, 22 34, 20 22 C 30 22, 38 30, 40 42 Z" {...stroke} />
      <path d="M40 42 C 48 40, 58 34, 60 22 C 50 22, 42 30, 40 42 Z" {...stroke} />
      <path d="M24 26 L 38 40 M 56 26 L 42 40" {...stroke} strokeWidth={0.7} opacity={0.55} />
      <path d="M28 34 L 34 38 M 52 34 L 46 38" {...stroke} strokeWidth={0.6} opacity={0.4} />
    </svg>
  ),

  // ── Camomilla: fiore a otto petali con cuore ──
  camomilla: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
        <ellipse key={i} cx="40" cy="22" rx="4" ry="10" transform={`rotate(${a} 40 40)`} {...stroke} />
      ))}
      <circle cx="40" cy="40" r="4.5" {...stroke} />
      <circle cx="38.5" cy="39" r="1" fill="currentColor" opacity={0.35} />
    </svg>
  ),

  // ── Calendula: fiore raggiato più fitto (sole) ──
  calendula: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a, i) => (
        <path
          key={i}
          d="M40 20 L 42 30 L 38 30 Z"
          transform={`rotate(${a} 40 40)`}
          {...stroke}
        />
      ))}
      <circle cx="40" cy="40" r="6" {...stroke} />
      <circle cx="40" cy="40" r="2.5" fill="currentColor" opacity={0.45} />
    </svg>
  ),

  // ── Limone: forma a limone con foglia e picciolo ──
  limone: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      <ellipse cx="40" cy="46" rx="18" ry="22" {...stroke} />
      <path d="M40 24 L 40 18" {...stroke} strokeWidth={0.9} />
      <path d="M42 18 C 50 14, 58 18, 56 22 C 52 24, 44 22, 42 18 Z" {...stroke} />
      <path d="M46 22 L 52 20" {...stroke} strokeWidth={0.6} opacity={0.5} />
      <path d="M28 45 L 32 45 M 48 45 L 52 45" {...stroke} strokeWidth={0.6} opacity={0.5} />
    </svg>
  ),

  // ── Inulina: radice di cicoria con fiorellino ──
  inulina: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      <circle cx="40" cy="22" r="6" {...stroke} />
      {[0, 60, 120, 180, 240, 300].map((a, i) => (
        <ellipse key={i} cx="40" cy="15" rx="1.5" ry="5" transform={`rotate(${a} 40 22)`} {...stroke} />
      ))}
      <path d="M40 28 L 40 55" {...stroke} strokeWidth={0.9} />
      <path d="M40 40 C 34 44, 30 50, 32 60" {...stroke} strokeWidth={0.8} />
      <path d="M40 46 C 46 50, 50 56, 48 64" {...stroke} strokeWidth={0.8} />
      <path d="M40 55 C 38 62, 40 68, 42 70" {...stroke} strokeWidth={0.8} />
    </svg>
  ),

  // ── Ceramidi: esagono molecolare con connessioni ──
  ceramidi: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      <path d="M40 15 L 58 25 L 58 45 L 40 55 L 22 45 L 22 25 Z" {...stroke} />
      <circle cx="40" cy="15" r="2.5" {...stroke} />
      <circle cx="58" cy="25" r="2.5" {...stroke} />
      <circle cx="58" cy="45" r="2.5" {...stroke} />
      <circle cx="40" cy="55" r="2.5" {...stroke} />
      <circle cx="22" cy="45" r="2.5" {...stroke} />
      <circle cx="22" cy="25" r="2.5" {...stroke} />
      <path d="M40 55 L 40 68 M 32 62 L 40 68 L 48 62" {...stroke} strokeWidth={0.9} opacity={0.55} />
    </svg>
  ),

  // ── Cheratina: filo di capello elicoidale ──
  cheratina: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      <path d="M40 15 C 30 22, 50 30, 40 38 C 30 46, 50 54, 40 62 C 35 66, 42 68, 40 70" {...stroke} />
      <path d="M36 18 C 44 22, 44 22, 48 18" {...stroke} strokeWidth={0.7} opacity={0.5} />
      <path d="M32 35 C 40 39, 40 39, 48 35" {...stroke} strokeWidth={0.7} opacity={0.5} />
      <path d="M32 51 C 40 55, 40 55, 48 51" {...stroke} strokeWidth={0.7} opacity={0.5} />
    </svg>
  ),

  // ── Pantenolo: goccia con scintilla ──
  panthenolo: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      <path d="M40 15 C 35 25, 25 40, 25 52 C 25 62, 32 68, 40 68 C 48 68, 55 62, 55 52 C 55 40, 45 25, 40 15 Z" {...stroke} />
      <path d="M32 48 C 32 52, 35 55, 38 55" {...stroke} strokeWidth={0.9} opacity={0.6} />
      <path d="M58 22 L 60 26 L 64 24 M 62 20 L 60 26" {...stroke} strokeWidth={0.9} />
    </svg>
  ),

  // ── Acido Ialuronico: intreccio molecolare ──
  acidoialuronico: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      <path d="M25 30 C 30 25, 35 30, 40 30 C 45 30, 50 25, 55 30 C 60 35, 55 42, 55 45 C 55 50, 60 55, 55 60 C 50 65, 45 60, 40 60 C 35 60, 30 65, 25 60 C 20 55, 25 50, 25 45 C 25 42, 20 35, 25 30 Z" {...stroke} />
      <circle cx="32" cy="38" r="2" fill="currentColor" opacity={0.55} />
      <circle cx="48" cy="38" r="2" fill="currentColor" opacity={0.55} />
      <circle cx="32" cy="52" r="2" fill="currentColor" opacity={0.55} />
      <circle cx="48" cy="52" r="2" fill="currentColor" opacity={0.55} />
    </svg>
  ),

  // ── Olio: goccia con riflesso ──
  olio: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      <path d="M40 15 C 34 24, 24 40, 24 52 C 24 62, 31 68, 40 68 C 49 68, 56 62, 56 52 C 56 40, 46 24, 40 15 Z" {...stroke} />
      <path d="M32 44 C 32 40, 35 36, 39 36" {...stroke} strokeWidth={0.9} opacity={0.65} />
    </svg>
  ),

  // ── Vitamina: cerchio con "V" al centro ──
  vitamina: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      <circle cx="40" cy="40" r="24" {...stroke} />
      <path d="M32 30 L 40 52 L 48 30" {...stroke} strokeWidth={1.6} />
      <circle cx="40" cy="40" r="30" {...stroke} strokeWidth={0.7} opacity={0.3} strokeDasharray="2 3" />
    </svg>
  ),

  // ── Default: goccia semplice ──
  default: () => (
    <svg viewBox="0 0 80 80" width="100%" height="100%">
      <path d="M40 15 C 34 24, 24 40, 24 52 C 24 62, 31 68, 40 68 C 49 68, 56 62, 56 52 C 56 40, 46 24, 40 15 Z" {...stroke} />
    </svg>
  ),
};
