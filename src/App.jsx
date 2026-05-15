import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, ArrowRight, ArrowLeft, Mail, CalendarCheck, Download } from "lucide-react";
import jsPDF from "jspdf";
import aegisLogoUrl from "./assets/aegis-logo.png";

const BRAND = {
  primary: "#FAA224",
  primaryDark: "#D88411",
  cream: "#F8F6EC",
  white: "#FFFEFA",
  black: "#00060F",
  panel: "#0B111B",
  border: "#2A3442",
  muted: "#C8C4B8",
};

const questions = [
  {
    id: "proactivedefense",
    category: "Proactive Defense",
    question: "Is your dealership’s security posture built on a hope-and-patch model, or is there a 24/7 eyes-on-glass partnership hunting for threats before they hit your floor?",
    answers: [
      { label: "We have antivirus and wait for an alert to tell us something is wrong-usually after the damage is done.", value: 0 },
      { label: "We have an IT person who checks logs during business hours, but we are effectively dark on nights and weekends.", value: 5 },
      { label: "We have a 24/7 Managed SOC that neutralizes threats in real-time, even at 3:00 AM.", value: 10 },
    ],
  },
  {
    id: "compliance",
    category: "Liability & Compliance",
    question: "In the event of a state or federal audit, can your current IT setup provide a Paper Trail of Protection, or are you personally liable for non-compliance?",
    answers: [
      { label: "We haven’t conducted a formal audit recently and rely on basic settings to stay afloat.", value: 0 },
      { label: "We think we are compliant, but we lack the third-party validation and documentation required for a true defense.", value: 5 },
      { label: "Our Managed Service Partner provides continuous compliance monitoring and documented proof of FTC Safeguards.", value: 10 },
    ],
  },
  {
    id: "shadowit",
    category: "Shadow IT Risk",
    question: "How much Shadow IT is running in your dealership-employees using unmanaged devices or personal apps that bypass your security perimeter?",
    answers: [
      { label: "We have no visibility into what devices or apps staff are using to handle customer PII.", value: 0 },
      { label: "We have an Acceptable Use Policy on paper, but no technical way to enforce or monitor it.", value: 5 },
      { label: "We utilize Managed Endpoint Protection that blocks unauthorized apps and secures every device on our network.", value: 10 },
    ],
  },
  {
    id: "businesscontinuity",
    category: "Business Continuity",
    question: "If ransomware encrypted your DMS and customer files today, how confident are you that your Managed Backups are actually immutable and recoverable?",
    answers: [
      { label: "We back up to a local drive or basic cloud; we haven't performed a full bare-metal restore test in over a year.", value: 0 },
      { label: "We have daily backups, but they are on the same network and could be compromised by the same attack.", value: 5 },
      { label: "Our partner maintains air-gapped, immutable backups with a guaranteed 4-hour recovery time objective.", value: 10 },
    ],
  },
  {
    id: "strategicalignment",
    category: "Strategic Alignment",
    question: "Does your IT provider act as a Repairman who fixes what’s broken, or a Strategic Partner who aligns your technology with your 2026 revenue goals?",
    answers: [
      { label: "We only hear from IT when something doesn't work; tech is a cost center, not a strategy.", value: 0 },
      { label: "They keep the lights on, but we don't have a roadmap for future growth or digital transformation.", value: 5 },
      { label: "We have quarterly vCISO meetings to align our security and technology stack with business expansion.", value: 10 },
    ],
  },
  {
    id: "humanfirewall",
    category: "Employee Human Firewall",
    question: "What is the catch rate of your employees when a sophisticated phishing email hits their inbox-is it your strongest link or your weakest?",
    answers: [
      { label: "We don't provide formal security awareness training; we rely on staff to be careful.", value: 0 },
      { label: "We do a yearly training video, but no active testing or real-world simulation.", value: 5 },
      { label: "Our partner runs monthly automated phishing simulations and continuous micro-training for all staff.", value: 10 },
    ],
  },
  {
    id: "tco",
    category: "Total Cost of Ownership",
    question: "Are you overpaying for technical debt by managing multiple vendors and aging hardware, or have you consolidated into a predictable Managed Services model?",
    answers: [
      { label: "We manage 5+ different tech vendors and frequently deal with finger-pointing when systems fail.", value: 0 },
      { label: "We are trying to slim down our vendors, but still manage most of the day-to-day headaches internally.", value: 5 },
      { label: "We have one Single Point of Accountability with a flat, predictable monthly investment that covers everything.", value: 10 },
    ],
  },
];

