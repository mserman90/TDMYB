import React, { useMemo, useState, memo } from 'react';
import { BarChart3, MapPin, TrendingUp, ArrowUpRight, CheckCircle2, Building2 } from 'lucide-react';
import { processChartData, ProvinceYearStat } from '../chartData';
import { ALL_CITY_COORDINATES } from '../cityCoordinates';
import { cityToSlug } from '../utils/unionSlug';

interface StatsAtlasProps {
  t: any;
  lang: string;
  onSelectUnionCity: (cityName: string) => void;
}

// Convert lat [35.8..42.2], lon [25.8..44.9] into SVG viewBox (0..920, 0..420)
function projectCoord(lat: number, lon: number): { x: number; y: number } {
  const minLon = 25.6;
  const maxLon = 45.0;
  const minLat = 35.7;
  const maxLat = 42.3;

  const x = 35 + ((lon - minLon) / (maxLon - minLon)) * 850;
  const y = 385 - ((lat - minLat) / (maxLat - minLat)) * 345;
  return { x, y };
}

export const StatsAtlas = memo(({ t, lang, onSelectUnionCity }: StatsAtlasProps) => {
  const { yearlyTrend, topProvinces, allProvinces2025 } = useMemo(() => processChartData(), []);
  const [selectedCity, setSelectedCity] = useState<string>('Samsun');
  const [hoveredYearIdx, setHoveredYearIdx] = useState<number | null>(null);

  const locale = lang === 'en' ? 'en-US' : 'tr-TR';

  const selectedProvinceData: ProvinceYearStat = useMemo(() => {
    const found = allProvinces2025.find(
      (p) => p.upperName === selectedCity.toLocaleUpperCase('tr-TR')
    );
    return found || topProvinces[0];
  }, [allProvinces2025, topProvinces, selectedCity]);

  const trendSummary = useMemo(() => {
    const y2010 = yearlyTrend.find((y) => y.year === 2010)?.count || 84726;
    const latest = yearlyTrend[yearlyTrend.length - 1]?.count || 161749;
    const peak = yearlyTrend.reduce((acc, cur) => (cur.count > acc.count ? cur : acc), yearlyTrend[0]);
    const growthPct = Math.round(((latest - y2010) / y2010) * 100);
    return { y2010, latest, peak, growthPct };
  }, [yearlyTrend]);

  // Build SVG Area/Line chart coordinates
  const chartPlot = useMemo(() => {
    const w = 640;
    const h = 220;
    const padX = 36;
    const padY = 24;
    const maxVal = Math.max(...yearlyTrend.map((d) => d.count), 200000);
    const minVal = 65000;

    const points = yearlyTrend.map((d, idx) => {
      const x = padX + (idx / Math.max(yearlyTrend.length - 1, 1)) * (w - padX * 2);
      const y = h - padY - ((d.count - minVal) / (maxVal - minVal)) * (h - padY * 2);
      return { ...d, x, y };
    });

    const linePath = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${h - padY} L ${points[0].x.toFixed(1)} ${h - padY} Z`;

    return { w, h, padX, padY, points, linePath, areaPath };
  }, [yearlyTrend]);

  // Province mini sparkline (2004-2025)
  const provinceSparkline = useMemo(() => {
    const hist = selectedProvinceData?.history || [];
    if (hist.length < 2) return '';
    const w = 240;
    const h = 56;
    const maxV = Math.max(...hist.map((d) => d.count), 10);
    return hist
      .map((d, idx) => {
        const x = (idx / (hist.length - 1)) * w;
        const y = h - 6 - (d.count / maxV) * (h - 12);
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [selectedProvinceData]);

  const maxProvinceCount = topProvinces[0]?.count || 19428;
  const activePoint =
    hoveredYearIdx !== null ? chartPlot.points[hoveredYearIdx] : chartPlot.points[chartPlot.points.length - 1];

  return (
    <section id="stats" className="py-12 sm:py-16 lg:py-24 bg-slate-900 text-white border-t border-slate-800">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
            <BarChart3 size={14} />
            {t.stats_section.badge}
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mb-3 sm:mb-4">
            {t.stats_section.title}
          </h2>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            {t.stats_section.subtitle}
          </p>
        </div>

        {/* Interactive Turkey Map + Selected Province Inspector */}
        <div className="grid lg:grid-cols-12 gap-5 sm:gap-6 mb-8 sm:mb-10">
          <div className="lg:col-span-8 bg-slate-800/70 border border-slate-700/80 rounded-2xl p-4 sm:p-6 shadow-xl">
            <div className="flex flex-wrap justify-between items-center gap-2.5 sm:gap-3 mb-4">
              <h3 className="font-bold text-base sm:text-lg text-white flex items-center gap-2">
                <MapPin size={18} className="text-emerald-400 shrink-0" />
                {t.stats_section.map_title}
              </h3>
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-emerald-400/30 inline-block"></span>
                  {t.stats_section.map_legend_member}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400/60 inline-block"></span>
                  {t.stats_section.map_legend_other}
                </span>
              </div>
            </div>

            <div className="relative w-full aspect-[16/10] sm:aspect-[920/420] bg-slate-900/90 rounded-xl border border-slate-700/60 overflow-hidden">
              <svg
                viewBox="0 0 920 420"
                preserveAspectRatio="xMidYMid meet"
                className="w-full h-full select-none"
                role="img"
                aria-label={t.stats_section.map_title}
              >
                <defs>
                  <radialGradient id="mapGlow" cx="50%" cy="50%" r="55%">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <rect width="920" height="420" fill="url(#mapGlow)" />

                {/* Subtle lat/lon reference grid */}
                {[90, 170, 250, 330].map((gy) => (
                  <line
                    key={`gy-${gy}`}
                    x1="25"
                    y1={gy}
                    x2="895"
                    y2={gy}
                    stroke="#1e293b"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                ))}
                {[150, 310, 470, 630, 790].map((gx) => (
                  <line
                    key={`gx-${gx}`}
                    x1={gx}
                    y1="25"
                    x2={gx}
                    y2="395"
                    stroke="#1e293b"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                ))}

                {/* Render all 81 provinces */}
                {allProvinces2025.map((prov) => {
                  const coords = ALL_CITY_COORDINATES[prov.upperName];
                  if (!coords) return null;
                  const { x, y } = projectCoord(coords[0], coords[1]);
                  const isSelected = prov.upperName === selectedProvinceData?.upperName;
                  const radius = Math.max(
                    prov.isMember ? 5.5 : 3.5,
                    Math.min(22, 4 + Math.sqrt(prov.count / maxProvinceCount) * 18)
                  );

                  return (
                    <g
                      key={prov.upperName}
                      onClick={() => setSelectedCity(prov.name)}
                      className="cursor-pointer group"
                      tabIndex={0}
                      role="button"
                      aria-label={`${prov.name}: ${prov.count.toLocaleString(locale)} ${t.stats_section.head_unit}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedCity(prov.name);
                        }
                      }}
                    >
                      {isSelected && (
                        <circle
                          cx={x}
                          cy={y}
                          r={radius + 7}
                          fill="none"
                          stroke="#34d399"
                          strokeWidth="2"
                          opacity="0.85"
                        />
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={Math.max(14, radius + 6)}
                        fill="transparent"
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r={radius}
                        fill={prov.isMember ? '#10b981' : '#64748b'}
                        fillOpacity={isSelected ? 0.98 : prov.isMember ? 0.8 : 0.45}
                        stroke={isSelected ? '#ffffff' : prov.isMember ? '#a7f3d0' : '#94a3b8'}
                        strokeWidth={isSelected ? 2 : 1}
                        className="transition-all duration-200 group-hover:fill-opacity-100"
                      />
                      {(prov.count >= 3500 || isSelected) && (
                        <text
                          x={x}
                          y={y - radius - 5}
                          textAnchor="middle"
                          fill={isSelected ? '#ffffff' : '#d1fae5'}
                          fontSize={isSelected ? '11' : '9.5'}
                          fontWeight="700"
                          className="pointer-events-none drop-shadow"
                        >
                          {prov.name}
                        </text>
                      )}
                      <title>
                        {`${prov.name}: ${prov.count.toLocaleString(locale)} ${t.stats_section.head_unit}`}
                      </title>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Right Panel: Selected Province Detail Card */}
          <div className="lg:col-span-4 bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-xl">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-1.5">
                {t.stats_section.selected_province}
              </span>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-5">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white truncate">
                  {selectedProvinceData?.name}
                </h3>
                <select
                  aria-label={t.stats_section.selected_province}
                  value={selectedProvinceData?.name || 'Samsun'}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-slate-200 text-base sm:text-xs rounded-lg px-3 py-2 sm:px-2.5 sm:py-1.5 min-h-11 sm:min-h-9 w-full sm:w-auto sm:max-w-[190px] focus:outline-none focus:border-emerald-400"
                >
                  {allProvinces2025.map((p) => (
                    <option key={p.upperName} value={p.name}>
                      {p.name} ({p.count.toLocaleString(locale)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 mb-5">
                <div className="bg-slate-900/80 border border-slate-700/70 rounded-xl p-4">
                  <div className="text-xs text-slate-400 mb-1">{t.stats_section.buffalo_count}</div>
                  <div className="text-3xl font-extrabold text-emerald-400">
                    {selectedProvinceData?.count.toLocaleString(locale)}{' '}
                    <span className="text-sm font-semibold text-slate-300">
                      {t.stats_section.head_unit}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-900/80 border border-slate-700/70 rounded-xl p-4">
                  <div className="text-xs text-slate-400 mb-1.5">{t.stats_section.union_status}</div>
                  {selectedProvinceData?.isMember ? (
                    <div className="inline-flex items-center gap-2 text-sm font-bold text-emerald-300">
                      <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                      {t.stats_section.union_active}
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-400">
                      <Building2 size={16} className="text-slate-500 shrink-0" />
                      {t.stats_section.union_none}
                    </div>
                  )}
                </div>
              </div>

              {/* 2004-2025 Mini Trend Sparkline for Selected Province */}
              {provinceSparkline && (
                <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3.5 mb-5">
                  <div className="flex justify-between text-[11px] text-slate-400 mb-2">
                    <span>2004: {selectedProvinceData.history[0]?.count.toLocaleString(locale)}</span>
                    <span>2025: {selectedProvinceData.count.toLocaleString(locale)}</span>
                  </div>
                  <svg viewBox="0 0 240 56" className="w-full h-12 overflow-visible">
                    <path
                      d={provinceSparkline}
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </div>

            {selectedProvinceData?.isMember && (
              <div className="flex flex-col gap-2">
                <a
                  href={`#birlik/${cityToSlug(selectedProvinceData.name)}`}
                  className="w-full min-h-11 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
                >
                  {lang === 'en' ? 'Open Union Portal' : 'İl Birliği Sayfasını Aç'}
                  <ArrowUpRight size={16} />
                </a>
                <button
                  type="button"
                  onClick={() => onSelectUnionCity(selectedProvinceData.name)}
                  className="w-full min-h-10 py-2 px-4 bg-slate-900 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {t.stats_section.go_to_union}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Row: National Yearly Trend Chart + Top Member Provinces Bar List */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* National Trend Chart (2004 - 2025) */}
          <div className="lg:col-span-7 bg-slate-800/70 border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h3 className="font-bold text-base sm:text-lg flex items-center gap-2">
                  <TrendingUp size={18} className="text-emerald-400" />
                  {t.stats_section.trend_title}
                </h3>
                {activePoint && (
                  <span className="bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 px-3 py-1 rounded-full text-xs font-bold">
                    {activePoint.year}: {activePoint.count.toLocaleString(locale)}{' '}
                    {t.stats_section.head_unit}
                  </span>
                )}
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartPlot.w} ${chartPlot.h}`}
                  className="w-full h-auto"
                  onMouseLeave={() => setHoveredYearIdx(null)}
                >
                  <defs>
                    <linearGradient id="trendArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  <path d={chartPlot.areaPath} fill="url(#trendArea)" />
                  <path
                    d={chartPlot.linePath}
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {chartPlot.points.map((pt, idx) => {
                    const isActive = activePoint?.year === pt.year;
                    const showYearLabel = idx === 0 || idx === chartPlot.points.length - 1 || pt.year % 5 === 0;
                    return (
                      <g
                        key={pt.year}
                        onMouseEnter={() => setHoveredYearIdx(idx)}
                        onClick={() => setHoveredYearIdx(idx)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={pt.x - 10}
                          y={0}
                          width={20}
                          height={chartPlot.h}
                          fill="transparent"
                        />
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isActive ? 5.5 : 3}
                          fill={isActive ? '#ffffff' : '#10b981'}
                          stroke="#064e3b"
                          strokeWidth="1.5"
                        />
                        {showYearLabel && (
                          <text
                            x={pt.x}
                            y={chartPlot.h - 4}
                            textAnchor="middle"
                            fill="#94a3b8"
                            fontSize="10"
                            fontWeight="600"
                          >
                            {pt.year}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-700/70">
              <div className="bg-slate-900/70 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">{t.stats_section.change_since_2010}</div>
                <div className="text-lg sm:text-xl font-extrabold text-emerald-400">
                  +{trendSummary.growthPct}%{' '}
                  <span className="text-xs font-normal text-slate-400">
                    ({trendSummary.y2010.toLocaleString(locale)} → {trendSummary.latest.toLocaleString(locale)})
                  </span>
                </div>
              </div>
              <div className="bg-slate-900/70 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">{t.stats_section.peak_year}</div>
                <div className="text-lg sm:text-xl font-extrabold text-white">
                  {trendSummary.peak.year}{' '}
                  <span className="text-xs font-normal text-emerald-300">
                    ({trendSummary.peak.count.toLocaleString(locale)} {t.stats_section.head_unit})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Top 10 Member Provinces Bar Ranking */}
          <div className="lg:col-span-5 bg-slate-800/70 border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl">
            <h3 className="font-bold text-base sm:text-lg mb-4">{t.stats_section.top_title}</h3>
            <div className="space-y-3">
              {topProvinces.slice(0, 8).map((prov, idx) => {
                const widthPct = Math.max(8, Math.round((prov.count / maxProvinceCount) * 100));
                const isSelected = prov.upperName === selectedProvinceData?.upperName;
                return (
                  <button
                    key={prov.upperName}
                    type="button"
                    onClick={() => setSelectedCity(prov.name)}
                    className={`w-full min-h-11 text-left group p-2.5 rounded-lg transition-colors cursor-pointer ${
                      isSelected ? 'bg-emerald-900/40 ring-1 ring-emerald-500/40' : 'hover:bg-slate-700/40'
                    }`}
                  >
                    <div className="flex justify-between text-xs sm:text-sm font-semibold mb-1">
                      <span className="text-slate-100 group-hover:text-emerald-300">
                        {idx + 1}. {prov.name}
                      </span>
                      <span className="text-emerald-300 font-bold">
                        {prov.count.toLocaleString(locale)} {t.stats_section.head_unit}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 rounded-full transition-all duration-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

StatsAtlas.displayName = 'StatsAtlas';
