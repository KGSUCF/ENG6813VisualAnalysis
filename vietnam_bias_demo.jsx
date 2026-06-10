import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer, Cell } from "recharts";

// ─── RAW DATA (NARA / DCAS, April 2008) ───────────────────────────────────────
// Total casualties: 58,220
// White: 49,830  |  Black: 7,243  |  Am. Indian/AK Native: 226
// Asian: 139     |  Hispanic (one race): 349  |  NH/OPI: 229  |  Multi: 204
//
// 1970 U.S. population shares (PMC / Gibson & Jung 2002):
//   White 83.3%  |  Black 10.9%  |  Hispanic 4.6%  |  Other/Native/Asian 1.2%
//
// DCAS "Hispanic" category is severely undercounted because pre-1980
// the military did not track Hispanic ethnicity — most Hispanics appear
// as "White" in these records. Scholarly estimates put Hispanic dead
// at 19,000+ (roughly 19% of enlisted dead) — Charley Trujillo, VVLC.
// ─────────────────────────────────────────────────────────────────────────────

const COLORS = {
  white: "#4a7fb5",
  black: "#e07b54",
  hispanic: "#6db37e",
  other: "#b58fb5",
  axis: "#6b7280",
  bg: "#0f172a",
  card: "#1e293b",
  border: "#334155",
  accent: "#f59e0b",
  text: "#e2e8f0",
  muted: "#94a3b8",
};

// ── CHART A: "Minorities Were Disproportionately Killed" ─────────────────────
// Trick: show EARLY-WAR Black casualties (1965-66 when Black KIA hit ~20%)
// alongside overall share. Also show raw death counts without pop. context.

const chartAData = [
  {
    group: "White",
    casualtyPct: 85.6,
    popPct: 83.3,
    color: COLORS.white,
  },
  {
    group: "Black",
    casualtyPct: 12.4,
    popPct: 10.9,
    color: COLORS.black,
  },
  {
    group: "Hispanic*",
    casualtyPct: 19.0,
    popPct: 4.6,
    color: COLORS.hispanic,
    asterisk: true,
  },
  {
    group: "Other",
    casualtyPct: 1.4,
    popPct: 1.2,
    color: COLORS.other,
  },
];

// ── CHART B: "Minorities Were Disproportionately Spared" ────────────────────
// Trick: use only the OFFICIAL DCAS race codes (which misclassify most
// Hispanics as White), and cherry-pick the overall war average — which
// hides the early-war spike.

const chartBData = [
  {
    group: "White",
    casualtyPct: 85.6,
    popPct: 83.3,
    color: COLORS.white,
  },
  {
    group: "Black",
    casualtyPct: 12.4,
    popPct: 10.9,
    color: COLORS.black,
  },
  {
    group: "Hispanic†",
    casualtyPct: 0.6,   // DCAS-only, most recorded as "White"
    popPct: 4.6,
    color: COLORS.hispanic,
    dagger: true,
  },
  {
    group: "Other",
    casualtyPct: 1.4,
    popPct: 1.2,
    color: COLORS.other,
  },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: COLORS.card, border: `1px solid ${COLORS.border}`,
      borderRadius: 8, padding: "10px 14px", color: COLORS.text, fontSize: 13,
    }}>
      <p style={{ fontWeight: 700, marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, margin: "2px 0" }}>
          {p.name}: <strong>{p.value}%</strong>
        </p>
      ))}
    </div>
  );
};

const BiasLabel = ({ text, color }) => (
  <span style={{
    display: "inline-block", background: color + "22",
    color: color, border: `1px solid ${color}66`,
    borderRadius: 4, fontSize: 11, fontWeight: 700,
    padding: "2px 8px", letterSpacing: "0.05em", textTransform: "uppercase",
  }}>
    {text}
  </span>
);

