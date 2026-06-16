import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BriefcaseBusiness,
  CircleAlert,
  LineChart,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';

const tierOptions = [
  { value: 'Tier 1', label: 'Tier 1', bonus: 14 },
  { value: 'Tier 2', label: 'Tier 2', bonus: 8 },
  { value: 'Tier 3', label: 'Tier 3', bonus: 2 },
];

const skillOptions = [
  {
    value: 'frontend',
    label: 'Frontend Development',
    bonus: 10,
    salary: '₹4–8 LPA',
    explanation: 'Strong UI skills help in product companies, but deeper backend exposure can widen opportunities.',
    suggestions: [
      { title: 'Learn backend dev', xp: 10 },
      { title: 'Build 2 projects', xp: 15 },
    ],
  },
  {
    value: 'backend',
    label: 'Backend Development',
    bonus: 14,
    salary: '₹6–10 LPA',
    explanation: 'Backend skills improve interview depth and align well with roles that demand strong system thinking.',
    suggestions: [
      { title: 'Practice DSA for interviews', xp: 12 },
      { title: 'Deploy 2 API projects', xp: 16 },
    ],
  },
  {
    value: 'datascience',
    label: 'Data Science',
    bonus: 12,
    salary: '₹5–9 LPA',
    explanation: 'Analytics and ML interest improve niche role fit, but recruiter reach depends on proof of execution.',
    suggestions: [
      { title: 'Ship one ML case study', xp: 14 },
      { title: 'Add internship-ready portfolio', xp: 12 },
    ],
  },
  {
    value: 'fullstack',
    label: 'Full Stack',
    bonus: 16,
    salary: '₹7–12 LPA',
    explanation: 'Balanced frontend and backend depth improves readiness for startup and product engineering roles.',
    suggestions: [
      { title: 'Contribute to open source', xp: 10 },
      { title: 'Build a production-grade app', xp: 18 },
    ],
  },
];

