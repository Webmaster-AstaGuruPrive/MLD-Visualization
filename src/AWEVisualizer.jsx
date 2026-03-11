import { useState, useEffect, useRef } from "react";

const COLORS = {
  bg: "#0a0e17",
  surface: "#111827",
  surfaceAlt: "#1a2234",
  border: "#1e293b",
  borderHover: "#334155",
  gold: "#d4a843",
  goldDim: "#a67c2e",
  goldGlow: "rgba(212, 168, 67, 0.15)",
  green: "#22c55e",
  greenDim: "#16a34a",
  red: "#ef4444",
  redDim: "#dc2626",
  blue: "#3b82f6",
  blueDim: "#2563eb",
  cyan: "#06b6d4",
  text: "#e2e8f0",
  textMuted: "#94a3b8",
  textDim: "#64748b",
  white: "#ffffff",
};

const lerp = (a, b, t) => a + (b - a) * t;

// Animated counter
function AnimatedNumber({ value, decimals = 1, prefix = "", suffix = "", style }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    let start = display;
    let startTime = null;
    const duration = 600;
    const animate = (ts) => {
      if (!startTime) startTime = ts;
      const p = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(lerp(start, value, eased));
      if (p < 1) ref.current = requestAnimationFrame(animate);
    };
    ref.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(ref.current);
  }, [value]);
  return (
    <span style={style}>
      {prefix}{display.toFixed(decimals)}{suffix}
    </span>
  );
}

// Capital flow sankey-style diagram
function CapitalFlowDiagram({ bondCost, optionBudget, multiplier, capPct, threshold }) {
  const totalNotional = optionBudget * multiplier;
  return (
    <div style={{ padding: "24px 0" }}>
      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: COLORS.textDim, marginBottom: 16, fontFamily: "'JetBrains Mono', monospace" }}>
        Capital Allocation Flow
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "stretch", minHeight: 200 }}>
        {/* Input */}
        <div style={{ flex: "0 0 100px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", border: `1px solid ${COLORS.gold}`, borderRadius: 8, padding: 16, background: COLORS.goldGlow }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: COLORS.gold, fontFamily: "'JetBrains Mono', monospace" }}>₹100</div>
          <div style={{ fontSize: 10, color: COLORS.textMuted, marginTop: 4, textAlign: "center" }}>Invested</div>
        </div>

        {/* Arrow */}
        <div style={{ flex: "0 0 30px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="30" height="60" viewBox="0 0 30 60">
            <path d="M0 15 L15 15 L15 0 L30 30 L15 60 L15 45 L0 45 Z" fill="none" stroke={COLORS.textDim} strokeWidth={1} opacity={0.5} />
            <path d="M5 20 L15 20 L15 10 L25 30 L15 50 L15 40 L5 40 Z" fill={COLORS.textDim} opacity={0.2} />
          </svg>
        </div>

        {/* Split */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Zero coupon bond */}
          <div style={{
            flex: bondCost,
            background: `linear-gradient(135deg, ${COLORS.surfaceAlt}, ${COLORS.surface})`,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 8,
            padding: 16,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            position: "relative",
            overflow: "hidden",
            minHeight: 70,
          }}>
            <div style={{
              position: "absolute", top: 0, left: 0, bottom: 0,
              width: "100%", background: `linear-gradient(90deg, rgba(34,197,94,0.08), transparent)`,
            }} />
            <div style={{ zIndex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.green }}>Zero-Coupon Bond</div>
              <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 4 }}>Accretes to ₹100 at maturity</div>
              <div style={{ fontSize: 10, color: COLORS.textDim, marginTop: 2 }}>Principal Protection Engine</div>
            </div>
            <div style={{ zIndex: 1, textAlign: "right" }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.green, fontFamily: "'JetBrains Mono', monospace" }}>
                <AnimatedNumber value={bondCost} prefix="₹" suffix="" decimals={0} />
              </div>
              <div style={{ fontSize: 10, color: COLORS.textDim }}>→ ₹100 at maturity</div>
            </div>
          </div>

          {/* Option budget */}
          <div style={{
            flex: optionBudget,
            background: `linear-gradient(135deg, ${COLORS.surfaceAlt}, ${COLORS.surface})`,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 8,
            padding: 16,
            position: "relative",
            overflow: "hidden",
            minHeight: 70,
          }}>
            <div style={{
              position: "absolute", top: 0, left: 0, bottom: 0,
              width: "100%", background: `linear-gradient(90deg, rgba(59,130,246,0.08), transparent)`,
            }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 1, position: "relative" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.blue }}>Options Budget</div>
                <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 4 }}>Funds the leveraged call spread</div>
                <div style={{ fontSize: 10, color: COLORS.textDim, marginTop: 2 }}>Equity Upside Engine</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.blue, fontFamily: "'JetBrains Mono', monospace" }}>
                  <AnimatedNumber value={optionBudget} prefix="₹" suffix="" decimals={0} />
                </div>
                <div style={{ fontSize: 10, color: COLORS.textDim }}>
                  → ₹<AnimatedNumber value={totalNotional} decimals={0} /> notional
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Arrow 2 */}
        <div style={{ flex: "0 0 30px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="30" height="60" viewBox="0 0 30 60">
            <path d="M5 20 L15 20 L15 10 L25 30 L15 50 L15 40 L5 40 Z" fill={COLORS.textDim} opacity={0.2} />
          </svg>
        </div>

        {/* Options detail */}
        <div style={{ flex: "0 0 180px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{
            flex: 1, background: COLORS.surfaceAlt, border: `1px solid ${COLORS.greenDim}40`,
            borderRadius: 8, padding: 12,
          }}>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 1, color: COLORS.greenDim }}>Buy OTM Calls</div>
            <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 6 }}>Strike = Entry + {threshold}%</div>
            <div style={{ fontSize: 11, color: COLORS.textMuted }}>Long Nifty above threshold</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.green, marginTop: 8, fontFamily: "'JetBrains Mono', monospace" }}>
              ₹<AnimatedNumber value={totalNotional} decimals={0} />
            </div>
            <div style={{ fontSize: 9, color: COLORS.textDim }}>notional exposure</div>
          </div>
          <div style={{
            flex: 1, background: COLORS.surfaceAlt, border: `1px solid ${COLORS.redDim}40`,
            borderRadius: 8, padding: 12,
          }}>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 1, color: COLORS.redDim }}>Sell OTM Calls</div>
            <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 6 }}>Strike = Entry + {capPct}%</div>
            <div style={{ fontSize: 11, color: COLORS.textMuted }}>Caps upside, funds long leg</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.red, marginTop: 8, fontFamily: "'JetBrains Mono', monospace" }}>
              Premium received
            </div>
            <div style={{ fontSize: 9, color: COLORS.textDim }}>recycled into more ATM calls</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Payoff chart