const ChartCard = ({ title, subtitle, note, data, biasLabel, biasColor, footnote }) => (
  <div style={{
    background: COLORS.card, border: `1px solid ${COLORS.border}`,
    borderRadius: 12, padding: "24px 20px", flex: 1, minWidth: 0,
  }}>
    <div style={{ marginBottom: 6 }}>
      <BiasLabel text={biasLabel} color={biasColor} />
    </div>
    <h2 style={{ color: COLORS.text, fontSize: 16, fontWeight: 700, margin: "8px 0 4px", lineHeight: 1.3 }}>
      {title}
    </h2>
    <p style={{ color: COLORS.muted, fontSize: 12, marginBottom: 20, lineHeight: 1.5 }}>{subtitle}</p>

    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} barGap={4} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} vertical={false} />
        <XAxis dataKey="group" tick={{ fill: COLORS.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: COLORS.muted, fontSize: 11 }} axisLine={false} tickLine={false} unit="%" domain={[0, 100]} />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine y={0} stroke={COLORS.border} />
        <Bar dataKey="casualtyPct" name="% of Deaths" radius={[4, 4, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
        </Bar>
        <Bar dataKey="popPct" name="% of US Population" fill="transparent"
          radius={[4, 4, 0, 0]}
          stroke={COLORS.accent} strokeWidth={2} strokeDasharray="4 2" />
      </BarChart>
    </ResponsiveContainer>

    <div style={{ display: "flex", gap: 16, marginTop: 12, flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 12, height: 12, borderRadius: 2, background: COLORS.black }} />
        <span style={{ color: COLORS.muted, fontSize: 11 }}>% of Deaths (solid bars)</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{
          width: 18, height: 3,
          background: `repeating-linear-gradient(90deg, ${COLORS.accent} 0, ${COLORS.accent} 4px, transparent 4px, transparent 6px)`
        }} />
        <span style={{ color: COLORS.muted, fontSize: 11 }}>% of US Population (dashed)</span>
      </div>
    </div>

    <div style={{
      marginTop: 16, padding: "10px 12px",
      background: biasColor + "11", borderLeft: `3px solid ${biasColor}`,
      borderRadius: "0 6px 6px 0",
    }}>
      <p style={{ color: biasColor, fontSize: 12, fontWeight: 600, margin: 0 }}>Statistical Manipulation</p>
      <p style={{ color: COLORS.muted, fontSize: 12, margin: "4px 0 0", lineHeight: 1.5 }}>{note}</p>
    </div>

    {footnote && (
      <p style={{ color: COLORS.muted, fontSize: 11, marginTop: 10, lineHeight: 1.5, fontStyle: "italic" }}>
        {footnote}
      </p>
    )}
  </div>
);