const internshipOptions = [
  { value: 0, label: '0', bonus: 0 },
  { value: 1, label: '1', bonus: 8 },
  { value: 2, label: '2', bonus: 15 },
  { value: 3, label: '3+', bonus: 20 },
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getProfileInsights(score) {
  if (score >= 80) {
    return {
      riskLabel: 'Low Risk',
      badgeTone: 'from-emerald-400 to-teal-300',
      riskValue: 26,
      placement: [38, 72, 91],
    };
  }

  if (score >= 60) {
    return {
      riskLabel: 'Moderate Risk',
      badgeTone: 'from-amber-300 to-orange-400',
      riskValue: 58,
      placement: [20, 50, 80],
    };
  }

  return {
    riskLabel: 'High Risk',
    badgeTone: 'from-rose-400 to-red-500',
    riskValue: 84,
    placement: [10, 28, 46],
  };
}

function buildResult({ cgpa, tier, skill, internships }) {
  const cgpaContribution = ((cgpa - 5) / 5) * 36;
  const tierContribution = tier.bonus;
  const skillContribution = skill.bonus;
  const internshipContribution = internships.bonus;
  const score = Math.round(clamp(18 + cgpaContribution + tierContribution + skillContribution + internshipContribution, 18, 96));
  const insights = getProfileInsights(score);

  return {
    score,
    riskLabel: insights.riskLabel,
    riskValue: insights.riskValue,
    badgeTone: insights.badgeTone,
    salary: skill.salary,
    placement: insights.placement,
    explanation:
      score >= 80
        ? `High ${skill.label.toLowerCase()} readiness and stronger internship exposure improve recruiter visibility and conversion chances.`
        : score >= 60
          ? 'Low internship exposure and Tier 3 college reduce recruiter access, but targeted projects can still lift shortlisting momentum.'
          : 'Limited proof of work and weaker recruiter reach are lowering placement confidence right now, especially for competitive roles.',
    suggestions:
      score >= 80
        ? [
            { title: 'Practice interview storytelling', xp: 8 },
            { title: 'Apply to product startups weekly', xp: 10 },
          ]
        : skill.suggestions,
  };
}

function StatCard({ icon: Icon, eyebrow, title, children, className = '' }) {
  return (
    <section className={`rounded-[32px] border border-white/10 bg-white/[0.08] p-6 shadow-[0_24px_80px_rgba(12,16,38,0.35)] backdrop-blur-xl ${className}`}>
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white">
          <Icon size={20} />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-300/70">{eyebrow}</p>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
        </div>
      </div>
      {children}
    </section>
  );
}

function EmployAIDashboard() {
  const [form, setForm] = useState({
    cgpa: 7.2,
    tier: tierOptions[2].value,
    skill: skillOptions[0].value,
    internships: internshipOptions[1].value,
  });
  const [isGenerated, setIsGenerated] = useState(false);
  const [isImproved, setIsImproved] = useState(false);

  const selectedTier = useMemo(
    () => tierOptions.find((option) => option.value === form.tier) ?? tierOptions[0],
    [form.tier],
  );
  const selectedSkill = useMemo(
    () => skillOptions.find((option) => option.value === form.skill) ?? skillOptions[0],
    [form.skill],
  );
  const selectedInternships = useMemo(
    () => internshipOptions.find((option) => option.value === form.internships) ?? internshipOptions[0],
    [form.internships],
  );

  const result = useMemo(
    () => buildResult({ cgpa: form.cgpa, tier: selectedTier, skill: selectedSkill, internships: selectedInternships }),
    [form.cgpa, selectedInternships, selectedSkill, selectedTier],
  );

  const improvedProfile = useMemo(() => {
    const upgradedCgpa = clamp(form.cgpa + 0.8, 5, 10);
    const upgradedInternshipValue = clamp(form.internships + 1, 0, 3);
    const upgradedInternship = internshipOptions.find((option) => option.value === upgradedInternshipValue) ?? internshipOptions[3];
    const upgradedTier = form.tier === 'Tier 3' ? tierOptions[1] : selectedTier;

    return {
      form: {
        cgpa: upgradedCgpa,
        internships: upgradedInternship.value,
        tier: upgradedTier.value,
      },
      result: buildResult({
        cgpa: upgradedCgpa,
        tier: upgradedTier,
        skill: selectedSkill,
        internships: upgradedInternship,
      }),
    };
  }, [form.cgpa, form.internships, form.tier, selectedSkill, selectedTier]);

  const activeResult = isImproved ? improvedProfile.result : result;
  const currentCgpa = isImproved ? improvedProfile.form.cgpa : form.cgpa;
  const currentInternships = isImproved ? improvedProfile.form.internships : form.internships;
  const currentTier = isImproved ? improvedProfile.form.tier : form.tier;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(251,146,60,0.18),_transparent_26%),radial-gradient(circle_at_top_right,_rgba(56,189,248,0.18),_transparent_24%),linear-gradient(135deg,#06131f_0%,#0d1a33_46%,#1b1440_100%)] text-slate-100">
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;700&display=swap");
        .employai-display { font-family: "Space Grotesk", "Manrope", system-ui, sans-serif; }
        .employai-shell { font-family: "Manrope", system-ui, sans-serif; }
        .employai-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 9999px;
          border: 2px solid rgba(255,255,255,0.72);
          background: linear-gradient(135deg, #fb923c 0%, #06b6d4 100%);
          box-shadow: 0 8px 24px rgba(14,165,233,0.35);
        }
        .employai-slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 9999px;
          border: 2px solid rgba(255,255,255,0.72);
          background: linear-gradient(135deg, #fb923c 0%, #06b6d4 100%);
          box-shadow: 0 8px 24px rgba(14,165,233,0.35);
        }
      `}</style>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:110px_110px] opacity-20" />
      <div className="pointer-events-none absolute -left-20 top-28 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-12 right-0 h-80 w-80 rounded-full bg-orange-500/20 blur-3xl" />

      <div className="employai-shell relative mx-auto flex min-h-screen max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-[34px] border border-white/10 bg-slate-950/30 px-6 py-5 shadow-[0_20px_80px_rgba(1,6,20,0.45)] backdrop-blur-xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-cyan-100">
                <Sparkles size={14} />
                EmployAI Career Predictor
              </p>
              <h1 className="employai-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
                AI placement forecast with a smart next-action dashboard.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
                Enter a student profile, generate the career score, and explore an improved what-if version exactly like the EmployAI PPT flow.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {[
                { label: 'Career Score', value: `${activeResult.score}/100` },
                { label: 'Salary Range', value: activeResult.salary },
                { label: 'Risk', value: activeResult.riskLabel },
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-white/10 bg-white/[0.08] px-4 py-4 text-center backdrop-blur">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{item.label}</p>
                  <p className="mt-2 text-lg font-semibold text-white">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </header>

        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.35fr]">
            <section className="rounded-[34px] border border-white/10 bg-slate-950/35 p-6 shadow-[0_24px_90px_rgba(4,11,28,0.4)] backdrop-blur-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-orange-200/70">Screen 1</p>
                <h2 className="mt-2 text-3xl font-semibold text-white">Input Page</h2>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.08] px-3 py-2 text-sm text-slate-300">
                Demo Data
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-[28px] border border-white/10 bg-white/[0.06] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-200">CGPA (slider)</label>
                  <span className="rounded-full bg-cyan-400/15 px-3 py-1 text-sm font-semibold text-cyan-100">
                    {form.cgpa.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="10"
                  step="0.1"
                  value={form.cgpa}
                  onChange={(event) => {
                    setIsImproved(false);
                    setForm((current) => ({ ...current, cgpa: Number(event.target.value) }));
                  }}
                  className="employai-slider h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10"
                />
                <div className="mt-2 flex justify-between text-xs text-slate-400">
                  <span>5.0</span>
                  <span>10.0</span>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <label className="rounded-[28px] border border-white/10 bg-white/[0.06] p-5">
                  <span className="mb-3 block text-sm font-medium text-slate-200">College Tier (dropdown)</span>
                  <select
                    value={form.tier}
                    onChange={(event) => {
                      setIsImproved(false);
                      setForm((current) => ({ ...current, tier: event.target.value }));
                    }}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/60"
                  >
                    {tierOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="rounded-[28px] border border-white/10 bg-white/[0.06] p-5">
                  <span className="mb-3 block text-sm font-medium text-slate-200">Skills (dropdown)</span>
                  <select
                    value={form.skill}
                    onChange={(event) => {
                      setIsImproved(false);
                      setForm((current) => ({ ...current, skill: event.target.value }));
                    }}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/60"
                  >
                    {skillOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-white/[0.06] p-5">
                <span className="mb-3 block text-sm font-medium text-slate-200">Internships (buttons)</span>
                <div className="grid grid-cols-4 gap-3">
                  {internshipOptions.map((option) => {
                    const isActive = form.internships === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          setIsImproved(false);
                          setForm((current) => ({ ...current, internships: option.value }));
                        }}
                        className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                          isActive
                            ? 'border-cyan-300/70 bg-cyan-300/15 text-cyan-100 shadow-[0_12px_30px_rgba(56,189,248,0.18)]'
                            : 'border-white/10 bg-slate-950/55 text-slate-300 hover:border-white/20 hover:bg-white/[0.08]'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsGenerated(true);
                  setIsImproved(false);
                }}
                className="group flex w-full items-center justify-center gap-3 rounded-[28px] bg-[linear-gradient(135deg,#fb923c_0%,#f97316_35%,#06b6d4_100%)] px-6 py-4 text-base font-semibold text-white shadow-[0_20px_50px_rgba(249,115,22,0.35)] transition hover:scale-[1.01]"
              >
                <span>🚀 Generate Career Score</span>
                <ArrowRight size={18} className="transition group-hover:translate-x-1" />
              </button>
            </div>
          </section>

          <section className={`rounded-[34px] border border-white/10 bg-slate-950/35 p-6 shadow-[0_24px_90px_rgba(4,11,28,0.4)] backdrop-blur-xl transition duration-500 ${isGenerated ? 'opacity-100' : 'opacity-85'}`}>
            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/70">Screen 2</p>
                <h2 className="mt-2 text-3xl font-semibold text-white">Result Dashboard</h2>
                <p className="mt-2 text-sm text-slate-300">
                  {isImproved ? 'Improved profile simulation is active.' : 'Base profile result from the current student inputs.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsGenerated(true);
                  setIsImproved((current) => !current);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-cyan-300/35 bg-cyan-300/10 px-5 py-3 text-sm font-semibold text-cyan-100 transition hover:border-cyan-200/60 hover:bg-cyan-300/15"
              >
                <TrendingUp size={16} />
                Improve My Profile
              </button>
            </div>

            <div className="mb-6 grid gap-4 rounded-[28px] border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.09),rgba(255,255,255,0.04))] p-5 md:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Live Inputs</p>
                <p className="mt-2 text-lg font-semibold text-white">CGPA {currentCgpa.toFixed(1)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">College Tier</p>
                <p className="mt-2 text-lg font-semibold text-white">{currentTier}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Internships</p>
                <p className="mt-2 text-lg font-semibold text-white">{currentInternships}</p>
              </div>
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
              <StatCard icon={Target} eyebrow="Section 1" title="Career Score">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-300">Career Score: {activeResult.score}/100</p>
                    <p className="mt-2 text-5xl font-bold text-white">{activeResult.score}<span className="text-2xl text-slate-400">/100</span></p>
                  </div>
                  <span className={`rounded-full bg-gradient-to-r ${activeResult.badgeTone} px-4 py-2 text-sm font-semibold text-slate-950`}>
                    {activeResult.riskLabel}
                  </span>
                </div>
                <div className="mt-6 h-4 rounded-full bg-white/10 p-1">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#34d399_0%,#f59e0b_55%,#fb7185_100%)]"
                    style={{ width: `${activeResult.score}%` }}
                  />
                </div>
              </StatCard>

              <StatCard icon={LineChart} eyebrow="Section 2" title="Placement Prediction">
                <div className="space-y-4">
                  {[
                    { label: '3 months', value: activeResult.placement[0], color: 'from-cyan-400 to-sky-500' },
                    { label: '6 months', value: activeResult.placement[1], color: 'from-amber-300 to-orange-400' },
                    { label: '12 months', value: activeResult.placement[2], color: 'from-emerald-400 to-teal-400' },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                        <span>{item.label}</span>
                        <span>{item.value}%</span>
                      </div>
                      <div className="h-3 rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                          style={{ width: `${item.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </StatCard>

              <StatCard icon={BriefcaseBusiness} eyebrow="Section 3" title="Salary Range">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-300">Expected package window</p>
                    <p className="mt-3 text-5xl font-bold text-white">{activeResult.salary}</p>
                  </div>
                  <div className="rounded-3xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100">
                    Stronger skills can push the upper band.
                  </div>
                </div>
              </StatCard>

              <StatCard icon={CircleAlert} eyebrow="Section 4" title="Risk Level">
                <p className="text-sm text-slate-300">Recruitment risk heatbar</p>
                <div className="mt-5 h-5 overflow-hidden rounded-full bg-[linear-gradient(90deg,#22c55e_0%,#facc15_52%,#ef4444_100%)]">
                  <div
                    className="relative h-full border-r-4 border-white/90 bg-slate-950/20"
                    style={{ width: `${activeResult.riskValue}%` }}
                  >
                    <span className="absolute -right-4 -top-8 rounded-full bg-white px-2 py-1 text-xs font-bold text-slate-950">
                      {activeResult.riskLabel}
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex justify-between text-xs uppercase tracking-[0.2em] text-slate-400">
                  <span>Low</span>
                  <span>Moderate</span>
                  <span>High</span>
                </div>
              </StatCard>

              <StatCard icon={Sparkles} eyebrow="Section 5" title="AI Explanation" className="xl:col-span-2">
                <p className="max-w-3xl text-lg leading-8 text-slate-200">
                  {activeResult.explanation}
                </p>
              </StatCard>

              <StatCard icon={TrendingUp} eyebrow="Section 6" title="Suggestions" className="xl:col-span-2">
                <div className="grid gap-4 md:grid-cols-2">
                  {activeResult.suggestions.map((suggestion) => (
                    <div key={suggestion.title} className="rounded-[26px] border border-white/10 bg-white/[0.06] p-5">
                      <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Next Best Action</p>
                      <div className="mt-3 flex items-center justify-between gap-4">
                        <p className="text-xl font-semibold text-white">{suggestion.title}</p>
                        <span className="rounded-full bg-orange-400/15 px-3 py-1 text-sm font-semibold text-orange-100">
                          +{suggestion.xp} XP
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </StatCard>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default EmployAIDashboard;