function PayoffChart({ multiplier, capPct, capReturn, threshold }) {
  const w = 560, h = 280, pad = { t: 30, r: 30, b: 50, l: 60 };
  const cw = w - pad.l - pad.r, ch = h - pad.t - pad.b;

  const xMin = -30, xMax = 40;
  const yMin = -30, yMax = 80;

  const toX = (v) => pad.l + ((v - xMin) / (xMax - xMin)) * cw;
  const toY = (v) => pad.t + ch - ((v - yMin) / (yMax - yMin)) * ch;

  const niftyPayoff = (niftyRet) => niftyRet;
  const awePayoff = (niftyRet) => {
    if (niftyRet <= threshold) return 0;
    if (niftyRet >= capPct) return capReturn;
    return (niftyRet - threshold) * multiplier;
  };

  const steps = 200;
  const niftyPath = [];
  const awePath = [];
  for (let i = 0; i <= steps; i++) {
    const x = xMin + (i / steps) * (xMax - xMin);
    niftyPath.push(`${i === 0 ? "M" : "L"}${toX(x)},${toY(niftyPayoff(x))}`);
    awePath.push(`${i === 0 ? "M" : "L"}${toX(x)},${toY(awePayoff(x))}`);
  }

  const xTicks = [-20, -10, 0, 10, 20, 30, 40];
  const yTicks = [-20, 0, 20, 40, 60, 80];

  return (
    <div style={{ padding: "24px 0" }}>
      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: COLORS.textDim, marginBottom: 16, fontFamily: "'JetBrains Mono', monospace" }}>
        Payoff Comparison — Nifty vs AWE
      </div>
      <svg width={w} height={h} style={{ overflow: "visible" }}>
        {/* Grid */}
        {xTicks.map((t) => (
          <line key={`xg${t}`} x1={toX(t)} x2={toX(t)} y1={pad.t} y2={pad.t + ch} stroke={COLORS.border} strokeWidth={0.5} />
        ))}
        {yTicks.map((t) => (
          <line key={`yg${t}`} x1={pad.l} x2={pad.l + cw} y1={toY(t)} y2={toY(t)} stroke={COLORS.border} strokeWidth={0.5} />
        ))}

        {/* Zero lines */}
        <line x1={toX(0)} x2={toX(0)} y1={pad.t} y2={pad.t + ch} stroke={COLORS.textDim} strokeWidth={1} strokeDasharray="4,4" />
        <line x1={pad.l} x2={pad.l + cw} y1={toY(0)} y2={toY(0)} stroke={COLORS.textDim} strokeWidth={1} strokeDasharray="4,4" />

        {/* Dead zone: 0 to threshold */}
        <rect x={toX(0)} y={toY(yMax)} width={toX(threshold) - toX(0)} height={ch} fill={COLORS.textDim} opacity={0.05} />
        <line x1={toX(threshold)} x2={toX(threshold)} y1={pad.t} y2={pad.t + ch} stroke={COLORS.gold} strokeWidth={1} strokeDasharray="3,3" opacity={0.6} />
        <text x={toX(threshold / 2)} y={pad.t + ch - 8} fill={COLORS.textDim} fontSize={8} textAnchor="middle" fontFamily="'JetBrains Mono', monospace">DEAD ZONE</text>
        <text x={toX(threshold) + 4} y={pad.t + 14} fill={COLORS.goldDim} fontSize={9} fontFamily="'JetBrains Mono', monospace">THRESHOLD {threshold}%</text>

        {/* Cap zone */}
        <rect x={toX(capPct)} y={toY(yMax)} width={toX(xMax) - toX(capPct)} height={ch} fill={COLORS.red} opacity={0.04} />
        <line x1={toX(capPct)} x2={toX(capPct)} y1={pad.t} y2={pad.t + ch} stroke={COLORS.red} strokeWidth={1} strokeDasharray="3,3" opacity={0.5} />
        <text x={toX(capPct) + 4} y={pad.t + 26} fill={COLORS.redDim} fontSize={9} fontFamily="'JetBrains Mono', monospace">CAP @ {capPct}%</text>

        {/* Nifty line */}
        <path d={niftyPath.join(" ")} fill="none" stroke={COLORS.textDim} strokeWidth={1.5} strokeDasharray="6,4" />

        {/* AWE line */}
        <path d={awePath.join(" ")} fill="none" stroke={COLORS.gold} strokeWidth={2.5} />

        {/* AWE outperformance zone fill */}
        {(() => {
          const fillPts = [];
          for (let i = 0; i <= steps; i++) {
            const x = xMin + (i / steps) * (xMax - xMin);
            if (x >= threshold && x <= xMax) {
              fillPts.push(`${toX(x)},${toY(awePayoff(x))}`);
            }
          }
          const bottomPts = [];
          for (let i = steps; i >= 0; i--) {
            const x = xMin + (i / steps) * (xMax - xMin);
            if (x >= threshold && x <= xMax) {
              bottomPts.push(`${toX(x)},${toY(Math.min(niftyPayoff(x), awePayoff(x)))}`);
            }
          }
          return fillPts.length > 0 ? (
            <polygon
              points={[...fillPts, ...bottomPts].join(" ")}
              fill={COLORS.gold} opacity={0.1}
            />
          ) : null;
        })()}

        {/* Key point marker */}
        <circle cx={toX(capPct)} cy={toY(capReturn)} r={5} fill={COLORS.gold} />
        <text x={toX(capPct) + 10} y={toY(capReturn) + 4} fill={COLORS.gold} fontSize={11} fontWeight={700} fontFamily="'JetBrains Mono', monospace">
          {capReturn}%
        </text>

        {/* Axis labels */}
        {xTicks.map((t) => (
          <text key={`xl${t}`} x={toX(t)} y={pad.t + ch + 20} fill={COLORS.textDim} fontSize={10} textAnchor="middle" fontFamily="'JetBrains Mono', monospace">{t}%</text>
        ))}
        {yTicks.map((t) => (
          <text key={`yl${t}`} x={pad.l - 10} y={toY(t) + 4} fill={COLORS.textDim} fontSize={10} textAnchor="end" fontFamily="'JetBrains Mono', monospace">{t}%</text>
        ))}

        <text x={w / 2} y={h - 2} fill={COLORS.textMuted} fontSize={10} textAnchor="middle" fontFamily="'JetBrains Mono', monospace">
          Nifty 50 Return (%)
        </text>
        <text x={14} y={h / 2} fill={COLORS.textMuted} fontSize={10} textAnchor="middle" fontFamily="'JetBrains Mono', monospace" transform={`rotate(-90, 14, ${h / 2})`}>
          Investor Return (%)
        </text>

        {/* Legend */}
        <line x1={pad.l + 10} x2={pad.l + 30} y1={pad.t + 10} y2={pad.t + 10} stroke={COLORS.gold} strokeWidth={2.5} />
        <text x={pad.l + 35} y={pad.t + 14} fill={COLORS.gold} fontSize={10} fontFamily="'JetBrains Mono', monospace">AWE MLD</text>
        <line x1={pad.l + 110} x2={pad.l + 130} y1={pad.t + 10} y2={pad.t + 10} stroke={COLORS.textDim} strokeWidth={1.5} strokeDasharray="6,4" />
        <text x={pad.l + 135} y={pad.t + 14} fill={COLORS.textDim} fontSize={10} fontFamily="'JetBrains Mono', monospace">Direct Nifty</text>
      </svg>
    </div>
  );
}

