import React, { useState, useMemo, memo } from 'react';
import { Calculator, RotateCcw, Printer, Info, CheckSquare } from 'lucide-react';

interface SubsidyCalculatorProps {
  t: any;
  lang: string;
}

export const SubsidyCalculator = memo(({ t, lang }: SubsidyCalculatorProps) => {
  const [dams, setDams] = useState<number>(10);
  const [calves, setCalves] = useState<number>(8);
  const [aiCalves, setAiCalves] = useState<number>(4);
  const [milkLiters, setMilkLiters] = useState<number>(9000);
  const [isHerdBook, setIsHerdBook] = useState<boolean>(true);
  const [isFamilyOrYoungBonus, setIsFamilyOrYoungBonus] = useState<boolean>(false);
  const [isVaccineComplete, setIsVaccineComplete] = useState<boolean>(true);

  const locale = lang === 'en' ? 'en-US' : 'tr-TR';

  const breakdown = useMemo(() => {
    const safeDams = Math.max(0, Math.min(2000, Number(dams) || 0));
    const safeCalves = Math.max(0, Math.min(2000, Number(calves) || 0));
    const safeAiCalves = Math.max(0, Math.min(safeCalves, Number(aiCalves) || 0));
    const safeMilk = Math.max(0, Math.min(2000000, Number(milkLiters) || 0));

    // Reference unit rates (TL) aligned with Ministry water buffalo breeding & calf support tiers
    const damBasePerHead = isHerdBook ? 2400 : 1200;
    const damTotal = safeDams * damBasePerHead;

    // Buffalo calf base support (2x cattle calf base) + family/young/women multiplier + vaccine requirement
    const calfBaseUnit = isVaccineComplete ? 2000 : 1000;
    const familyMultiplier = isFamilyOrYoungBonus ? 1.7 : 1.0;
    const calfTotal = Math.round(safeCalves * calfBaseUnit * familyMultiplier);

    // Artificial insemination & herd book pedigree bonus per AI calf
    const aiUnitBonus = (isHerdBook ? 1600 : 800) + 1000;
    const aiTotal = safeAiCalves * aiUnitBonus;

    // Raw buffalo milk marketing support (higher value-added buffalo milk coefficient per liter)
    const milkPerLiter = isHerdBook ? 2.5 : 1.8;
    const milkTotal = Math.round(safeMilk * milkPerLiter);

    const grandTotal = damTotal + calfTotal + aiTotal + milkTotal;

    return {
      damTotal,
      calfTotal,
      aiTotal,
      milkTotal,
      grandTotal,
    };
  }, [dams, calves, aiCalves, milkLiters, isHerdBook, isFamilyOrYoungBonus, isVaccineComplete]);

  const formatTL = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0,
    }).format(amount);

  const handleReset = () => {
    setDams(10);
    setCalves(8);
    setAiCalves(4);
    setMilkLiters(9000);
    setIsHerdBook(true);
    setIsFamilyOrYoungBonus(false);
    setIsVaccineComplete(true);
  };

  return (
    <section id="calculator" className="py-12 sm:py-16 lg:py-24 bg-emerald-50/60 border-t border-emerald-100">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-3">
            <Calculator size={14} />
            {t.calculator.badge}
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mb-3 sm:mb-4">
            {t.calculator.title}
          </h2>
          <p className="text-gray-600 text-sm md:text-base">{t.calculator.subtitle}</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Form Inputs */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-8 space-y-5 sm:space-y-6">
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label
                  htmlFor="calc-dams"
                  className="block text-xs font-bold uppercase tracking-wide text-gray-700 mb-2"
                >
                  {t.calculator.dams_label}
                </label>
                <input
                  id="calc-dams"
                  type="number"
                  min={0}
                  max={2000}
                  value={dams}
                  onChange={(e) => setDams(Math.max(0, parseInt(e.target.value || '0', 10)))}
                  className="w-full min-h-12 px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 font-bold text-base text-gray-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-calves"
                  className="block text-xs font-bold uppercase tracking-wide text-gray-700 mb-2"
                >
                  {t.calculator.calves_label}
                </label>
                <input
                  id="calc-calves"
                  type="number"
                  min={0}
                  max={2000}
                  value={calves}
                  onChange={(e) => {
                    const nextCalves = Math.max(0, parseInt(e.target.value || '0', 10));
                    setCalves(nextCalves);
                    if (aiCalves > nextCalves) setAiCalves(nextCalves);
                  }}
                  className="w-full min-h-12 px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 font-bold text-base text-gray-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-ai-calves"
                  className="block text-xs font-bold uppercase tracking-wide text-gray-700 mb-2"
                >
                  {t.calculator.ai_calves_label}
                </label>
                <input
                  id="calc-ai-calves"
                  type="number"
                  min={0}
                  max={calves}
                  value={aiCalves}
                  onChange={(e) =>
                    setAiCalves(Math.min(calves, Math.max(0, parseInt(e.target.value || '0', 10))))
                  }
                  className="w-full min-h-12 px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 font-bold text-base text-gray-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-milk"
                  className="block text-xs font-bold uppercase tracking-wide text-gray-700 mb-2"
                >
                  {t.calculator.milk_tons_label}
                </label>
                <input
                  id="calc-milk"
                  type="number"
                  min={0}
                  step={500}
                  max={2000000}
                  value={milkLiters}
                  onChange={(e) => setMilkLiters(Math.max(0, parseInt(e.target.value || '0', 10)))}
                  className="w-full min-h-12 px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 font-bold text-base text-gray-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-gray-100">
              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-gray-100 bg-emerald-50/40 hover:bg-emerald-50 cursor-pointer transition-colors min-h-12">
                <input
                  type="checkbox"
                  checked={isHerdBook}
                  onChange={(e) => setIsHerdBook(e.target.checked)}
                  className="mt-0.5 w-5 h-5 shrink-0 accent-emerald-600 rounded cursor-pointer"
                />
                <span className="text-sm font-semibold text-gray-800">
                  {t.calculator.herd_book_label}
                </span>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-gray-100 bg-gray-50/60 hover:bg-gray-100/70 cursor-pointer transition-colors min-h-12">
                <input
                  type="checkbox"
                  checked={isFamilyOrYoungBonus}
                  onChange={(e) => setIsFamilyOrYoungBonus(e.target.checked)}
                  className="mt-0.5 w-5 h-5 shrink-0 accent-emerald-600 rounded cursor-pointer"
                />
                <span className="text-sm font-semibold text-gray-800">
                  {t.calculator.family_farm_label}
                </span>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-gray-100 bg-gray-50/60 hover:bg-gray-100/70 cursor-pointer transition-colors min-h-12">
                <input
                  type="checkbox"
                  checked={isVaccineComplete}
                  onChange={(e) => setIsVaccineComplete(e.target.checked)}
                  className="mt-0.5 w-5 h-5 shrink-0 accent-emerald-600 rounded cursor-pointer"
                />
                <span className="text-sm font-semibold text-gray-800">
                  {t.calculator.vaccine_done_label}
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="min-h-11 flex-1 sm:flex-none inline-flex items-center justify-center gap-2 text-xs font-bold text-gray-600 hover:text-emerald-700 px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer"
              >
                <RotateCcw size={14} />
                {t.calculator.reset_btn}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-11 flex-1 sm:flex-none inline-flex items-center justify-center gap-2 text-xs font-bold text-emerald-800 hover:text-emerald-900 px-4 py-2.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 transition-colors cursor-pointer"
              >
                <Printer size={14} />
                {t.calculator.print_btn}
              </button>
            </div>
          </div>

          {/* Right Breakdown Summary */}
          <div className="lg:col-span-5 bg-emerald-900 text-white rounded-2xl p-5 sm:p-8 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2">
                <CheckSquare size={15} />
                {t.calculator.result_title}
              </div>
              <div className="text-sm text-emerald-200 mb-1">{t.calculator.total_label}</div>
              <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-6 break-words">
                {formatTL(breakdown.grandTotal)}
              </div>

              <div className="space-y-3 border-t border-emerald-800 pt-5 text-sm">
                <div className="flex justify-between items-center gap-3 py-2 border-b border-emerald-800/60">
                  <span className="text-emerald-100">{t.calculator.dam_support}</span>
                  <span className="font-bold text-white text-right shrink-0">{formatTL(breakdown.damTotal)}</span>
                </div>
                <div className="flex justify-between items-center gap-3 py-2 border-b border-emerald-800/60">
                  <span className="text-emerald-100">{t.calculator.calf_support}</span>
                  <span className="font-bold text-white text-right shrink-0">{formatTL(breakdown.calfTotal)}</span>
                </div>
                <div className="flex justify-between items-center gap-3 py-2 border-b border-emerald-800/60">
                  <span className="text-emerald-100">{t.calculator.ai_support}</span>
                  <span className="font-bold text-white text-right shrink-0">{formatTL(breakdown.aiTotal)}</span>
                </div>
                <div className="flex justify-between items-center gap-3 py-2">
                  <span className="text-emerald-100">{t.calculator.milk_support}</span>
                  <span className="font-bold text-white text-right shrink-0">{formatTL(breakdown.milkTotal)}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-emerald-800 flex items-start gap-2.5 text-xs text-emerald-200/90 leading-relaxed">
              <Info size={16} className="shrink-0 mt-0.5 text-emerald-300" />
              <p>{t.calculator.disclaimer}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

SubsidyCalculator.displayName = 'SubsidyCalculator';
