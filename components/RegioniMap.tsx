"use client";

/**
 * RegioniMap — mappa stilizzata del centro-sud Italia con le 5 regioni servite
 * evidenziate in oro. Le altre regioni in grigio molto scuro.
 *
 * Path geografici semplificati (non cartograficamente esatti — è un sigillo,
 * non una mappa OSM). Sostituibili con SVG più precisi in seguito.
 */

const SERVED = ["Lazio", "Campania", "Puglia", "Calabria", "Basilicata"];

type Region = {
  name: string;
  d: string;
  centroidX: number;
  centroidY: number;
};

// Path approssimativi delle regioni centro-sud — disegno schematico/decorativo
const REGIONS: Region[] = [
  {
    name: "Lazio",
    d: "M 110 110 L 150 95 L 180 105 L 195 130 L 185 155 L 165 165 L 140 160 L 115 145 Z",
    centroidX: 150,
    centroidY: 130,
  },
  {
    name: "Abruzzo",
    d: "M 180 105 L 215 95 L 240 105 L 250 125 L 240 140 L 215 135 L 195 130 Z",
    centroidX: 215,
    centroidY: 118,
  },
  {
    name: "Molise",
    d: "M 215 135 L 240 140 L 255 155 L 240 165 L 220 158 Z",
    centroidX: 232,
    centroidY: 150,
  },
  {
    name: "Campania",
    d: "M 165 165 L 195 158 L 220 158 L 240 175 L 245 200 L 220 215 L 195 215 L 175 200 L 165 180 Z",
    centroidX: 205,
    centroidY: 188,
  },
  {
    name: "Puglia",
    d: "M 240 165 L 275 158 L 300 170 L 320 200 L 315 230 L 295 255 L 270 280 L 255 290 L 245 285 L 250 260 L 260 235 L 250 215 L 240 195 Z",
    centroidX: 280,
    centroidY: 220,
  },
  {
    name: "Basilicata",
    d: "M 220 215 L 245 215 L 255 235 L 245 260 L 225 270 L 210 260 L 205 235 Z",
    centroidX: 230,
    centroidY: 240,
  },
  {
    name: "Calabria",
    d: "M 225 270 L 250 285 L 265 305 L 260 330 L 245 350 L 230 360 L 220 350 L 218 325 L 215 295 Z",
    centroidX: 235,
    centroidY: 320,
  },
  {
    name: "Sicilia",
    d: "M 155 380 L 195 375 L 230 380 L 235 395 L 210 410 L 175 410 L 150 395 Z",
    centroidX: 195,
    centroidY: 395,
  },
];

export function RegioniMap() {
  return (
    <div className="relative">
      <svg
        viewBox="80 80 280 340"
        className="w-full max-w-md mx-auto"
        aria-label="Mappa delle regioni servite da La Fenice"
      >
        <defs>
          <linearGradient id="regionGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e2c984" />
            <stop offset="100%" stopColor="#7d5d24" />
          </linearGradient>
        </defs>

        {REGIONS.map((r) => {
          const served = SERVED.includes(r.name);
          return (
            <g key={r.name}>
              <path
                d={r.d}
                fill={served ? "url(#regionGold)" : "#5a5142"}
                fillOpacity={served ? 0.55 : 0.18}
                stroke={served ? "#b48b3e" : "#5a5142"}
                strokeWidth={served ? 0.8 : 0.4}
                className="transition-all duration-600 ease-cinematic"
              />
              {served && (
                <text
                  x={r.centroidX}
                  y={r.centroidY}
                  textAnchor="middle"
                  fontSize="6"
                  fill="#3f2f11"
                  fontFamily="var(--font-bodoni), serif"
                  letterSpacing="0.1em"
                  style={{ textTransform: "uppercase" }}
                >
                  {r.name.toUpperCase()}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="mt-6 text-center">
        <p className="editorial-eyebrow text-gold-600 mb-2">
          Le nostre 5 regioni
        </p>
        <p className="text-sm text-ink-600 font-light">
          {SERVED.join(" · ")}
        </p>
      </div>
    </div>
  );
}