// Scenario table
function ScenarioTable({ multiplier, capPct, capReturn, threshold }) {
  const scenarios = [
    { nifty: 40, label: "Strong Bull" },
    { nifty: 25, label: "Bull" },
    { nifty: 20, label: "Cap Hit" },
    { nifty: 15, label: "Moderate Up" },
    { nifty: 11, label: "Just Above Threshold" },
    { nifty: 10, label: "At Threshold" },
    { nifty: 5, label: "Below Threshold" },
    { nifty: 0, label: "Flat" },
    { nifty: -10, label: "Correction" },
    { nifty: -30, label: "Crash" },
  ];

  const aweReturn = (n) => {
    if (n <= threshold) return 0;
    if (n >= capPct) return capReturn;
    return (n - threshold) * multiplier;
  };

  return (
    <div style={{ padding: "24px 0" }}>
      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: COLORS.textDim, marginBottom: 16, fontFamily: "'JetBrains Mono', monospace" }}>
        Return Scenarios
      </div>
      <div style={{ borderRadius: 8, overflow: "hidden", border: `1px solid ${COLORS.border}` }}>
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 80px 160px 80px 80px",
          background: COLORS.surfaceAlt, padding: "10px 16px",
          fontSize: 10, textTransform: "uppercase", letterSpacing: 1, color: COLORS.textDim,
          fontFamily: "'JetBrains Mono', monospace",
        }}>
          <span>Scenario</span>
          <span style={{ textAlign: "right" }}>Nifty</span>
          <span style={{ textAlign: "right" }}>Calculation</span>
          <span style={{ textAlign: "right" }}>AWE</span>
          <span style={{ textAlign: "right" }}>Edge</span>
        </div>
        {scenarios.map((s, i) => {
          const awe = aweReturn(s.nifty);
          const edge = awe - s.nifty;
          const formula = s.nifty <= threshold
            ? (s.nifty < 0 ? "Principal protected" : `≤${threshold}% → no return`)
            : s.nifty >= capPct
              ? `Capped at ${capReturn}%`
              : `(${s.nifty}−${threshold})×${multiplier.toFixed(1)} = ${awe.toFixed(1)}%`;
          return (
            <div key={i} style={{
              display: "grid", gridTemplateColumns: "1fr 80px 160px 80px 80px",
              padding: "10px 16px",
              background: i % 2 === 0 ? COLORS.surface : "transparent",
              fontSize: 13,
              borderTop: `1px solid ${COLORS.border}`,
              fontFamily: "'JetBrains Mono', monospace",
            }}>
              <span style={{ color: COLORS.textMuted, fontSize: 12 }}>{s.label}</span>
              <span style={{
                textAlign: "right",
                color: s.nifty >= 0 ? COLORS.green : COLORS.red,
                fontWeight: 600,
              }}>{s.nifty > 0 ? "+" : ""}{s.nifty}%</span>
              <span style={{
                textAlign: "right",
                fontSize: 10,
                color: s.nifty <= threshold ? COLORS.textDim : COLORS.textMuted,
                alignSelf: "center",
              }}>{formula}</span>
              <span style={{
                textAlign: "right",
                color: awe > 0 ? COLORS.gold : COLORS.textMuted,
                fontWeight: 700,
              }}>{awe > 0 ? "+" : ""}{awe.toFixed(1)}%</span>
              <span style={{
                textAlign: "right",
                color: edge > 0 ? COLORS.cyan : edge < 0 ? COLORS.red : COLORS.textDim,
                fontWeight: 500,
              }}>{edge > 0 ? "+" : ""}{edge.toFixed(1)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Option construction visual
function OptionConstructionVisual({ capPct, multiplier, threshold }) {
  return (
    <div style={{ padding: "24px 0" }}>
      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: COLORS.textDim, marginBottom: 16, fontFamily: "'JetBrains Mono', monospace" }}>
        OTM Bull Call Spread Construction
      </div>
      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        {/* Leg 1 */}
        <div style={{
          flex: "1 1 200px", background: `linear-gradient(135deg, rgba(34,197,94,0.1), ${COLORS.surface})`,
          border: `1px solid ${COLORS.greenDim}50`, borderRadius: 12, padding: 20,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: COLORS.green, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, color: COLORS.bg }}>+</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.green }}>BUY OTM CALLS</div>
          </div>
          <div style={{ fontSize: 12, color: COLORS.textMuted, lineHeight: 1.6 }}>
            <div>Strike: <span style={{ color: COLORS.text }}>Entry + {threshold}%</span></div>
            <div>Type: <span style={{ color: COLORS.text }}>Long Call (OTC / Synthetic)</span></div>
            <div>Purpose: <span style={{ color: COLORS.text }}>Capture upside above {threshold}% threshold</span></div>
            <div style={{ marginTop: 8, fontSize: 11, color: COLORS.greenDim }}>
              Notional = {multiplier.toFixed(1)}× option budget
            </div>
          </div>
        </div>

        <div style={{ fontSize: 28, color: COLORS.textDim, fontWeight: 200 }}>+</div>

        {/* Leg 2 */}
        <div style={{
          flex: "1 1 200px", background: `linear-gradient(135deg, rgba(239,68,68,0.1), ${COLORS.surface})`,
          border: `1px solid ${COLORS.redDim}50`, borderRadius: 12, padding: 20,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: COLORS.red, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, color: COLORS.white }}>−</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.red }}>SELL OTM CALLS</div>
          </div>
          <div style={{ fontSize: 12, color: COLORS.textMuted, lineHeight: 1.6 }}>
            <div>Strike: <span style={{ color: COLORS.text }}>Entry + {capPct}%</span></div>
            <div>Type: <span style={{ color: COLORS.text }}>Short Call (OTC)</span></div>
            <div>Purpose: <span style={{ color: COLORS.text }}>Generate premium to fund Leg 1</span></div>
            <div style={{ marginTop: 8, fontSize: 11, color: COLORS.redDim }}>
              Caps investor return beyond {capPct}% Nifty move
            </div>
          </div>
        </div>

        <div style={{ fontSize: 28, color: COLORS.textDim, fontWeight: 200 }}>=</div>

        {/* Result */}
        <div style={{
          flex: "1 1 200px", background: `linear-gradient(135deg, rgba(212,168,67,0.15), ${COLORS.surface})`,
          border: `1px solid ${COLORS.gold}50`, borderRadius: 12, padding: 20,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: COLORS.bg }}>⚡</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.gold }}>LEVERAGED SPREAD</div>
          </div>
          <div style={{ fontSize: 12, color: COLORS.textMuted, lineHeight: 1.6 }}>
            <div>Multiplier: <span style={{ color: COLORS.gold, fontWeight: 700, fontSize: 16 }}>{multiplier.toFixed(1)}×</span></div>
            <div>Each 1% above {threshold}% = <span style={{ color: COLORS.gold }}>{multiplier.toFixed(1)}% return</span></div>
            <div>Spread: <span style={{ color: COLORS.text }}>{threshold}% → {capPct}%</span> ({capPct - threshold}pt wide)</div>
            <div style={{ marginTop: 8, fontSize: 11, color: COLORS.goldDim }}>
              Max payout: {multiplier.toFixed(1)}×{capPct - threshold} = {(multiplier * (capPct - threshold)).toFixed(0)}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Slider component
