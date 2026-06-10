import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line, ResponsiveContainer, ReferenceLine
} from "recharts";

// ── IRS SOI Data (Tax Year 2022/2023, Tax Foundation summaries) ──
const shareOfTaxesPaid = [
  { group: "Bottom 50%", incomePct: 11.5, taxSharePct: 3.0 },
  { group: "Next 40%\n(50–90th)", incomePct: 27.0, taxSharePct: 19.0 },
  { group: "Top 10–1%", incomePct: 19.5, taxSharePct: 20.0 },
  { group: "Top 5%", incomePct: 22.1, taxSharePct: 37.6 },
  { group: "Top 1%", incomePct: 22.4, taxSharePct: 40.4 },
];

const effectiveRates = [
  { group: "Bottom 50%", federalIncomeTax: 3.3, withPayroll: 13.5, withStateLocal: 21.0 },
  { group: "50–75th", federalIncomeTax: 6.8, withPayroll: 18.5, withStateLocal: 24.0 },
  { group: "75–90th", federalIncomeTax: 10.4, withPayroll: 21.0, withStateLocal: 25.5 },
  { group: "Top 10–5%", federalIncomeTax: 13.0, withPayroll: 23.0, withStateLocal: 27.0 },
  { group: "Top 5–1%", federalIncomeTax: 18.5, withPayroll: 26.5, withStateLocal: 29.0 },
  { group: "Top 1%", federalIncomeTax: 26.1, withPayroll: 29.5, withStateLocal: 30.5 },
  { group: "Top 0.1%", federalIncomeTax: 27.1, withPayroll: 29.8, withStateLocal: 30.2 },
  { group: "Forbes 400", federalIncomeTax: 8.2, withPayroll: 9.5, withStateLocal: 16.5 },
];

const taxShareOverTime = [
  { year: "2001", top1: 33.2, bottom50: 4.9 },
  { year: "2004", top1: 36.9, bottom50: 3.3 },
  { year: "2007", top1: 40.4, bottom50: 2.9 },
  { year: "2010", top1: 37.4, bottom50: 2.4 },
  { year: "2013", top1: 37.8, bottom50: 2.8 },
  { year: "2016", top1: 37.3, bottom50: 2.9 },
  { year: "2019", top1: 38.8, bottom50: 3.1 },
  { year: "2022", top1: 40.4, bottom50: 3.0 },
];

const COLORS = {
  slate: "#1e293b",
  paper: "#f8f7f4",
  ink: "#0f172a",
  accent: "#c2410c",       // terracotta-red: "wealthy pay a lot"
  counter: "#1d4ed8",      // royal blue: "wealthy pay less"
  muted: "#94a3b8",
  gold: "#b45309",
  success: "#15803d",
  highlight: "#fef3c7",
};

const NARRATIVES = {
  conservative: {
    label: "Narrative A — The Top 1% Carry the Load",
    color: COLORS.accent,
    bg: "#fff7ed",
    border: "#fed7aa",
    thesis:
      "The wealthiest Americans shoulder a wildly disproportionate share of the federal income tax burden. The top 1% pay more than the entire bottom 90% combined — clear evidence the system is already highly progressive.",
    chart: "share",
    chartNote:
      "Chart focuses exclusively on SHARE of federal income taxes paid. By this lens, the top 1% pays 40.4% of all federal income taxes while earning 22.4% of income — they pay in more than double their income share.",
    manipulation: [
      "Uses only federal income tax — the most progressive tax — while ignoring payroll, sales, and property taxes.",
      "Shows raw share of taxes, not rate, making absolute dollar amounts (not relative burden) the story.",
      "Omits refundable credits (EITC), which if counted would lower the bottom half's share further.",
      "Doesn't distinguish between earned income and capital gains taxed at lower rates.",
    ],
  },
  progressive: {
    label: "Narrative B — The Ultra-Wealthy Escape Real Tax Rates",
    color: COLORS.counter,
    bg: "#eff6ff",
    border: "#bfdbfe",
    thesis:
      "Once you look beyond the cherry-picked federal income tax and include all taxes, the ultra-wealthy — especially the Forbes 400 — pay effective rates barely higher than middle-class workers. The Buffett Rule exists for a reason.",
    chart: "rates",
    chartNote:
      "Chart shows effective rates across all taxes. The Forbes 400's all-in federal income tax rate (~8%) can be lower than a firefighter's — because most wealth is held as unrealized capital gains, never appearing on a tax return.",
    manipulation: [
      "Mixing income groups — 'Forbes 400' is 400 people; 'Top 1%' is 1.5 million taxpayers.",
      "Including unrealized capital gains as 'income' — economists debate whether untaxed appreciation should count.",
      "Using wealth-based ETR rather than income-based ETR inflates the apparent disparity.",
      "Conflates state/local regressivity (sales/property taxes) with federal policy to imply a unified system failure.",
    ],
  },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#fff", border: "1px solid #e2e8f0",
      borderRadius: 8, padding: "10px 14px", fontSize: 13,
      boxShadow: "0 4px 16px rgba(0,0,0,.10)"
    }}>
      <p style={{ fontWeight: 700, marginBottom: 4, color: COLORS.ink }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color, margin: "2px 0" }}>
          {p.name}: <strong>{p.value}%</strong>
        </p>
      ))}
    </div>
  );
};

