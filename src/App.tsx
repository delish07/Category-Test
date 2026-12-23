import { useState } from 'react';
import { CATEGORIES } from './data';
import type { MainCategory } from './data';
import './App.css';

// Maps questionId -> selected option code ('A' | 'B' | 'C' | 'D')
type AnswerMap = Record<string, string | null>;

function createEmptyAnswers(): AnswerMap {
  const initial: AnswerMap = {};
  CATEGORIES.forEach((category) => {
    category.questions.forEach((q) => {
      initial[q.id] = null;
    });
  });
  return initial;
}

function scoreSubcategoryCategory(category: MainCategory, answers: AnswerMap) {
  const counts: Record<string, number> = {};

  // Ensure every subcategory that appears in this category is counted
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

function App() {
  const [answers, setAnswers] = useState<AnswerMap>(createEmptyAnswers);
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const handleSubmit = async (submittedAnswers: AnswerMap) => {
    const answerValues = Object.values(submittedAnswers);
    try {
      const response = await fetch(import.meta.env.VITE_SHEET_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          name: 'User 1',
          q1: answerValues[0],
          q2: answerValues[1],
          q3: answerValues[2],
        }),
      });

      const result = await response.json();
      console.log('Saved to sheet:', result);
    } catch (error) {
      console.error('Failed to save:', error);
    }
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
    }
  };

  const handleNext = () => {
    if (!isCategoryComplete) return;
    if (currentCategoryIndex < CATEGORIES.length - 1) {
      setCurrentCategoryIndex((idx) => idx + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      void handleSubmit(answers);
      setIsFinished(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRestart = () => {
    setAnswers(createEmptyAnswers());
    setCurrentCategoryIndex(0);
    setIsFinished(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReview = () => {
    setIsFinished(false);
    setCurrentCategoryIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isFinished) {
    return (
      <div className="min-h-screen bg-[#f8fafc] py-10 px-4 sm:px-6">
        <main className="page-enter max-w-[900px] mx-auto">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm mb-8 text-center">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#33a474] bg-[#f0fdf7] px-3 py-1 rounded-full mb-3">
              Assessment Complete
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1e293b] mb-3">
              Your Category Results
            </h1>
            <p className="text-slate-600 max-w-[620px] mx-auto">
              Summary across all 5 assessment categories based on your selected answers.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleReview}
                className="px-6 py-2.5 rounded-full border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
              >
                Review Answers
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="px-6 py-2.5 rounded-full bg-[#33a474] hover:bg-[#2b8f64] text-white font-semibold transition-colors shadow-sm"
              >
                Retake Test
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {CATEGORIES.map((category) => {
              if (category.mode === 'aptitude') {
                const { details, correctCount, total } = scoreAptitudeCategory(category, answers);
                const pct = Math.round((correctCount / total) * 100);
                return (
                  <section
                    key={category.id}
                    className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 mb-5 border-b border-slate-100">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-[#33a474]">
                          Category {category.number}
                        </span>
                        <h2 className="text-2xl font-bold text-[#1e293b]">{category.title}</h2>
                      </div>
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f0fdf7] border border-[#bbf7d0] text-[#1f7a53] font-bold text-sm">
                        Score: {correctCount} / {total} ({pct}%)
                      </div>
                    </div>

                    <div className="mb-5">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                        <span>Overall Aptitude Score</span>
                        <span className="text-[#1f7a53] font-bold">{pct}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-[#33a474] h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      {details.map((item, idx) => {
                        const itemPct = item.isCorrect ? 100 : 0;
                        return (
                          <div
                            key={item.question.id}
                            className={`rounded-xl p-4 border ${
                              item.isCorrect
                                ? 'bg-[#f0fdf7] border-[#bbf7d0]'
                                : 'bg-rose-50/70 border-rose-200'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3 mb-1.5">
                              <p className="text-sm font-semibold text-[#1e293b]">
                                Q{idx + 1}. {item.question.skillLabel}
                              </p>
                              <div className="flex items-center gap-2 shrink-0">
                                <span
                                  className={`text-xs font-bold ${
                                    item.isCorrect ? 'text-[#1f7a53]' : 'text-rose-600'
                                  }`}
                                >
                                  {itemPct}%
                                </span>
                                <span
                                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                    item.isCorrect
                                      ? 'bg-[#33a474] text-white'
                                      : 'bg-rose-600 text-white'
                                  }`}
                                >
                                  {item.isCorrect ? 'Correct' : 'Incorrect'}
                                </span>
                              </div>
                            </div>
                            <div className="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden mb-2">
                              <div
                                className={`h-1.5 rounded-full transition-all duration-500 ${
                                  item.isCorrect ? 'bg-[#33a474]' : 'bg-rose-400'
                                }`}
                                style={{ width: `${itemPct}%` }}
                              />
                            </div>
                            <p className="text-sm text-slate-800">
                              Your answer:{' '}
                              <span className="font-semibold">
                                {item.selectedCode}. {item.selectedOption?.text}
                              </span>
                              {!item.isCorrect && item.correctOption && (
                                <span className="block sm:inline sm:ml-3 text-[#1f7a53] font-semibold">
                                  Correct: {item.correctOption.code}. {item.correctOption.text}
                                </span>
                              )}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              }

              if (category.mode === 'situational') {
                return (
                  <section
                    key={category.id}
                    className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm"
                  >
                    <div className="pb-5 mb-5 border-b border-slate-100">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#33a474]">
                        Category {category.number}
                      </span>
                      <h2 className="text-2xl font-bold text-[#1e293b]">{category.title}</h2>
                      <p className="text-sm text-slate-500 mt-1">
                        Situational judgement responses (no single right or wrong answer).
                      </p>
                    </div>

                    <div className="space-y-3">
                      {category.questions.map((q, idx) => {
                        const selectedCode = answers[q.id];
                        const selectedOption = q.options.find((o) => o.code === selectedCode);
                        return (
                          <div
                            key={q.id}
                            className="rounded-xl p-4 border border-slate-200 bg-slate-50"
                          >
                            <p className="text-xs font-semibold uppercase tracking-wide text-[#2b8f64] mb-1">
                              Q{idx + 1} · {q.mappingLabel}
                            </p>
                            <p className="text-sm font-medium text-[#1e293b] mb-2">{q.text}</p>
                            <p className="text-sm text-slate-700">
                              <span className="font-bold text-[#33a474] mr-1">
                                Selected {selectedOption?.code}:
                              </span>
                              {selectedOption?.text}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              }

              // Subcategory point tally (Interest, Personality, Orientation Style)
              const { rows, topSubcategories } = scoreSubcategoryCategory(
                category,
                answers
              );

              return (
                <section
                  key={category.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-5 mb-5 border-b border-slate-100">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#33a474]">
                        Category {category.number}
                      </span>
                      <h2 className="text-2xl font-bold text-[#1e293b]">{category.title}</h2>
                    </div>
                    {topSubcategories.length > 0 && (
                      <div className="sm:text-right">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                          Top Match{topSubcategories.length > 1 ? 'es' : ''}
                        </span>
                        <div className="flex flex-wrap sm:justify-end gap-1.5">
                          {topSubcategories.map((top) => (
                            <span
                              key={top.name}
                              className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-[#f0fdf7] text-[#1f7a53] border border-[#bbf7d0]"
                            >
                              {top.name} ({top.percentage}%)
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3.5">
                    {rows
                      .filter((row) => row.score > 0)
                      .map((row) => (
                        <div key={row.name}>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-sm font-semibold text-[#1e293b]">
                              {row.name}
                            </span>
                            <span className="text-xs font-bold whitespace-nowrap text-[#1f7a53]">
                              {row.percentage}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-[#33a474] h-1.5 rounded-full transition-all duration-500"
                              style={{ width: `${row.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </section>
              );
            })}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] py-8 px-4 sm:px-6">
      <main className="max-w-[900px] mx-auto">
        {/* Top Stepper */}
        <header className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#33a474]">
              Category {currentCategory.number} of {CATEGORIES.length}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {CATEGORIES.map((cat, idx) => {
              const isActive = idx === currentCategoryIndex;
              const isDone = cat.questions.every((q) => answers[q.id] !== null);
              return (
                <div key={cat.id} className="text-left select-none">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      isActive
                        ? 'bg-[#33a474]'
                        : isDone
                        ? 'bg-[#7cd4ae]'
                        : 'bg-slate-200'
                    }`}
                  />
                  <span
                    className={`hidden sm:block mt-1.5 text-xs truncate ${
                      isActive
                        ? 'font-bold text-[#1e293b]'
                        : isDone
                        ? 'font-semibold text-[#2b8f64]'
                        : 'text-slate-500'
                    }`}
                  >
                    {cat.number}. {cat.title}
                  </span>
                </div>
              );
            })}
          </div>
        </header>

        {/* Active Category Card */}
        <div key={currentCategory.id} className="page-enter">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm mb-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#1e293b]">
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
                <span className="text-xs font-bold text-[#33a474]">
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
                  className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm"
                >
                  <div className="flex items-start gap-3 mb-5">
                    <span className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                      {qIndex + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      {question.skillLabel && (
                        <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#2b8f64] bg-[#f0fdf7] px-2.5 py-0.5 rounded-full mb-2">
                          {question.skillLabel}
                        </span>
                      )}
                      <h2 className="text-lg sm:text-[19px] font-semibold text-[#1e293b] leading-snug whitespace-pre-line">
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
                          className={`option-card w-full text-left flex items-start gap-3 p-3.5 rounded-xl border bg-white cursor-pointer items-center ${
                            isSelected ? 'is-selected' : 'border-slate-200'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg text-xs font-bold inline-flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                              isSelected
                                ? 'bg-[#33a474] text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {opt.code}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span
                              className={`block text-sm sm:text-[15px] leading-snug ${
                                isSelected ? 'font-semibold text-[#14532d]' : 'text-slate-700'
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
          <footer className="mt-8 flex items-center justify-between gap-4">
            {currentCategoryIndex > 0 && (
              <button
                type="button"
                onClick={handlePrevious}
                className="px-6 py-3 rounded-full font-semibold border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 transition-colors"
              >
                Previous
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              disabled={!isCategoryComplete}
              className={`ml-auto px-8 py-3 rounded-full font-bold text-white transition-all ${
                isCategoryComplete
                  ? 'bg-[#33a474] hover:bg-[#2b8f64] shadow-md hover:shadow-lg cursor-pointer'
                  : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              {currentCategoryIndex === CATEGORIES.length - 1
                ? 'Show Results'
                : 'Next Category'}
            </button>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