function Slider({ label, value, onChange, min, max, step, unit, description }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
        <span style={{ fontSize: 11, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 1, fontFamily: "'JetBrains Mono', monospace" }}>{label}</span>
        <span style={{ fontSize: 18, fontWeight: 700, color: COLORS.gold, fontFamily: "'JetBrains Mono', monospace" }}>{value}{unit}</span>
      </div>
      {description && <div style={{ fontSize: 10, color: COLORS.textDim, marginBottom: 8 }}>{description}</div>}
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{
          width: "100%", height: 4, appearance: "none", background: COLORS.border,
          borderRadius: 2, outline: "none", cursor: "pointer",
          accentColor: COLORS.gold,
        }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: COLORS.textDim, marginTop: 4, fontFamily: "'JetBrains Mono', monospace" }}>
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}

// Main
export default function AWEVisualizer() {
  const [yield_, setYield] = useState(7.5);
  const [tenor, setTenor] = useState(3.5);
  const [threshold] = useState(10);
  const [capPct] = useState(20);
  const [tab, setTab] = useState("flow");

  const bondCost = 100 / Math.pow(1 + yield_ / 100, tenor);
  const optionBudget = 100 - bondCost;
  const capReturn = 62;
  const spreadWidth = capPct - threshold;
  const multiplier = capReturn / spreadWidth;
  const totalNotional = optionBudget * multiplier;

  const tabs = [
    { id: "flow", label: "Capital Flow" },
    { id: "construction", label: "Option Strategy" },
    { id: "payoff", label: "Payoff Chart" },
    { id: "scenarios", label: "Scenarios" },
  ];

  return (
    <div style={{
      fontFamily: "'IBM Plex Sans', -apple-system, sans-serif",
      background: COLORS.bg,
      color: COLORS.text,
      minHeight: "100vh",
      padding: "32px 24px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700;800&display=swap');
        input[type=range]::-webkit-slider-thumb {
          appearance: none; width: 16px; height: 16px; border-radius: 50%;
          background: ${COLORS.gold}; cursor: pointer; border: 2px solid ${COLORS.bg};
        }
        * { box-sizing: border-box; }
      `}</style>

      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 3, color: COLORS.goldDim, marginBottom: 8, fontFamily: "'JetBrains Mono', monospace" }}>
            Structured Product Mechanics
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0, color: COLORS.white, lineHeight: 1.2 }}>
            Nuvama AWE MLD
          </h1>
          <div style={{ fontSize: 14, color: COLORS.textMuted, marginTop: 8, lineHeight: 1.5 }}>
            Zero-Coupon Bond + Leveraged OTM Call Spread = {capReturn}% capped return · {threshold}% threshold · {capPct}% cap
          </div>
          <div style={{ fontSize: 12.5, color: COLORS.textDim, marginTop: 12, lineHeight: 1.7, maxWidth: 620 }}>
            Nifty must first cross a <span style={{ color: COLORS.gold }}>{threshold}%</span> return threshold before the investor earns anything — below that, principal is simply returned. For every 1% Nifty moves above {threshold}%, the investor effectively earns <span style={{ color: COLORS.gold }}>{multiplier.toFixed(1)}%</span>, until the return caps out at <span style={{ color: COLORS.gold }}>{capReturn}%</span> when Nifty hits +{capPct}%.
          </div>
        </div>

        {/* Key metrics */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 32,
        }}>
          {[
            { label: "Bond Cost", value: `₹${bondCost.toFixed(1)}`, sub: "per ₹100", color: COLORS.green },
            { label: "Option Budget", value: `₹${optionBudget.toFixed(1)}`, sub: "per ₹100", color: COLORS.blue },
            { label: "Multiplier", value: `${multiplier.toFixed(1)}×`, sub: `on ${threshold}–${capPct}% spread`, color: COLORS.gold },
            { label: "Spread", value: `${threshold}–${capPct}%`, sub: `${spreadWidth}pt wide`, color: COLORS.cyan },
          ].map((m, i) => (
            <div key={i} style={{
              background: COLORS.surfaceAlt, border: `1px solid ${COLORS.border}`,
              borderRadius: 8, padding: "14px 12px", textAlign: "center",
            }}>
              <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1, color: COLORS.textDim, fontFamily: "'JetBrains Mono', monospace" }}>{m.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: m.color, marginTop: 4, fontFamily: "'JetBrains Mono', monospace" }}>{m.value}</div>
              <div style={{ fontSize: 9, color: COLORS.textDim }}>{m.sub}</div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div style={{
          background: COLORS.surfaceAlt, border: `1px solid ${COLORS.border}`,
          borderRadius: 12, padding: 20, marginBottom: 32,
        }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: COLORS.textDim, marginBottom: 16, fontFamily: "'JetBrains Mono', monospace" }}>
            Adjust Parameters
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px" }}>
            <Slider label="Yield (Risk-Free)" value={yield_} onChange={setYield} min={5} max={10} step={0.25} unit="%" description="Higher yield → cheaper bond → more option budget" />
            <Slider label="Tenor" value={tenor} onChange={setTenor} min={2} max={5} step={0.5} unit=" yrs" description="Longer tenor → cheaper bond → higher multiplier" />
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24, background: COLORS.surfaceAlt, borderRadius: 8, padding: 4 }}>
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, padding: "10px 8px", border: "none", borderRadius: 6, cursor: "pointer",
              background: tab === t.id ? COLORS.surface : "transparent",
              color: tab === t.id ? COLORS.gold : COLORS.textDim,
              fontSize: 12, fontWeight: tab === t.id ? 600 : 400,
              fontFamily: "'JetBrains Mono', monospace",
              transition: "all 0.2s",
              letterSpacing: 0.5,
            }}>{t.label}</button>
          ))}
        </div>

        {/* Content */}
        <div style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`,
          borderRadius: 12, padding: 24, minHeight: 320,
        }}>
          {tab === "flow" && <CapitalFlowDiagram bondCost={bondCost} optionBudget={optionBudget} multiplier={multiplier} capPct={capPct} threshold={threshold} />}
          {tab === "construction" && <OptionConstructionVisual capPct={capPct} multiplier={multiplier} threshold={threshold} />}
          {tab === "payoff" && <PayoffChart multiplier={multiplier} capPct={capPct} capReturn={capReturn} threshold={threshold} />}
          {tab === "scenarios" && <ScenarioTable multiplier={multiplier} capPct={capPct} capReturn={capReturn} threshold={threshold} />}
        </div>

        {/* Explanation footer */}
        <div style={{
          marginTop: 24, padding: 20, background: COLORS.surfaceAlt,
          border: `1px solid ${COLORS.border}`, borderRadius: 12,
          fontSize: 12, color: COLORS.textMuted, lineHeight: 1.7,
        }}>
          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 2, color: COLORS.goldDim, marginBottom: 10, fontFamily: "'JetBrains Mono', monospace" }}>
            How the {capReturn}% number is engineered
          </div>
          <p style={{ margin: "0 0 8px" }}>
            At <strong style={{ color: COLORS.text }}>{yield_}%</strong> yield and <strong style={{ color: COLORS.text }}>{tenor}-year</strong> tenor, a zero-coupon bond costs <strong style={{ color: COLORS.green }}>₹{bondCost.toFixed(1)}</strong> to guarantee ₹100 at maturity.
            The remaining <strong style={{ color: COLORS.blue }}>₹{optionBudget.toFixed(1)}</strong> buys a leveraged OTM call spread with <strong style={{ color: COLORS.gold }}>{multiplier.toFixed(1)}×</strong> notional exposure.
          </p>
          <p style={{ margin: "0 0 8px" }}>
            Both calls are OTM: long at Entry+{threshold}%, short at Entry+{capPct}%. Below {threshold}% Nifty return, investor gets <strong style={{ color: COLORS.text }}>zero return</strong> (principal protected).
            Between {threshold}–{capPct}%, each 1% above {threshold}% earns {multiplier.toFixed(1)}%. At {capPct}% Nifty: ({capPct}−{threshold})×{multiplier.toFixed(1)} = <strong style={{ color: COLORS.gold }}>{capReturn}%</strong>.
          </p>
          <p style={{ margin: 0, fontSize: 10, color: COLORS.textDim }}>
            ⚠ Principal protection is subject to issuer credit risk. No interim liquidity. This is an educational visualization, not investment advice.
          </p>
        </div>
      </div>
    </div>
  );
}