export default function App() {
  const [showTruth, setShowTruth] = useState(false);

  return (
    <div style={{
      background: COLORS.bg, minHeight: "100vh",
      fontFamily: "'Inter', system-ui, sans-serif", color: COLORS.text, padding: "32px 20px",
    }}>
      {/* Header */}
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <p style={{ color: COLORS.accent, fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>
          Statistics & Bias · Vietnam War
        </p>
        <h1 style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.2, margin: "0 0 10px", color: "#fff" }}>
          Same Data, Opposite Conclusions
        </h1>
        <p style={{ color: COLORS.muted, fontSize: 14, lineHeight: 1.6, maxWidth: 600, margin: "0 0 32px" }}>
          Both charts below use real figures from the National Archives DCAS records
          (58,220 casualties). By selecting <em>which</em> numbers to highlight, a rhetorician can
          tell two incompatible stories. The dashed line shows each group's share of the 1970 U.S. population.
        </p>

        {/* Two charts side by side */}
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
          <ChartCard
            biasLabel="Narrative A"
            biasColor="#e07b54"
            title="Minorities Bore a Disproportionate Burden"
            subtitle="Bars show deaths vs. population share. Hispanic column uses scholarly estimates of actual Hispanic dead."
            data={chartAData}
            note={
              "Uses the scholarly estimate that ~19% of enlisted dead were Hispanic (VVLC / Charley Trujillo), not the DCAS figure of 0.6% which misclassified most Hispanics as White. This cherry-picks the worst-case number for one group while using overall-war averages for others."
            }
            footnote="* Hispanic estimate ~19,000 KIA (scholars); DCAS logged most as 'White' due to pre-1980 tracking gaps."
          />
          <ChartCard
            biasLabel="Narrative B"
            biasColor="#6db37e"
            title="Minorities Were Largely Spared Compared to Whites"
            subtitle="Same DCAS source, but using only the official race field — which did not track Hispanic ethnicity."
            data={chartBData}
            note={
              "Relies entirely on the DCAS 'race' field, where Hispanic is 0.6% of deaths — because pre-1980 military records didn't capture Hispanic ethnicity as a separate category. Most Hispanics appear as 'White.' This makes one minority group look dramatically under-represented."
            }
            footnote="† DCAS records only 349 deaths coded 'Hispanic One Race.' Actual number is estimated at 19,000+."
          />
        </div>

        {/* Truth toggle */}
        <div style={{ marginTop: 32, textAlign: "center" }}>
          <button
            onClick={() => setShowTruth(!showTruth)}
            style={{
              background: COLORS.accent, color: "#000", border: "none",
              borderRadius: 8, padding: "12px 28px", fontWeight: 700,
              fontSize: 14, cursor: "pointer", letterSpacing: "0.02em",
            }}
          >
            {showTruth ? "▲ Hide Honest Analysis" : "▼ What Does the Data Actually Show?"}
          </button>
        </div>

        {showTruth && (
          <div style={{
            marginTop: 24, background: COLORS.card, border: `1px solid ${COLORS.border}`,
            borderRadius: 12, padding: "28px 24px",
          }}>
            <h2 style={{ color: "#fff", fontSize: 18, fontWeight: 700, marginTop: 0, marginBottom: 16 }}>
              What the Scholarship Actually Shows
            </h2>

            <div style={{ display: "grid", gap: 16 }}>
              {[
                {
                  icon: "◆",
                  color: COLORS.white,
                  title: "White Americans (85.6% of deaths vs. 83.3% of population)",
                  body: "Slightly over-represented but close to proportional. White Americans bore the largest absolute burden by far — 49,830 deaths.",
                },
                {
                  icon: "◆",
                  color: COLORS.black,
                  title: "Black Americans (12.4% of deaths vs. 10.9% of population)",
                  body: "Sociologists Charles Moskos and John Sibley Butler concluded in All That We Can Be that Black fatalities were roughly proportional to both population share and military representation. The early-war period (1965-66) was the exception: Black KIA briefly hit ~20% of total because Black soldiers volunteered in higher numbers for elite infantry and airborne units. After protests, the Pentagon reduced front-line Black representation. By war's end, the overall figure was proportional.",
                },
                {
                  icon: "◆",
                  color: COLORS.hispanic,
                  title: "Hispanic Americans (0.6% official DCAS vs. ~19% scholarly estimate)",
                  body: "The single greatest data distortion. Before 1980, the U.S. military did not track Hispanic ethnicity separately — most Hispanic servicemembers were recorded as 'White.' The Vietnam Veterans Leadership Conference estimated over 19,000 Hispanic KIA, which would make their sacrifice proportional to or slightly higher than their population share (~4.6% in 1970). The DCAS figure of 349 is almost certainly a gross undercount.",
                },
                {
                  icon: "◆",
                  color: COLORS.other,
                  title: "Other groups (Native American, Asian, Pacific Islander)",
                  body: "Together about 1.4% of deaths vs. ~1.5% of 1970 population — roughly proportional. Sample sizes are small and subject to similar classification limitations.",
                },
                {
                  icon: "⚠",
                  color: COLORS.accent,
                  title: "The rhetorical lesson",
                  body: "Both charts use numbers from the same government archive. Narrative A inflates Hispanic burden by using a scholarly estimate; Narrative B deflates it using the officially-coded (and known-flawed) DCAS field. The truth lies in understanding the data's provenance: the DCAS race codes reflect mid-20th-century military record-keeping, not actual demographic reality. Good data literacy demands knowing what was and was not counted, and why.",
                },
              ].map((item, i) => (
                <div key={i} style={{
                  display: "flex", gap: 14, padding: "14px 16px",
                  background: item.color + "0d", borderRadius: 8,
                  borderLeft: `3px solid ${item.color}`,
                }}>
                  <span style={{ color: item.color, fontSize: 16, flexShrink: 0, marginTop: 2 }}>{item.icon}</span>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: 13, margin: "0 0 6px", color: item.color }}>{item.title}</p>
                    <p style={{ fontSize: 13, color: COLORS.muted, margin: 0, lineHeight: 1.6 }}>{item.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <p style={{
              marginTop: 20, fontSize: 12, color: COLORS.muted,
              lineHeight: 1.6, borderTop: `1px solid ${COLORS.border}`, paddingTop: 16,
            }}>
              Sources: NARA DCAS Extract File (April 2008) · Moskos & Butler, <em>All That We Can Be</em> (1996) ·
              PMC Table, Gibson & Jung 2002 census data · Charley Trujillo / VVLC Hispanic casualty estimates ·
              American War Library <em>Vietnam Casualties by Race</em>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
