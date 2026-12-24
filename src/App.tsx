import { useState } from 'react';
import {
  CAREER_CARD_MAP,
  CATEGORIES,
  STREAMS,
} from './data';
import type { MainCategory, StreamId } from './data';
import { ClassSelect, DatePicker } from './components/FormPickers';
import { CareerCardReveal } from './components/CareerCardReveal';
import './App.css';

// Maps questionId -> selected option code ('A' | 'B' | 'C' | 'D')
type AnswerMap = Record<string, string | null>;

type ViewStep = 'welcome' | 'test' | 'report';

interface StudentDetails {
  name: string;
  studentClass: string;
  school: string;
  assessmentDate: string;
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function createInitialStudent(): StudentDetails {
  return {
    name: '',
    studentClass: '',
    school: '',
    assessmentDate: getTodayIso(),
  };
}

function createEmptyAnswers(): AnswerMap {
  const initial: AnswerMap = {};
  CATEGORIES.forEach((category) => {
    category.questions.forEach((q) => {
      initial[q.id] = null;
    });
  });
  return initial;
}

/**
 * Exact BaseCamp Atlas v1 weighted stream calculation.
 * - For Aptitude (mode === 'aptitude'), stream weights are added ONLY when the chosen
 *   answer matches `correctCode`.
 * - For all other categories, the chosen option's stream weights are added directly.
 * - Each stream's denominator (`max[id]`) is the sum across ALL 25 questions of the
 *   highest weight available for that stream on each question.
 * - Score = Math.round((raw[id] / max[id]) * 100), sorted descending (stable sort
 *   preserves INT01-INT07 order on ties).
 */
function calculateStreamReport(answers: AnswerMap) {
  const raw = Object.fromEntries(STREAMS.map((s) => [s.id, 0])) as Record<StreamId, number>;
  const max = Object.fromEntries(STREAMS.map((s) => [s.id, 0])) as Record<StreamId, number>;
  const byCategory = Object.fromEntries(
    STREAMS.map((s) => [
      s.id,
      Object.fromEntries(CATEGORIES.map((c) => [c.id, 0])) as Record<string, number>,
    ])
  ) as Record<StreamId, Record<string, number>>;
  const maxByCategory = Object.fromEntries(
    STREAMS.map((s) => [
      s.id,
      Object.fromEntries(CATEGORIES.map((c) => [c.id, 0])) as Record<string, number>,
    ])
  ) as Record<StreamId, Record<string, number>>;

  const dimensions: {
    id: string;
    name: string;
    scoreText: string;
    pct: number;
  }[] = [];

  CATEGORIES.forEach((cat) => {
    let answered = 0;
    let correct = 0;

    cat.questions.forEach((q) => {
      const selectedCode = answers[q.id];
      const opt = q.options.find((o) => o.code === selectedCode);

      if (opt) {
        answered++;
        if (cat.mode === 'aptitude') {
          if (selectedCode === q.correctCode) {
            correct++;
            (Object.entries(opt.streamWeights) as [StreamId, number][]).forEach(([id, v]) => {
              raw[id] += v;
              byCategory[id][cat.id] += v;
            });
          }
        } else {
          (Object.entries(opt.streamWeights) as [StreamId, number][]).forEach(([id, v]) => {
            raw[id] += v;
            byCategory[id][cat.id] += v;
          });
        }
      }

      STREAMS.forEach((s) => {
        const best = Math.max(...q.options.map((o) => o.streamWeights[s.id] ?? 0));
        max[s.id] += best;
        maxByCategory[s.id][cat.id] += best;
      });
    });

    const totalQ = cat.questions.length;
    dimensions.push({
      id: cat.id,
      name: cat.title,
      scoreText:
        cat.mode === 'aptitude'
          ? `${correct}/${totalQ} correct`
          : `${answered}/${totalQ} answered`,
      pct:
        cat.mode === 'aptitude'
          ? Math.round((correct / totalQ) * 100)
          : Math.round((answered / totalQ) * 100),
    });
  });

  const ranked = STREAMS.map((s) => ({
    ...s,
    raw: raw[s.id],
    max: max[s.id],
    score: max[s.id] ? Math.round((raw[s.id] / max[s.id]) * 100) : 0,
    byCategory: byCategory[s.id],
    maxByCategory: maxByCategory[s.id],
  })).sort((a, b) => b.score - a.score);

  return { ranked, dimensions };
}

function scoreSubcategoryCategory(category: MainCategory, answers: AnswerMap) {
  const counts: Record<string, number> = {};

  category.questions.forEach((q) => {
    q.options.forEach((opt) => {
      if (opt.mappedTo && !(opt.mappedTo in counts)) {
        counts[opt.mappedTo] = 0;
      }
    });
  });

  category.questions.forEach((q) => {
    const selectedCode = answers[q.id];
    const selectedOption = q.options.find((opt) => opt.code === selectedCode);
    if (selectedOption?.mappedTo) {
      counts[selectedOption.mappedTo] = (counts[selectedOption.mappedTo] || 0) + 1;
    }
  });

  const totalAnswered = category.questions.filter((q) => answers[q.id] !== null).length;
  const rows = Object.entries(counts)
    .map(([name, score]) => ({
      name,
      score,
      percentage: totalAnswered > 0 ? Math.round((score / totalAnswered) * 100) : 0,
    }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  const topScore = rows[0]?.score ?? 0;
  const topSubcategories = rows.filter((row) => row.score === topScore && topScore > 0);

  return { rows, totalAnswered, topSubcategories };
}

function scoreAptitudeCategory(category: MainCategory, answers: AnswerMap) {
  const details = category.questions.map((q) => {
    const selectedCode = answers[q.id];
    const selectedOption = q.options.find((opt) => opt.code === selectedCode);
    const correctOption = q.options.find((opt) => opt.code === q.correctCode);
    const isCorrect = selectedCode === q.correctCode;
    return {
      question: q,
      selectedCode,
      selectedOption,
      correctOption,
      isCorrect,
    };
  });

  const correctCount = details.filter((d) => d.isCorrect).length;
  return { details, correctCount, total: category.questions.length };
}

function buildSheetPayload(submittedAnswers: AnswerMap, details: StudentDetails) {
  const { ranked } = calculateStreamReport(submittedAnswers);
  const primary = ranked[0];
  const secondary = ranked[1];
  const careerCard = CAREER_CARD_MAP[primary.id];

  const byStreamId = Object.fromEntries(ranked.map((s) => [s.id, s])) as Record<
    StreamId,
    (typeof ranked)[number]
  >;

  const interestCat = CATEGORIES.find((c) => c.id === 'interest')!;
  const personalityCat = CATEGORIES.find((c) => c.id === 'personality')!;
  const aptitudeCat = CATEGORIES.find((c) => c.id === 'aptitude')!;
  const eqCat = CATEGORIES.find((c) => c.id === 'eq')!;
  const orientationCat = CATEGORIES.find((c) => c.id === 'orientation')!;

  const interest = scoreSubcategoryCategory(interestCat, submittedAnswers);
  const personality = scoreSubcategoryCategory(personalityCat, submittedAnswers);
  const aptitude = scoreAptitudeCategory(aptitudeCat, submittedAnswers);
  const orientation = scoreSubcategoryCategory(orientationCat, submittedAnswers);

  const formatSubcats = (rows: { name: string; score: number; percentage: number }[]) =>
    rows
      .filter((r) => r.score > 0)
      .map((r) => `${r.name}: ${r.percentage}% (${r.score}/5)`)
      .join(' | ');

  const formatTop = (rows: { name: string; percentage: number }[]) =>
    rows.map((r) => `${r.name} (${r.percentage}%)`).join(', ');

  const aptitudePct = Math.round((aptitude.correctCount / aptitude.total) * 100);
  const aptitudeItems = aptitude.details.map((d, i) => ({
    key: `aptitude_q${i + 1}`,
    label: d.question.skillLabel ?? `Q${i + 1}`,
    value: d.isCorrect
      ? `${d.selectedCode} - Correct`
      : `${d.selectedCode ?? 'Unanswered'} - Incorrect (Correct: ${d.correctOption?.code ?? ''})`,
  }));

  const eqSummary = eqCat.questions
    .map((q, i) => {
      const code = submittedAnswers[q.id];
      const opt = q.options.find((o) => o.code === code);
      return `Q${i + 1} (${q.mappingLabel ?? 'EQ'}): ${code ?? '-'} - ${opt?.text ?? ''}`;
    })
    .join(' | ');

  return {
    submittedAt: new Date().toISOString(),
    studentName: details.name.trim(),
    studentClass: details.studentClass,
    school: details.school.trim() || 'School not provided',
    assessmentDate: details.assessmentDate,

    ultimateCareerTitle: careerCard.title,
    topStreamId: primary.id,
    topStreamName: primary.name,
    topStreamPercentage: primary.score,
    topStreamRaw: primary.raw,
    topStreamMax: primary.max,
    topStreamScore: `${primary.score}% (${primary.raw}/${primary.max})`,

    secondaryStreamId: secondary.id,
    secondaryStreamName: secondary.name,
    secondaryStreamPercentage: secondary.score,
    secondaryStreamScore: `${secondary.score}% (${secondary.raw}/${secondary.max})`,

    INT01_pct: byStreamId.INT01.score,
    INT01_score: `${byStreamId.INT01.score}% (${byStreamId.INT01.raw}/${byStreamId.INT01.max})`,
    INT02_pct: byStreamId.INT02.score,
    INT02_score: `${byStreamId.INT02.score}% (${byStreamId.INT02.raw}/${byStreamId.INT02.max})`,
    INT03_pct: byStreamId.INT03.score,
    INT03_score: `${byStreamId.INT03.score}% (${byStreamId.INT03.raw}/${byStreamId.INT03.max})`,
    INT04_pct: byStreamId.INT04.score,
    INT04_score: `${byStreamId.INT04.score}% (${byStreamId.INT04.raw}/${byStreamId.INT04.max})`,
    INT05_pct: byStreamId.INT05.score,
    INT05_score: `${byStreamId.INT05.score}% (${byStreamId.INT05.raw}/${byStreamId.INT05.max})`,
    INT06_pct: byStreamId.INT06.score,
    INT06_score: `${byStreamId.INT06.score}% (${byStreamId.INT06.raw}/${byStreamId.INT06.max})`,
    INT07_pct: byStreamId.INT07.score,
    INT07_score: `${byStreamId.INT07.score}% (${byStreamId.INT07.raw}/${byStreamId.INT07.max})`,

    interestTopMatch: formatTop(interest.topSubcategories),
    interestSubcategories: formatSubcats(interest.rows),
    personalityTopMatch: formatTop(personality.topSubcategories),
    personalitySubcategories: formatSubcats(personality.rows),
    orientationTopMatch: formatTop(orientation.topSubcategories),
    orientationSubcategories: formatSubcats(orientation.rows),

    aptitudeCorrect: aptitude.correctCount,
    aptitudeTotal: aptitude.total,
    aptitudeScore: `${aptitude.correctCount}/${aptitude.total}`,
    aptitudePercentage: aptitudePct,
    aptitudeBreakdown: aptitudeItems.map((it) => `Q${it.key.slice(-1)} ${it.label}: ${it.value}`).join(' | '),
    aptitude_q1: aptitudeItems[0].value,
    aptitude_q2: aptitudeItems[1].value,
    aptitude_q3: aptitudeItems[2].value,
    aptitude_q4: aptitudeItems[3].value,
    aptitude_q5: aptitudeItems[4].value,

    eqResponses: eqSummary,
  };
}

function App() {
  const [step, setStep] = useState<ViewStep>('welcome');
  const [student, setStudent] = useState<StudentDetails>(createInitialStudent);
  const [welcomeError, setWelcomeError] = useState('');
  const [answers, setAnswers] = useState<AnswerMap>(createEmptyAnswers);
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);
  const [showReveal, setShowReveal] = useState(false);

  const handleSubmit = async (submittedAnswers: AnswerMap, details: StudentDetails) => {
    const sheetUrl = import.meta.env.VITE_SHEET_URL;
    if (!sheetUrl) return;

    const payload = buildSheetPayload(submittedAnswers, details);

    try {
      const response = await fetch(sheetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      console.log('Saved to sheet:', result);
    } catch (error) {
      console.error('Failed to save:', error);
    }
  };

  const handleStart = () => {
    if (!student.name.trim() || !student.studentClass) {
      setWelcomeError("Please enter the student's name and class before starting.");
      return;
    }
    setWelcomeError('');
    setCurrentCategoryIndex(0);
    setStep('test');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentCategory = CATEGORIES[currentCategoryIndex];
  const answeredInCurrent = currentCategory.questions.filter(
    (q) => answers[q.id] !== null
  ).length;
  const totalInCurrent = currentCategory.questions.length;
  const isCategoryComplete = answeredInCurrent === totalInCurrent;

  const handleSelect = (questionId: string, optionCode: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionCode,
    }));
  };

  const handlePrevious = () => {
    if (currentCategoryIndex > 0) {
      setCurrentCategoryIndex((idx) => idx - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setStep('welcome');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNext = () => {
    if (!isCategoryComplete) return;
    if (currentCategoryIndex < CATEGORIES.length - 1) {
      setCurrentCategoryIndex((idx) => idx + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      void handleSubmit(answers, student);
      setShowReveal(true);
      setStep('report');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRestart = () => {
    setAnswers(createEmptyAnswers());
    setStudent(createInitialStudent());
    setWelcomeError('');
    setShowReveal(false);
    setCurrentCategoryIndex(0);
    setStep('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReview = () => {
    setCurrentCategoryIndex(0);
    setStep('test');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrint = () => {
    window.print();
  };

  // Top Header Bar shared across pages (hidden on print)
  const renderBrandHeader = () => (
    <header className="no-print bg-white border-b-4 border-[#f5c84c] px-4 sm:px-6 py-4">
      <div className="max-w-[960px] mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="text-xl font-extrabold tracking-wide text-[#105c59] leading-tight">
            BASECAMP ATLAS
          </div>
          <div className="text-[10px] font-bold tracking-[0.2em] text-slate-500 uppercase">
            Career Discovery Assessment
          </div>
        </div>
        <span className="inline-flex self-start sm:self-auto items-center px-3 py-1.5 rounded-full bg-[#eaf4f2] text-[#105c59] text-xs font-bold">
          Student Assessment · Version 1.0
        </span>
      </div>
    </header>
  );

  if (step === 'welcome') {
    return (
      <div className="min-h-screen bg-[#f4f8f7] flex flex-col">
        {renderBrandHeader()}
        <main className="page-enter flex-1 w-full max-w-[850px] mx-auto py-8 sm:py-12 px-4 sm:px-6">
          <section className="bg-white border border-[#dce6e4] rounded-2xl p-6 sm:p-9 shadow-sm">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#105c59] leading-tight mb-3">
              Discover your direction.
            </h1>
            <p className="text-slate-600 max-w-[650px] leading-relaxed">
              Answer the questions based on what feels most like you. There are no “good” or
              “bad” profiles. Your responses will help create an exploratory career-interest
              report.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-7">
              <label className="block text-sm font-bold text-[#405154]">
                Student name <span className="text-rose-600">*</span>
                <input
                  id="studentName"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={student.name}
                  onChange={(e) => {
                    setStudent((prev) => ({ ...prev, name: e.target.value }));
                    if (welcomeError) setWelcomeError('');
                  }}
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#cbd9d6] bg-white text-[#203033] font-normal focus:outline-none focus:ring-2 focus:ring-[#167d78]/30 focus:border-[#167d78]"
                />
              </label>

              <label className="block text-sm font-bold text-[#405154]">
                Class <span className="text-rose-600">*</span>
                <ClassSelect
                  value={student.studentClass}
                  options={['Class 10', 'Class 11', 'Class 12', 'Other']}
                  onChange={(val) => {
                    setStudent((prev) => ({ ...prev, studentClass: val }));
                    if (welcomeError) setWelcomeError('');
                  }}
                />
              </label>

              <label className="block text-sm font-bold text-[#405154]">
                School / College
                <input
                  id="school"
                  type="text"
                  placeholder="Enter institution name"
                  value={student.school}
                  onChange={(e) => setStudent((prev) => ({ ...prev, school: e.target.value }))}
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[#cbd9d6] bg-white text-[#203033] font-normal shadow-sm hover:border-[#167d78]/70 focus:outline-none focus:ring-2 focus:ring-[#167d78]/25 focus:border-[#167d78] transition-colors"
                />
              </label>

              <label className="block text-sm font-bold text-[#405154]">
                Assessment date
                <DatePicker
                  value={student.assessmentDate}
                  onChange={(iso) =>
                    setStudent((prev) => ({ ...prev, assessmentDate: iso }))
                  }
                />
              </label>
            </div>

            {welcomeError && (
              <p className="text-sm font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5 mb-5">
                {welcomeError}
              </p>
            )}

            <button
              type="button"
              onClick={handleStart}
              className="px-6 py-3 rounded-xl bg-[#167d78] hover:bg-[#105c59] text-white font-bold text-sm sm:text-base transition-colors shadow-sm cursor-pointer"
            >
              Start assessment →
            </button>
          </section>
          <footer className="text-center text-xs text-slate-500 mt-6">
            BaseCamp Atlas · Everyone has a unique path. Our job is to help you find yours.
          </footer>
        </main>
      </div>
    );
  }

  if (step === 'report') {
    const { ranked, dimensions } = calculateStreamReport(answers);
    const primaryStream = ranked[0];
    const careerCard = CAREER_CARD_MAP[primaryStream.id];
    const studentMeta = `${student.name || 'Student'} · ${student.studentClass || 'Class not specified'} · ${student.school.trim() || 'School not provided'} · ${student.assessmentDate}`;

    if (showReveal) {
      return (
        <CareerCardReveal
          title={careerCard.title}
          image={careerCard.image}
          streamLabel={`${primaryStream.id} · ${primaryStream.name}`}
          onComplete={() => setShowReveal(false)}
        />
      );
    }

    return (
      <div className="min-h-screen bg-[#f4f8f7] flex flex-col">
        {renderBrandHeader()}
        <main className="page-enter flex-1 w-full max-w-[920px] mx-auto py-8 px-4 sm:px-6 space-y-6">
          {/* Report Header */}
          <section className="report-head bg-[#105c59] text-white rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="text-xs font-bold tracking-[0.15em] text-[#b9dfda] uppercase">
              BaseCamp Atlas
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1.5">
              Career Discovery Report
            </h1>
            <p className="text-sm sm:text-base text-[#d7e9e6] mt-2">{studentMeta}</p>

            <div className="no-print mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleReview}
                className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Review Answers
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Start a new assessment
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-2 rounded-lg bg-[#f5c84c] hover:bg-[#eab935] text-[#203033] text-sm font-bold transition-colors cursor-pointer"
              >
                Print / Save report
              </button>
            </div>
          </section>

          {/* SINGLE Ultimate Career Title Card */}
          <section className="bg-white border border-[#dce6e4] rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="text-center sm:text-left mb-5">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#105c59] bg-[#eaf4f2] px-3 py-1 rounded-full">
                Primary Career Match
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
              <div className="shrink-0 w-[210px] sm:w-[230px] rounded-2xl overflow-hidden shadow-xl border-2 border-[#d4a948]/50 bg-black">
                <img
                  src={careerCard.image}
                  alt={careerCard.title}
                  className="w-full h-auto block object-contain"
                />
              </div>

              <div className="flex-1 text-center sm:text-left">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                  Your Ultimate Career Archetype
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#105c59] mt-1">
                  {careerCard.title}
                </h2>

                <div className="mt-4 pt-4 border-t border-slate-200">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Top Scored Stream
                  </p>
                  <p className="text-lg font-bold text-[#203033] mt-0.5">
                    {primaryStream.id} · {primaryStream.name}
                  </p>
                  <p className="text-sm text-slate-600 mt-1">{primaryStream.examples}</p>
                </div>

                <div className="mt-5 inline-flex items-baseline gap-3 px-4 py-2.5 rounded-xl bg-[#eaf4f2] border border-[#cce3df]">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#105c59]">
                    {primaryStream.score}%
                  </span>
                  <span className="text-sm font-semibold text-[#167d78]">
                    {primaryStream.raw} / {primaryStream.max} weighted pts
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* All 7 Stream Alignment Scores (original stream naming conventions) */}
          <section className="bg-white border border-[#dce6e4] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-[#105c59]">Your stream alignment</h2>
            <p className="text-sm text-slate-600 mt-1 mb-6">
              These scores show how your answers aligned with the seven BaseCamp Atlas interest
              streams. Percentages are computed as{' '}
              <span className="font-semibold text-slate-800">
                round((earned weight ÷ max possible weight) × 100)
              </span>{' '}
              for each stream.
            </p>

            <div className="space-y-4">
              {ranked.map((s, idx) => (
                <div key={s.id} className="result-row">
                  <div className="flex items-end justify-between gap-3 mb-1.5">
                    <div>
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                        #{idx + 1} · {s.id}
                      </span>
                      <div className="text-sm sm:text-base font-bold text-[#203033]">
                        {s.name}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-base sm:text-lg font-extrabold text-[#105c59]">
                        {s.score}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2.5 bg-[#e9efee] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 fill-bar ${
                        idx === 0 ? 'bg-[#105c59]' : 'bg-[#167d78]'
                      }`}
                      style={{ width: `${s.score}%` }}
                    />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{s.examples}</div>
                </div>
              ))}
            </div>

            {/* Primary / Secondary Stream Match Summary (matching BaseCamp Atlas HTML) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              <div className="bg-[#f6faf9] border border-[#dce6e4] rounded-xl p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Primary Stream Match
                </span>
                <strong className="block text-[#105c59] text-base sm:text-lg mt-0.5">
                  {ranked[0].name}
                </strong>
                <small className="text-xs text-slate-500">{ranked[0].id}</small>
              </div>
              <div className="bg-[#f6faf9] border border-[#dce6e4] rounded-xl p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Secondary Stream Match
                </span>
                <strong className="block text-[#105c59] text-base sm:text-lg mt-0.5">
                  {ranked[1].name}
                </strong>
                <small className="text-xs text-slate-500">{ranked[1].id}</small>
              </div>
            </div>
          </section>

          {/* Assessment Dimension Snapshot */}
          <section className="bg-white border border-[#dce6e4] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-[#105c59] mb-4">
              Assessment dimension snapshot
            </h2>
            <div className="space-y-3.5">
              {dimensions.map((d) => (
                <div key={d.id}>
                  <div className="flex items-center justify-between text-sm font-bold mb-1">
                    <span className="text-[#203033]">{d.name}</span>
                    <span className="text-[#105c59]">{d.scoreText}</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#e9efee] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#167d78] rounded-full transition-all duration-500 fill-bar"
                      style={{ width: `${d.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Suggested Next Steps & Scoring Note */}
          <section className="bg-white border border-[#dce6e4] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h3 className="text-lg font-bold text-[#105c59] mb-2">Suggested next steps</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
              <li>Explore courses and careers within your top two streams.</li>
              <li>
                Compare course eligibility with your current and planned Class 11–12 subjects.
              </li>
              <li>
                Speak with a career counsellor, teachers and professionals in fields you are
                considering.
              </li>
              <li>
                Use academic performance, practical experiences and your own preferences
                alongside this report.
              </li>
            </ul>

            <div className="mt-5 text-xs text-slate-600 bg-[#fff9e8] border-l-4 border-[#f5c84c] px-4 py-3 rounded-r-lg">
              Scoring note: stream scores are heuristic matches based on the answer-to-stream
              weights coded in this prototype. They are not psychometric scores, measures of
              intelligence, or validated predictions of career success. Pilot and review the
              questions and mapping with qualified counsellors before using this with students.
            </div>
          </section>

          <footer className="text-center text-xs text-slate-500 pb-6">
            BaseCamp Atlas · Everyone has a unique path. Our job is to help you find yours.
          </footer>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f8f7] flex flex-col">
      {renderBrandHeader()}
      <main className="flex-1 w-full max-w-[900px] mx-auto py-8 px-4 sm:px-6">
        {/* Category Timeline Bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-2.5">
            <span className="uppercase tracking-wider text-[#105c59]">
              Category {currentCategory.number} of {CATEGORIES.length} · {currentCategory.title}
            </span>
            <span>
              {Math.round((currentCategoryIndex / CATEGORIES.length) * 100)}% complete
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {CATEGORIES.map((cat, idx) => {
              const isActive = idx === currentCategoryIndex;
              const isDone = cat.questions.every((q) => answers[q.id] !== null);
              return (
                <div key={cat.id} className="text-left select-none">
                  <div
                    className={`h-1.5 rounded-full transition-all ${
                      isActive
                        ? 'bg-[#105c59]'
                        : isDone
                        ? 'bg-[#5bb5ae]'
                        : 'bg-[#dce6e4]'
                    }`}
                  />
                  <span
                    className={`hidden sm:block mt-1.5 text-xs truncate ${
                      isActive
                        ? 'font-bold text-[#105c59]'
                        : isDone
                        ? 'font-semibold text-[#167d78]'
                        : 'text-slate-500'
                    }`}
                  >
                    {cat.number}. {cat.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Category Card */}
        <div key={currentCategory.id} className="page-enter">
          <div className="bg-white border border-[#dce6e4] rounded-2xl p-6 sm:p-8 shadow-sm mb-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#105c59]">
                  Category {currentCategory.number}: {currentCategory.title}
                </h1>
                <p className="text-sm sm:text-base text-slate-600 mt-1.5">
                  {currentCategory.objective}
                </p>
              </div>
              <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                  {totalInCurrent} questions
                </span>
                <span className="text-xs font-bold text-[#167d78]">
                  {answeredInCurrent} / {totalInCurrent} answered
                </span>
              </div>
            </div>
          </div>

          {/* Questions */}
          <div className="space-y-6">
            {currentCategory.questions.map((question, qIndex) => {
              const selectedCode = answers[question.id];
              return (
                <section
                  key={question.id}
                  className="bg-white border border-[#dce6e4] rounded-2xl p-6 sm:p-8 shadow-sm"
                >
                  <div className="flex items-start gap-3 mb-5">
                    <span className="w-7 h-7 rounded-full bg-[#eaf4f2] text-[#105c59] text-xs font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                      {qIndex + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      {question.skillLabel && (
                        <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#105c59] bg-[#eaf4f2] px-2.5 py-0.5 rounded-full mb-2">
                          {question.skillLabel}
                        </span>
                      )}
                      <h2 className="text-lg sm:text-[19px] font-semibold text-[#203033] leading-snug whitespace-pre-line">
                        {question.text}
                      </h2>
                    </div>
                  </div>

                  <div role="radiogroup" aria-label={question.text} className="grid gap-2.5">
                    {question.options.map((opt) => {
                      const isSelected = selectedCode === opt.code;

                      return (
                        <button
                          key={opt.code}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => handleSelect(question.id, opt.code)}
                          className={`option-card w-full text-left flex items-center gap-3 p-3.5 rounded-xl border bg-white cursor-pointer ${
                            isSelected ? 'is-selected' : 'border-[#dce6e4]'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg text-xs font-bold inline-flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-[#167d78] text-white'
                                : 'bg-[#edf2f1] text-slate-600'
                            }`}
                          >
                            {opt.code}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span
                              className={`block text-sm sm:text-[15px] leading-snug ${
                                isSelected
                                  ? 'font-semibold text-[#105c59]'
                                  : 'text-slate-700'
                              }`}
                            >
                              {opt.text}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Navigation Footer */}
          <footer className="mt-8 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePrevious}
              className="px-4 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-base whitespace-nowrap rounded-xl font-semibold border border-[#cbd9d6] text-[#203033] bg-white hover:bg-[#edf2f1] transition-colors cursor-pointer"
            >
              ← {currentCategoryIndex === 0 ? 'Details' : 'Previous'}
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={!isCategoryComplete}
              className={`ml-auto px-4 py-2.5 sm:px-7 sm:py-3 text-sm sm:text-base whitespace-nowrap rounded-xl font-bold text-white transition-all ${
                isCategoryComplete
                  ? 'bg-[#167d78] hover:bg-[#105c59] shadow-md hover:shadow-lg cursor-pointer'
                  : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              {currentCategoryIndex === CATEGORIES.length - 1
                ? 'Generate report →'
                : 'Next category →'}
            </button>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