export default function TaxRhetoric() {
  const [narrative, setNarrative] = useState("conservative");
  const [showSources, setShowSources] = useState(false);
  const n = NARRATIVES[narrative];

  return (
    <div style={{
      fontFamily: "'Georgia', serif",
      background: COLORS.paper,
      minHeight: "100vh",
      color: COLORS.ink,
      maxWidth: 900,
      margin: "0 auto",
      padding: "0 0 60px",
    }}>

      {/* ── HEADER ── */}
      <div style={{
        background: COLORS.slate,
        color: "#f1f5f9",
        padding: "36px 40px 30px",
        borderBottom: `5px solid ${COLORS.accent}`,
      }}>
        <p style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: COLORS.muted, marginBottom: 8 }}>
          Data Rhetoric Lab · IRS Statistics of Income
        </p>
        <h1 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.25, margin: 0, marginBottom: 10 }}>
          One Dataset. Two Opposite Conclusions.
        </h1>
        <p style={{ fontSize: 15, color: "#cbd5e1", margin: 0, lineHeight: 1.6 }}>
          How the same IRS tax data is used — selectively — to argue that the wealthy pay far too much,
          or far too little. Below, both charts use real numbers. The difference is which numbers are shown.
        </p>
      </div>

      {/* ── NARRATIVE TOGGLE ── */}
      <div style={{ padding: "28px 40px 0" }}>
        <p style={{ fontSize: 12, letterSpacing: 2, textTransform: "uppercase", color: COLORS.muted, marginBottom: 12 }}>
          Select a narrative frame
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {Object.entries(NARRATIVES).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setNarrative(key)}
              style={{
                padding: "10px 20px",
                borderRadius: 6,
                border: `2px solid ${narrative === key ? val.color : "#cbd5e1"}`,
                background: narrative === key ? val.color : "#fff",
                color: narrative === key ? "#fff" : COLORS.slate,
                fontFamily: "inherit",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                transition: "all .18s",
              }}
            >
              {val.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── THESIS CARD ── */}
      <div style={{ padding: "20px 40px 0" }}>
        <div style={{
          background: n.bg,
          border: `1px solid ${n.border}`,
          borderLeft: `5px solid ${n.color}`,
          borderRadius: 8,
          padding: "18px 22px",
        }}>
          <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: n.color, marginBottom: 6 }}>
            Rhetorical thesis
          </p>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, fontStyle: "italic" }}>
            "{n.thesis}"
          </p>
        </div>
      </div>

      {/* ── CHART AREA ── */}
      <div style={{ padding: "28px 40px 0" }}>
        <p style={{ fontSize: 12, letterSpacing: 2, textTransform: "uppercase", color: COLORS.muted, marginBottom: 6 }}>
          The Chart They Show You
        </p>
        <p style={{ fontSize: 13, color: "#475569", marginBottom: 20, lineHeight: 1.6 }}>
          {n.chartNote}
        </p>

        {narrative === "conservative" && (
          <>
            {/* Chart 1a: Share of taxes vs income */}
            <div style={{ marginBottom: 36 }}>
              <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
                Share of Federal Income Tax Paid vs. Share of AGI Earned — Tax Year 2022
              </p>
              <p style={{ fontSize: 11, color: COLORS.muted, marginBottom: 16 }}>
                Source: IRS Statistics of Income, Tax Foundation analysis
              </p>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={shareOfTaxesPaid} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="group" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11 }} domain={[0, 50]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="incomePct" name="Share of AGI Income" fill="#94a3b8" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="taxSharePct" name="Share of Taxes Paid" fill={COLORS.accent} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Chart 1b: Trend */}
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
                Top 1%'s Share of Federal Income Taxes Has Risen Since 2001
              </p>
              <p style={{ fontSize: 11, color: COLORS.muted, marginBottom: 16 }}>
                Source: IRS SOI Historical Data, Tax Foundation
              </p>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={taxShareOverTime}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="top1" name="Top 1% tax share" stroke={COLORS.accent} strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="bottom50" name="Bottom 50% tax share" stroke={COLORS.muted} strokeWidth={2} dot={{ r: 3 }} strokeDasharray="4 2" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {narrative === "progressive" && (
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
              Effective Tax Rates by Income Group — Federal Income Tax Alone vs. All Taxes
            </p>
            <p style={{ fontSize: 11, color: COLORS.muted, marginBottom: 16 }}>
              Sources: IRS SOI; Saez & Zucman (2019); Treasury Dept (2021); ITEP State & Local data; ProPublica IRS records analysis
            </p>
            <ResponsiveContainer width="100%" height={340}>
              <BarChart data={effectiveRates} margin={{ top: 5, right: 10, left: 0, bottom: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="group" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" interval={0} />
                <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11 }} domain={[0, 35]} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine y={14.5} stroke={COLORS.gold} strokeDasharray="5 3"
                  label={{ value: "Avg federal income tax (14.5%)", position: "insideTopRight", fontSize: 10, fill: COLORS.gold }} />
                <Bar dataKey="federalIncomeTax" name="Federal income tax only" fill="#93c5fd" radius={[3, 3, 0, 0]} />
                <Bar dataKey="withPayroll" name="+ Payroll taxes" fill={COLORS.counter} radius={[3, 3, 0, 0]} />
                <Bar dataKey="withStateLocal" name="+ State/local taxes (est.)" fill="#1e3a8a" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <p style={{ fontSize: 11, color: COLORS.muted, marginTop: 8, lineHeight: 1.5 }}>
              *Forbes 400 federal income tax rate (~8%) reflects realized income only; ProPublica analysis of actual tax records
              found top families paid ~16–22% on reported AGI. The ultra-low figure emerges when wealth accumulation
              (unrealized gains) is included as the denominator.
            </p>
          </div>
        )}
      </div>

      {/* ── MANIPULATION EXPOSED ── */}
      <div style={{ padding: "32px 40px 0" }}>
        <div style={{ borderTop: `2px solid #e2e8f0`, paddingTop: 28 }}>
          <p style={{ fontSize: 12, letterSpacing: 2, textTransform: "uppercase", color: COLORS.muted, marginBottom: 12 }}>
            How this narrative manipulates the data
          </p>
          <div style={{ display: "grid", gap: 10 }}>
            {n.manipulation.map((item, i) => (
              <div key={i} style={{
                display: "flex", gap: 12, alignItems: "flex-start",
                background: "#fff", border: "1px solid #e2e8f0",
                borderRadius: 6, padding: "12px 16px",
              }}>
                <span style={{
                  minWidth: 22, height: 22, borderRadius: "50%",
                  background: n.color, color: "#fff",
                  fontSize: 11, fontWeight: 700, fontFamily: "sans-serif",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  {i + 1}
                </span>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.65, color: "#334155" }}>{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── SCHOLARLY SYNTHESIS ── */}
      <div style={{ padding: "32px 40px 0" }}>
        <div style={{ borderTop: `2px solid #e2e8f0`, paddingTop: 28 }}>
          <p style={{ fontSize: 12, letterSpacing: 2, textTransform: "uppercase", color: COLORS.muted, marginBottom: 18 }}>
            What the scholarship actually says
          </p>

          <div style={{ display: "grid", gap: 16 }}>
            {[
              {
                title: "On who pays and how much",
                color: "#065f46",
                bg: "#f0fdf4",
                body:
                  "The IRS SOI data confirm that federal income taxes are strongly progressive: the top 1% paid 40.4% of all federal income taxes in 2022 while earning 22.4% of AGI (Tax Foundation / IRS, 2024). However, the Congressional Budget Office and Tax Policy Center consistently find that when all federal taxes are combined — including payroll taxes, which fall harder on wage earners — the system remains progressive, but less steeply so. The top 1%'s all-in effective federal rate is roughly 28–30% (U.S. Treasury, 2021).",
                cite: "IRS SOI Pub. 1304 (2022); CBO, 'The Distribution of Household Income, 2020' (2023); U.S. Treasury Dept., 'Measuring the Tax Burden on Labor and Capital Income' (2021)",
              },
              {
                title: "On the ultra-wealthy and unrealized gains",
                color: "#1e3a8a",
                bg: "#eff6ff",
                body:
                  "The critical scholarly debate concerns the Forbes 400 and similar cohorts. Saez & Zucman (2019, Quarterly Journal of Economics; and The Triumph of Injustice, Harvard University Press) calculate an all-in effective rate of roughly 23% for the 400 wealthiest Americans — lower than many upper-middle-class families. Their key argument: the wealthiest hold wealth primarily as unrealized capital gains (appreciated stock, real estate) that never appear on a tax return. ProPublica's analysis of actual IRS records corroborated that top-25-by-wealth families paid ~16% on reported AGI. A 2025 NBER study (Balkir, Saez, Yagan & Zucman) found the Forbes 400's effective rate fell from ~30% to ~24% after the 2017 TCJA.",
                cite: "Saez & Zucman, QJE (2019); Balkir, Saez, Yagan & Zucman, NBER Working Paper (2025); ProPublica, 'The Secret IRS Files' (2021)",
              },
              {
                title: "On the denominator problem",
                color: "#7c2d12",
                bg: "#fff7ed",
                body:
                  "The central methodological dispute is the denominator: what counts as 'income'? Standard IRS AGI excludes unrealized capital gains. Bourne et al. (National Tax Journal, 2018) show that the wealthy 'realize' far less of their economic income than is commonly understood — their true income is much larger than AGI suggests. Conversely, critics (Tax Foundation, Smith-Zidar-Zwick, QJE 2023) argue that allocating unrealized corporate book profits to wealthy owners as personal income introduces significant imputation uncertainty and inflates the inequality narrative. Both sides agree the IRS income concept understates wealthy income; they disagree on how much and how to impute it.",
                cite: "Bourne et al., National Tax Journal 71(2) (2018); Smith, Zidar & Zwick, QJE 138(1) (2023); Campbell, Robbins & Wylde, Univ. of Illinois Chicago (2023)",
              },
              {
                title: "On the full tax system — state, local, and payroll",
                color: "#4a044e",
                bg: "#fdf4ff",
                body:
                  "The Institute on Taxation and Economic Policy (ITEP) finds that state and local taxes are regressive: effective rates run from 11.4% for the poorest quintile down to 7.4% for the top 1%. Payroll taxes (Social Security, Medicare) apply only to wages up to a cap ($168,600 in 2024) and are not collected on capital gains at all — meaning 67.5% of Americans owe more in payroll taxes than income taxes (Center for American Progress, 2022). Piketty, Saez & Zucman's 'Distributional National Accounts' (QJE, 2018) attempt to integrate all of these layers, finding a flatter overall tax system than the federal income-tax-only picture suggests.",
                cite: "ITEP, 'Who Pays?' (6th ed., 2018); Center for American Progress (2022); Piketty, Saez & Zucman, QJE 133(2) (2018)",
              },
              {
                title: "Bottom line: what the data actually show",
                color: "#374151",
                bg: COLORS.highlight,
                body:
                  "Both partisan narratives are built on real numbers — they're just real numbers chosen to tell one side of a complex story. Fact: the federal income tax system is progressive, and the top 1% do pay a large share in absolute and relative terms. Also fact: the ultra-wealthy often face lower effective rates than upper-middle-class earners once you account for how their wealth compounds tax-free as unrealized gains. The scholarly consensus is that the full tax system (federal + state + local) is modestly progressive across most of the distribution, but less so — or even regressive — at the very top when wealth accumulation is counted as income. Neither 'they pay everything' nor 'they pay nothing' is accurate.",
                cite: "",
              },
            ].map((card, i) => (
              <div key={i} style={{
                background: card.bg,
                borderLeft: `4px solid ${card.color}`,
                borderRadius: 8, padding: "16px 20px",
              }}>
                <p style={{ fontWeight: 700, fontSize: 14, color: card.color, margin: "0 0 8px", fontFamily: "sans-serif" }}>
                  {card.title}
                </p>
                <p style={{ fontSize: 13, lineHeight: 1.75, margin: "0 0 8px", color: "#1e293b" }}>{card.body}</p>
                {card.cite && (
                  <p style={{ fontSize: 11, color: COLORS.muted, margin: 0, fontStyle: "italic" }}>
                    📚 {card.cite}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── DATA SOURCES ── */}
      <div style={{ padding: "28px 40px 0" }}>
        <button
          onClick={() => setShowSources(!showSources)}
          style={{
            background: "none", border: `1px solid #cbd5e1`,
            borderRadius: 6, padding: "8px 16px",
            fontFamily: "inherit", fontSize: 12, cursor: "pointer",
            color: COLORS.slate, letterSpacing: 1,
          }}
        >
          {showSources ? "▲ Hide" : "▼ Show"} primary data sources
        </button>
        {showSources && (
          <div style={{
            marginTop: 12, background: "#fff", border: "1px solid #e2e8f0",
            borderRadius: 8, padding: "16px 20px",
            fontSize: 12, lineHeight: 1.9, color: "#475569",
          }}>
            <p style={{ margin: 0 }}>
              <strong>IRS Statistics of Income (SOI)</strong> — Publication 1304, Individual Income Tax Returns Complete Report, TY 2022.
              <a href="https://www.irs.gov/statistics/soi-tax-stats-individual-income-tax-rates-and-tax-shares"
                style={{ color: COLORS.counter, marginLeft: 6 }} target="_blank" rel="noreferrer">
                irs.gov/statistics
              </a>
              <br />
              <strong>Tax Foundation</strong> — "Summary of the Latest Federal Income Tax Data, TY 2022" (Nov. 2024); "Who Pays Federal Income Taxes, TY 2023" (Apr. 2026).
              <br />
              <strong>Congressional Budget Office</strong> — "The Distribution of Household Income, 2020" (Nov. 2023).
              <br />
              <strong>U.S. Treasury Dept.</strong> — "Measuring the Tax Burden on Labor and Capital Income" (2021).
              <br />
              <strong>Saez & Zucman</strong> — <em>The Triumph of Injustice</em> (W. W. Norton, 2019); "Distributional National Accounts," <em>QJE</em> 133(2) (2018).
              <br />
              <strong>Balkir, Saez, Yagan & Zucman</strong> — NBER Working Paper on Forbes 400 ETRs (2025).
              <br />
              <strong>Bourne et al.</strong> — "More Than They Realize: The Income of the Wealthy," <em>National Tax Journal</em> 71(2) (2018).
              <br />
              <strong>Smith, Zidar & Zwick</strong> — "Top Wealth in America: New Estimates under Heterogeneous Returns," <em>QJE</em> 138(1) (2023).
              <br />
              <strong>ITEP</strong> — <em>Who Pays? A Distributional Analysis of the Tax Systems in All 50 States</em>, 6th ed. (2018).
              <br />
              <strong>Center for American Progress</strong> — "5 Little-Known Facts About Taxes and Inequality in America" (Aug. 2022).
              <br />
              <strong>ProPublica</strong> — "The Secret IRS Files" (2021) — analysis of actual IRS tax records of wealthiest Americans.
            </p>
          </div>
        )}
      </div>

      <div style={{ padding: "36px 40px 0" }}>
        <p style={{ fontSize: 11, color: COLORS.muted, fontStyle: "italic", lineHeight: 1.7 }}>
          Note on data: Charts reflect 2022 IRS SOI figures as reported/analyzed by Tax Foundation, with effective rate estimates
          from CBO, Treasury, and Saez-Zucman distributional accounts. Forbes 400 figure is an estimate; actual rates depend
          heavily on how income is defined. All figures reflect federal taxes unless otherwise labeled.
        </p>
      </div>

    </div>
  );
}
