import { useState } from 'react'
import { DATA, SCALE_OPTIONS } from './likertData'
import './LikertApp.css'

function App() {
  const [answers, setAnswers] = useState<Record<string, number | null>>(() => {
    const initial: Record<string, number | null> = {};
    DATA.forEach(category => {
      category.questions.forEach(q => {
        initial[q.id] = null;
      });
    });
    return initial;
  });

  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const currentCategory = DATA[currentCategoryIndex];

  const handleSelect = (questionId: string, value: number) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const isCategoryComplete = currentCategory.questions.every(q => answers[q.id] !== null);

  const handleNext = () => {
    if (currentCategoryIndex < DATA.length - 1) {
      setCurrentCategoryIndex(currentCategoryIndex + 1);
      window.scrollTo(0, 0);
    } else {
      setIsFinished(true);
      window.scrollTo(0, 0);
    }
  };

  const handleRestart = () => {
    const initial: Record<string, number | null> = {};
    DATA.forEach(category => {
      category.questions.forEach(q => {
        initial[q.id] = null;
      });
    });
    setAnswers(initial);
    setCurrentCategoryIndex(0);
    setIsFinished(false);
  };

  if (isFinished) {
    return (
      <main className="w-full max-w-[780px] mx-auto px-4 sm:px-6 pt-16 pb-16 min-h-screen flex flex-col items-center justify-center bg-white text-center">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#4a5260] mb-6">Congratulations!</h1>
        <p className="text-lg text-slate-600 mb-10 max-w-[500px]">
          You've completed the questionnaire. Here's a summary of your results based on the categories.
        </p>
        
        <div className="w-full space-y-6 mb-12">
          {DATA.map(category => {
            const score = category.questions.reduce((acc, q) => acc + (answers[q.id] || 0), 0);
            const maxScore = category.questions.length * 3;
            const percentage = Math.round(((score + maxScore) / (maxScore * 2)) * 100);
            
            return (
              <div key={category.id} className="bg-slate-50 rounded-xl p-6 border border-slate-100">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-[#4a5260]">{category.title}</h3>
                  <span className="text-sm font-semibold text-[#33a474]">{percentage}% Agree</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2.5">
                  <div 
                    className="bg-[#33a474] h-2.5 rounded-full transition-all duration-1000" 
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={handleRestart}
          className="px-8 py-3 text-white bg-[#33a474] hover:bg-[#2b8f64] rounded-full font-bold transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
        >
          Retake Test
        </button>
      </main>
    );
  }

  return (
    <main className="w-full max-w-[780px] mx-auto px-4 sm:px-6 pt-8 pb-16 min-h-screen flex flex-col bg-white">
      {/* Category Header */}
      <div className="text-center mb-4">
        <span className="text-xs font-bold uppercase tracking-widest text-[#33a474] opacity-80">
          Category: {currentCategory.title}
        </span>
        <div className="mt-2 flex justify-center gap-1">
          {DATA.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentCategoryIndex ? 'w-8 bg-[#33a474]' : 'w-2 bg-slate-200'}`}
            />
          ))}
        </div>
      </div>

      {/* Questionnaire List */}
      <div className="divide-y divide-[#e5e7eb]">
        {currentCategory.questions.map((q) => (
          <section key={q.id} className="py-10 sm:py-12 flex flex-col items-center text-center">
            <h2 className="text-[18px] sm:text-[20px] font-semibold text-[#4a5260] leading-snug max-w-[620px] mb-7">
              {q.text}
            </h2>

            <div className="w-full flex flex-col sm:flex-row items-center justify-center">
              <span className="hidden sm:inline-block text-[16px] font-semibold text-[#33a474] mr-6 select-none">
                Agree
              </span>

              <div className="flex items-center justify-center gap-3 sm:gap-[22px]" role="radiogroup">
                {SCALE_OPTIONS.map((opt) => {
                  const isSelected = answers[q.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={opt.label}
                      className={`likert-circle ${opt.sizeClass} ${opt.colorClass} ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => handleSelect(q.id, opt.value)}
                    >
                      {isSelected && (
                        <svg
                          className="check-icon text-white pointer-events-none"
                          width={opt.checkSize}
                          height={opt.checkSize}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>

              <span className="hidden sm:inline-block text-[16px] font-semibold text-[#6b3f57] ml-6 select-none">
                Disagree
              </span>

              <div className="flex sm:hidden items-center justify-between w-full max-w-[330px] mt-3 px-1">
                <span className="text-sm font-semibold text-[#33a474]">Agree</span>
                <span className="text-sm font-semibold text-[#6b3f57]">Disagree</span>
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Navigation Footer */}
      <div className="mt-12 flex justify-center">
        <button
          onClick={handleNext}
          disabled={!isCategoryComplete}
          className={`px-10 py-4 rounded-full font-bold text-white transition-all transform ${
            isCategoryComplete 
              ? 'bg-[#33a474] hover:bg-[#2b8f64] shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95' 
              : 'bg-slate-300 cursor-not-allowed opacity-70'
          }`}
        >
          {currentCategoryIndex === DATA.length - 1 ? 'Finish' : 'Next Category'}
        </button>
      </div>
    </main>
  );
}

export default App;