const levels = [
  {
    min: 0,
    max: 30,
    label: "Operational Redline",
    summary: "Your dealership is currently vulnerable to operational slowdowns, cybersecurity exposure, revenue leakage, and customer experience breakdowns.",
    colorClass: "level-red",
    bulletClass: "bullet-red",
    recommendations: [
      "Modernize dealership infrastructure and eliminate manual bottlenecks.",
      "Implement cybersecurity protections including MFA, backups, and monitoring.",
      "Reduce operational drag inside service, inventory, and lead response workflows.",
    ],
  },
  {
    min: 31,
    max: 50,
    label: "At Risk",
    summary: "Your operation has foundational systems in place, but inconsistent workflows and delayed processes are limiting scalability and profitability.",
    colorClass: "level-orange",
    bulletClass: "bullet-orange",
    recommendations: [
      "Improve dealership-wide workflow integration.",
      "Accelerate lead response and customer communication automation.",
      "Strengthen business continuity and operational visibility.",
    ],
  },
  {
    min: 51,
    max: 70,
    label: "Competitive",
    summary: "Your dealership is operating more efficiently than many competitors, but operational friction still exists in key revenue-driving departments.",
    colorClass: "level-yellow",
    bulletClass: "bullet-yellow",
    recommendations: [
      "Expand automation into fixed ops and inventory management.",
      "Improve real-time reporting and cross-department visibility.",
      "Reduce manual approvals and process delays.",
    ],
  },
  {
    min: 71,
    max: 85,
    label: "High Performance",
    summary: "Your dealership has strong operational systems and customer workflows in place with only minor scalability and automation gaps remaining.",
    colorClass: "level-brand",
    bulletClass: "bullet-brand",
    recommendations: [
      "Continue optimizing service throughput and lead automation.",
      "Leverage AI-driven reporting and customer engagement.",
      "Strengthen predictive analytics and operational forecasting.",
    ],
  },
  {
    min: 86,
    max: 100,
    label: "Industry Leader",
    summary: "Your dealership is operating with enterprise-grade operational maturity, automation, cybersecurity, and customer engagement systems.",
    colorClass: "level-brand",
    bulletClass: "bullet-brand",
    recommendations: [
      "Maintain operational excellence with continuous optimization.",
      "Use technology maturity as a competitive differentiator.",
      "Expand AI and automation initiatives across the organization.",
    ],
  },
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getLevel(score) {
  return levels.find((level) => score >= level.min && score <= level.max) || levels[0];
}

function getCategoryScores(answers) {
  return questions.reduce((scores, question) => {
    const existing = scores[question.category] || { earned: 0, total: 0 };
    return {
      ...scores,
      [question.category]: {
        earned: existing.earned + (answers[question.id] ?? 0),
        total: existing.total + 10,
      },
    };
  }, {});
}

function getCategoryRanking(answers, direction) {
  const categoryScores = getCategoryScores(answers);
  const sorted = Object.entries(categoryScores)
    .map(([category, values]) => ({
      category,
      pct: values.total > 0 ? Math.round((values.earned / values.total) * 100) : 0,
    }))
    .sort((a, b) => (direction === "desc" ? b.pct - a.pct : a.pct - b.pct));

  return sorted[0] || { category: "Not enough data", pct: 0 };
}

function AppButton({ children, className = "", variant = "primary", disabled = false, type = "button", ...props }) {
  return (
    <button type={type} className={`btn btn-${variant} ${className}`.trim()} disabled={disabled} {...props}>
      {children}
    </button>
  );
}

function Gauge({ score }) {
  const centerX = 220;
  const centerY = 220;
  const outerRadius = 170;
  const innerRadius = 112;
  const needleLength = 142;
  const needleBaseWidth = 22;
  const safeScore = clamp(Number.isFinite(score) ? score : 0, 0, 100);
  const needleAngle = 180 - safeScore * 1.8;

  const segments = [
    { color: "#ff2d2d", start: 180, end: 144 },
    { color: "#ff8617", start: 140, end: 105 },
    { color: "#FFC40C", start: 101, end: 79 },
    { color: "#C0FF00", start: 75, end: 36 },
    { color: "#32CD32", start: 32, end: 0 },
  ];

  const pointOnCircle = (angleInDegrees, radius) => {
    const radians = (Math.PI / 180) * angleInDegrees;
    return {
      x: centerX + radius * Math.cos(radians),
      y: centerY - radius * Math.sin(radians),
    };
  };

  const segmentPath = (startDeg, endDeg) => {
    const outerStart = pointOnCircle(startDeg, outerRadius);
    const outerEnd = pointOnCircle(endDeg, outerRadius);
    const innerStart = pointOnCircle(startDeg, innerRadius);
    const innerEnd = pointOnCircle(endDeg, innerRadius);
    const largeArcFlag = Math.abs(startDeg - endDeg) > 180 ? 1 : 0;

    return [
      `M ${outerStart.x} ${outerStart.y}`,
      `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${outerEnd.x} ${outerEnd.y}`,
      `L ${innerEnd.x} ${innerEnd.y}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${innerStart.x} ${innerStart.y}`,
      "Z",
    ].join(" ");
  };

  const needlePoints = (angleInDegrees) => {
    const radians = (Math.PI / 180) * angleInDegrees;
    const directionX = Math.cos(radians);
    const directionY = -Math.sin(radians);
    const perpendicularX = -directionY;
    const perpendicularY = directionX;
    const halfBase = needleBaseWidth / 2;
    const tipX = centerX + directionX * needleLength;
    const tipY = centerY + directionY * needleLength;
    const leftX = centerX + perpendicularX * halfBase;
    const leftY = centerY + perpendicularY * halfBase;
    const rightX = centerX - perpendicularX * halfBase;
    const rightY = centerY - perpendicularY * halfBase;

    return `${leftX},${leftY} ${tipX},${tipY} ${rightX},${rightY}`;
  };

  return (
    <div className="gauge-wrap">
      <svg viewBox="0 0 440 300" className="gauge-svg" role="img" aria-label={`Operational maturity gauge score ${safeScore} out of 100`}>
        <defs>
          <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="8" stdDeviation="8" floodOpacity="0.35" />
          </filter>
        </defs>

        {segments.map((segment) => (
          <path key={`${segment.start}-${segment.end}`} d={segmentPath(segment.start, segment.end)} fill={segment.color} filter="url(#softShadow)" />
        ))}

        <motion.polygon points={needlePoints(needleAngle)} fill={BRAND.white} initial={{ opacity: 0.72 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} />

        <circle cx={centerX} cy={centerY} r="27" fill={BRAND.white} />
        <circle cx={centerX} cy={centerY} r="16" fill={BRAND.black} />
      </svg>
    </div>
  );
}

function AssessmentStyles() {
  return (
    <style>{`
      * { box-sizing: border-box; }
      body { margin: 0; background: ${BRAND.black}; }
      button, input { font: inherit; }
      .app-shell { min-height: 100vh; background: radial-gradient(circle at top left, rgba(250, 162, 36, 0.18), transparent 34%), ${BRAND.black}; color: ${BRAND.white}; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
      .page-wrap { width: 100%; max-width: 1180px; min-height: 100vh; margin: 0 auto; padding: 40px 20px; display: flex; align-items: center; }
      .assessment-card { width: 100%; overflow: hidden; border: 1px solid ${BRAND.border}; border-radius: 32px; background: ${BRAND.panel}; box-shadow: 0 28px 90px rgba(0, 0, 0, 0.45); }
      .assessment-grid { display: grid; min-height: 720px; grid-template-columns: minmax(320px, 0.9fr) minmax(0, 1.1fr); }
      .sidebar { display: flex; flex-direction: column; justify-content: space-between; gap: 32px; padding: 36px; border-right: 1px solid rgba(255, 254, 250, 0.1); background: linear-gradient(145deg, ${BRAND.black}, #0b111b 58%, #14110b); }
      .brand-pill { display: inline-flex; align-items: center; gap: 8px; width: fit-content; margin-bottom: 32px; padding: 9px 14px; border: 1px solid rgba(255, 254, 250, 0.12); border-radius: 999px; color: ${BRAND.cream}; background: rgba(255, 254, 250, 0.06); font-size: 14px; }
      .brand-pill svg { color: ${BRAND.primary}; }
      h1, h2, h3, p { margin-top: 0; }
      h1 { margin-bottom: 16px; font-size: clamp(30px, 4vw, 42px); line-height: 1.05; letter-spacing: -0.04em; }
      .sidebar p, .lede { color: ${BRAND.muted}; line-height: 1.7; }
      .gauge-card, .feature-card, .result-card, .recommend-card { border: 1px solid rgba(255, 254, 250, 0.1); background: rgba(255, 254, 250, 0.045); }
      .gauge-card { padding: 22px; border-radius: 28px; }
      .gauge-wrap { width: 100%; max-width: 520px; margin: 0 auto; }
      .gauge-svg { display: block; width: 100%; height: auto; filter: drop-shadow(0 20px 34px rgba(0, 0, 0, 0.42)); }
      .gauge-caption { margin-top: 4px; text-align: center; color: rgba(255, 254, 250, 0.58); font-size: 14px; }
      .content-panel { display: flex; align-items: center; padding: 42px; }
      .panel-inner { width: 100%; }
      .eyebrow { margin-bottom: 16px; color: ${BRAND.primary}; font-size: 13px; font-weight: 700; letter-spacing: 0.24em; text-transform: uppercase; }
      .content-panel h2 { margin-bottom: 20px; color: ${BRAND.white}; font-size: clamp(32px, 4vw, 52px); line-height: 1.04; letter-spacing: -0.045em; }
      .feature-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 34px 0; }
      .feature-card { padding: 18px; border-radius: 20px; color: ${BRAND.cream}; font-size: 14px; }
      .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 46px; padding: 12px 22px; border: 0; border-radius: 999px; cursor: pointer; font-weight: 700; transition: transform 160ms ease, background 160ms ease, border-color 160ms ease, opacity 160ms ease; }
      .btn:hover:not(:disabled) { transform: translateY(-1px); }
      .btn:disabled { cursor: not-allowed; opacity: 0.45; }
      .btn-primary { background: ${BRAND.primary}; color: ${BRAND.black}; }
      .btn-primary:hover:not(:disabled) { background: #ffb84d; }
      .btn-outline { border: 1px solid rgba(255, 254, 250, 0.16); background: transparent; color: ${BRAND.white}; }
      .btn-outline:hover:not(:disabled), .btn-ghost:hover:not(:disabled) { background: rgba(255, 254, 250, 0.09); }
      .btn-ghost { background: transparent; color: ${BRAND.cream}; }
      .progress-row { display: flex; justify-content: space-between; margin-bottom: 12px; color: rgba(255, 254, 250, 0.62); font-size: 14px; }
      .progress-track { height: 8px; margin-bottom: 34px; overflow: hidden; border-radius: 999px; background: rgba(255, 254, 250, 0.12); }
      .progress-fill { height: 100%; border-radius: inherit; background: ${BRAND.primary}; }
      .answers-grid { display: grid; gap: 14px; margin-top: 30px; }
      .answer-card { width: 100%; padding: 18px 20px; border: 1px solid rgba(255, 254, 250, 0.12); border-radius: 20px; background: rgba(255, 254, 250, 0.04); color: ${BRAND.white}; text-align: left; line-height: 1.55; cursor: pointer; transition: border-color 160ms ease, background 160ms ease, transform 160ms ease; }
      .answer-card:hover { border-color: rgba(250, 162, 36, 0.55); transform: translateY(-1px); }
      .answer-selected { border-color: ${BRAND.primary}; background: rgba(250, 162, 36, 0.12); }
      .nav-row, .result-actions { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 32px; }
      .lead-form { display: grid; gap: 14px; margin-top: 30px; }
      .lead-form input { width: 100%; padding: 15px 18px; border: 1px solid rgba(255, 254, 250, 0.14); border-radius: 18px; outline: none; background: rgba(255, 254, 250, 0.055); color: ${BRAND.white}; }
      .lead-form input:focus { border-color: ${BRAND.primary}; }
      .skip-link { margin-top: 18px; border: 0; background: transparent; color: rgba(255, 254, 250, 0.48); text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
      .score-row { display: flex; align-items: flex-end; gap: 20px; margin-bottom: 18px; }
      .score-row h2 { margin: 0; color: ${BRAND.white}; font-size: 76px; line-height: 0.9; }
      .level-label { font-size: 25px; font-weight: 800; }
      .level-red { color: #ff5a5a; }
      .level-orange { color: #ff9b3d; }
      .level-yellow { color: #ffd447; }
      .level-brand { color: ${BRAND.primary}; }
      .muted { color: rgba(255, 254, 250, 0.55); }
      .result-summary { max-width: 680px; }
      .result-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin-top: 28px; }
      .result-card { padding: 20px; border-radius: 22px; }
      .result-card strong { display: block; margin-top: 6px; font-size: 18px; }
      .recommend-card { margin-top: 24px; padding: 24px; border-radius: 24px; }
      .recommend-card h3 { margin-bottom: 16px; font-size: 20px; }
      .recommend-card ul { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
      .recommend-card li { display: flex; gap: 12px; color: ${BRAND.cream}; line-height: 1.55; }
      .bullet { width: 9px; height: 9px; margin-top: 8px; flex: 0 0 auto; border-radius: 999px; }
      .bullet-red { background: #ff5a5a; }
      .bullet-orange { background: #ff9b3d; }
      .bullet-yellow { background: #ffd447; }
      .bullet-brand { background: ${BRAND.primary}; }
      /* ── Tablet ── */
      @media (max-width: 900px) {
        .page-wrap { padding: 20px; align-items: flex-start; }
        .assessment-card { border-radius: 24px; }
        .assessment-grid { grid-template-columns: 1fr; min-height: auto; }
        .sidebar { border-right: 0; border-bottom: 1px solid rgba(255, 254, 250, 0.1); padding: 28px; gap: 24px; }
        .content-panel { padding: 28px; }
        .feature-grid { grid-template-columns: repeat(3, 1fr); }
        .result-grid { grid-template-columns: 1fr 1fr; }
        .gauge-wrap { max-width: 360px; }
        h1 { font-size: clamp(26px, 3.5vw, 36px); }
        .content-panel h2 { font-size: clamp(26px, 3.5vw, 40px); }
        .score-row h2 { font-size: 60px; }
        .level-label { font-size: 22px; }
        .result-actions { flex-direction: column; }
        .result-actions .btn { width: 100%; }
      }

      /* ── Mobile ── */
      @media (max-width: 600px) {
        .page-wrap { padding: 12px; min-height: auto; }
        .assessment-card { border-radius: 18px; box-shadow: 0 16px 50px rgba(0, 0, 0, 0.4); }
        .assessment-grid { min-height: auto; }
        .sidebar { padding: 22px 18px; gap: 18px; }
        .brand-pill { margin-bottom: 18px; padding: 7px 12px; font-size: 13px; }
        h1 { font-size: 24px; margin-bottom: 10px; }
        .sidebar p { font-size: 14px; line-height: 1.55; }
        .gauge-card { padding: 14px; border-radius: 20px; }
        .gauge-wrap { max-width: 280px; }
        .content-panel { padding: 20px 18px; }
        .content-panel h2 { font-size: 22px; margin-bottom: 14px; line-height: 1.15; }
        .eyebrow { font-size: 11px; margin-bottom: 10px; letter-spacing: 0.18em; }
        .lede { font-size: 14px; line-height: 1.55; }
        .feature-grid { grid-template-columns: 1fr; gap: 8px; margin: 20px 0; }
        .feature-card { padding: 14px; border-radius: 14px; font-size: 13px; }
        .btn { min-height: 44px; padding: 11px 18px; font-size: 14px; border-radius: 16px; }
        .progress-row { font-size: 12px; margin-bottom: 8px; }
        .progress-track { height: 6px; margin-bottom: 22px; }
        .answer-card { padding: 14px 16px; border-radius: 14px; font-size: 14px; line-height: 1.45; }
        .answers-grid { gap: 10px; margin-top: 20px; }
        .nav-row { margin-top: 22px; }
        .lead-form { gap: 10px; margin-top: 20px; }
        .lead-form input { padding: 13px 16px; border-radius: 14px; font-size: 15px; }
        .score-row { gap: 14px; margin-bottom: 14px; }
        .score-row h2 { font-size: 52px; }
        .level-label { font-size: 18px; }
        .result-grid { grid-template-columns: 1fr; gap: 10px; margin-top: 18px; }
        .result-card { padding: 16px; border-radius: 16px; }
        .result-card strong { font-size: 16px; }
        .recommend-card { margin-top: 18px; padding: 18px; border-radius: 18px; }
        .recommend-card h3 { font-size: 17px; margin-bottom: 12px; }
        .recommend-card li { font-size: 14px; gap: 10px; }
        .result-actions { flex-direction: column; gap: 10px; margin-top: 22px; }
        .result-actions .btn { width: 100%; justify-content: center; }
        .skip-link { font-size: 13px; margin-top: 14px; }
      }

      /* ── Small phones ── */
      @media (max-width: 420px) {
        .page-wrap { padding: 8px; }
        .assessment-card { border-radius: 14px; }
        .sidebar { padding: 18px 14px; }
        .brand-pill { font-size: 12px; padding: 6px 10px; }
        h1 { font-size: 21px; }
        .content-panel { padding: 16px 14px; }
        .content-panel h2 { font-size: 19px; }
        .score-row h2 { font-size: 44px; }
        .level-label { font-size: 16px; }
        .gauge-wrap { max-width: 220px; }
        .gauge-card { padding: 10px; }
        .btn { font-size: 13px; min-height: 42px; padding: 10px 14px; }
        .answer-card { padding: 12px 14px; font-size: 13px; }
      }
    `}</style>
  );
}

export default function App() {
  const [step, setStep] = useState("intro");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [lead, setLead] = useState({ name: "", email: "", company: "" });

  const rawScore = Object.values(answers).reduce((sum, value) => sum + value, 0);
  const score = Math.round((rawScore / (questions.length * 10)) * 100);
  const level = getLevel(score);
  const activeQuestion = questions[current];
  const progress = Math.round(((current + 1) / questions.length) * 100);
  const strongestCategory = useMemo(() => getCategoryRanking(answers, "desc"), [answers]);
  const weakestCategory = useMemo(() => getCategoryRanking(answers, "asc"), [answers]);

  const chooseAnswer = (value) => {
    setAnswers((prev) => ({ ...prev, [activeQuestion.id]: value }));
  };

  const next = () => {
    if (current < questions.length - 1) {
      setCurrent((value) => value + 1);
      return;
    }
    setStep("lead");
  };

  const back = () => {
    if (current > 0) {
      setCurrent((value) => value - 1);
      return;
    }
    setStep("intro");
  };

  const submitLead = async (event) => {
    event.preventDefault();
    const payload = { ...lead, score, level: level.label, answers };
    setStep("results");

    // Send lead data to email endpoint in the background
    try {
      await fetch("/api/submit-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.warn("Lead submission failed:", err);
    }
  };

  const downloadReport = async () => {
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "letter" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 48;
    const contentWidth = pageWidth - margin * 2;
    const today = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

    const addWrappedText = (text, x, y, options = {}) => {
      const { fontSize = 11, color = BRAND.black, lineHeight = 16, maxWidth = contentWidth } = options;
      doc.setFontSize(fontSize);
      doc.setTextColor(color);
      const lines = doc.splitTextToSize(text, maxWidth);
      doc.text(lines, x, y);
      return y + lines.length * lineHeight;
    };

    // Load logo image as base64 for PDF embedding
    let logoBase64 = null;
    try {
      const response = await fetch(aegisLogoUrl);
      const blob = await response.blob();
      logoBase64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
    } catch (e) {
      console.warn("Could not load logo for PDF:", e);
    }

    doc.setFillColor(BRAND.black);
    doc.rect(0, 0, pageWidth, 150, "F");

    // Add logo image in place of the hard-coded "AEGIS IT" text pill
    if (logoBase64) {
      // Original image is 960x482; scale to fit nicely in the header
      const logoHeight = 40;
      const logoWidth = logoHeight * (960 / 482);
      doc.addImage(logoBase64, "PNG", margin, 30, logoWidth, logoHeight);
    } else {
      // Fallback: render text if image failed to load
      doc.setFillColor(BRAND.primary);
      doc.roundedRect(margin, 38, 126, 30, 15, 15, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(BRAND.black);
      doc.text("AEGIS IT", margin + 22, 58);
    }
    doc.setFontSize(24);
    doc.setTextColor(BRAND.white);
    doc.text("Automotive Operational Excellence Report", margin, 102);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(BRAND.cream);
    doc.text(`Generated ${today}`, margin, 126);

    let y = 190;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(46);
    doc.setTextColor(BRAND.primary);
    doc.text(String(score), margin, y);
    doc.setFontSize(14);
    doc.setTextColor(BRAND.black);
    doc.text("/100", margin + 68, y - 5);
    doc.setFontSize(20);
    doc.text(level.label, margin + 130, y - 8);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor("#5B6470");
    doc.text(`Company: ${lead.company || "Not provided"}`, margin + 130, y + 14);

    y += 48;
    doc.setDrawColor(BRAND.primary);
    doc.setLineWidth(3);
    doc.line(margin, y, margin + contentWidth, y);

    y += 34;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(BRAND.black);
    doc.text("Executive Summary", margin, y);
    y += 24;
    doc.setFont("helvetica", "normal");
    y = addWrappedText(level.summary, margin, y, { fontSize: 11, lineHeight: 16 });

    y += 22;
    doc.setFillColor(BRAND.cream);
    doc.roundedRect(margin, y, contentWidth, 92, 12, 12, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(BRAND.black);
    doc.text("Strongest Area", margin + 22, y + 30);
    doc.text("Highest-Priority Gap", margin + contentWidth / 2 + 12, y + 30);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.text(strongestCategory.category, margin + 22, y + 56);
    doc.text(weakestCategory.category, margin + contentWidth / 2 + 12, y + 56);

    y += 132;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(BRAND.black);
    doc.text("Recommended Next Steps", margin, y);
    y += 26;

    level.recommendations.forEach((recommendation) => {
      doc.setFillColor(BRAND.primary);
      doc.circle(margin + 5, y - 4, 3, "F");
      y = addWrappedText(recommendation, margin + 18, y, { fontSize: 11, lineHeight: 16, maxWidth: contentWidth - 18 });
      y += 8;
    });

    y += 18;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(BRAND.black);
    doc.text("Assessment Responses", margin, y);
    y += 24;

    questions.forEach((question, index) => {
      if (y > pageHeight - 110) {
        doc.addPage();
        y = 58;
      }

      const selectedValue = answers[question.id];
      const selectedAnswer = question.answers.find((answer) => answer.value === selectedValue);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(BRAND.primaryDark);
      doc.text(`${index + 1}. ${question.category}`, margin, y);
      y += 16;
      doc.setFont("helvetica", "normal");
      y = addWrappedText(selectedAnswer?.label || "No answer selected", margin, y, { fontSize: 9.5, lineHeight: 14 });
      y += 12;
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      doc.setPage(page);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor("#777777");
      doc.text("Aegis IT Solutions | Automotive Operational Excellence Assessment", margin, pageHeight - 32);
      doc.text(`Page ${page} of ${pageCount}`, pageWidth - margin - 62, pageHeight - 32);
    }

    doc.save("aegis-automotive-operational-excellence-report.pdf");
  };

  const resetAssessment = () => {
    setStep("intro");
    setCurrent(0);
    setAnswers({});
    setLead({ name: "", email: "", company: "" });
  };

  return (
    <>
      <AssessmentStyles />
      <main className="app-shell">
        <div className="page-wrap">
          <div className="assessment-card">
            <div className="assessment-grid">
              <aside className="sidebar">
                <div>
                  <div className="brand-pill">
                    <ShieldCheck size={16} />
                    Aegis IT Solutions
                  </div>
                  <h1>Automotive Digital Readiness Assessment</h1>
                  <p>Answer 7 strategic questions to benchmark your automotive business technology maturity and operational readiness.</p>
                </div>
                <div className="gauge-card">
                  <Gauge score={step === "results" ? score : 0} />
                  <div className="gauge-caption">{step === "results" ? `${score}/100 · ${level.label}` : "Your result reveals at the end"}</div>
                </div>
              </aside>

              <section className="content-panel">
                <AnimatePresence mode="wait">
                  {step === "intro" && (
                    <motion.div key="intro" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} className="panel-inner">
                      <p className="eyebrow">2-minute assessment</p>
                      <h2>Are you one breach away from a total dealership shutdown?</h2>
                      <p className="lede">This assessment benchmarks your dealership or automotive operation across technology, cybersecurity, customer experience, infrastructure, and operational efficiency.</p>
                      <div className="feature-grid">
                        {["7 strategic questions", "Instant score", "Actionable recommendations"].map((item) => (
                          <div key={item} className="feature-card">{item}</div>
                        ))}
                      </div>
                      <AppButton onClick={() => setStep("questions")}>
                        Start assessment <ArrowRight size={16} />
                      </AppButton>
                    </motion.div>
                  )}

                  {step === "questions" && (
                    <motion.div key={`question-${current}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="panel-inner">
                      <div className="progress-row">
                        <span>Question {current + 1} of {questions.length}</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="progress-track">
                        <motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${progress}%` }} />
                      </div>
                      <p className="eyebrow">{activeQuestion.category}</p>
                      <h2>{activeQuestion.question}</h2>
                      <div className="answers-grid">
                        {activeQuestion.answers.map((answer) => {
                          const selected = answers[activeQuestion.id] === answer.value;
                          return (
                            <button key={answer.label} type="button" onClick={() => chooseAnswer(answer.value)} className={`answer-card ${selected ? "answer-selected" : ""}`}>
                              {answer.label}
                            </button>
                          );
                        })}
                      </div>
                      <div className="nav-row">
                        <AppButton variant="ghost" onClick={back}>
                          <ArrowLeft size={16} /> Back
                        </AppButton>
                        <AppButton disabled={answers[activeQuestion.id] === undefined} onClick={next}>
                          {current === questions.length - 1 ? "Reveal score" : "Next"} <ArrowRight size={16} />
                        </AppButton>
                      </div>
                    </motion.div>
                  )}

                  {step === "lead" && (
                    <motion.div key="lead" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} className="panel-inner">
                      <p className="eyebrow">Your score is ready</p>
                      <h2>Where should we send your assessment summary?</h2>
                      <p className="lede">Enter your information to reveal your maturity level and recommended next steps.</p>
                      <form onSubmit={submitLead} className="lead-form">
                        <input required placeholder="Full name" value={lead.name} onChange={(event) => setLead((prev) => ({ ...prev, name: event.target.value }))} />
                        <input required type="email" placeholder="Work email" value={lead.email} onChange={(event) => setLead((prev) => ({ ...prev, email: event.target.value }))} />
                        <input required placeholder="Company" value={lead.company} onChange={(event) => setLead((prev) => ({ ...prev, company: event.target.value }))} />
                        <AppButton type="submit">
                          Reveal my score <Mail size={16} />
                        </AppButton>
                      </form>
                      <button type="button" onClick={() => setStep("results")} className="skip-link">Skip lead capture for preview</button>
                    </motion.div>
                  )}

                  {step === "results" && (
                    <motion.div key="results" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} className="panel-inner">
                      <p className="eyebrow">Assessment result</p>
                      <div className="score-row">
                        <h2>{score}</h2>
                        <div>
                          <div className={`level-label ${level.colorClass}`}>{level.label}</div>
                          <div className="muted">out of 100</div>
                        </div>
                      </div>
                      <p className="lede result-summary">{level.summary}</p>
                      <div className="result-grid">
                        <div className="result-card">
                          <div className="muted">Strongest area</div>
                          <strong>{strongestCategory.category}</strong>
                        </div>
                        <div className="result-card">
                          <div className="muted">Highest-priority gap</div>
                          <strong>{weakestCategory.category}</strong>
                        </div>
                      </div>
                      <div className="recommend-card">
                        <h3>Recommended next steps</h3>
                        <ul>
                          {level.recommendations.map((recommendation) => (
                            <li key={recommendation}>
                              <span className={`bullet ${level.bulletClass}`} />
                              <span>{recommendation}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="result-actions">
                        <AppButton onClick={() => window.open("https://aegisitsolutions.net/contact/", "_blank", "noopener,noreferrer")}>
                          Book an automotive technology consultation <CalendarCheck size={16} />
                        </AppButton>
                        <AppButton onClick={downloadReport} variant="outline">
                          Download report <Download size={16} />
                        </AppButton>
                        <AppButton variant="ghost" onClick={resetAssessment}>Retake assessment</AppButton>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
