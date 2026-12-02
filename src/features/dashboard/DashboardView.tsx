import React, { useEffect, useState } from 'react';
import { 
  Smile, 
  Moon, 
  Activity, 
  Flame, 
  Sparkles, 
  BookOpen, 
  Bot, 
  BarChart3, 
  ArrowRight, 
  CheckCircle, 
  Calendar, 
  ShieldAlert, 
  Heart,
  TrendingUp,
  Brain,
  RefreshCw,
  Info,
  Clock3,
  X
} from 'lucide-react';
import { User, CheckIn, Language, ScreeningAttempt } from '../../types';
import { translations } from '../../data/translations';
import { apiUrl } from '../../utils/api';
import { getDhakaCheckInDate } from '../../utils/checkInDate';

const heroImages = [
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1800&q=85',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1800&q=85',
  'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1800&q=85',
];

interface DashboardViewProps {
  currentUser: User | null;
  checkIns: CheckIn[];
  screenings: ScreeningAttempt[];
  onNavigate: (tab: string) => void;
  onRefreshScreenings: () => void;
  language: Language;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  checkIns,
  screenings,
  onNavigate,
  onRefreshScreenings,
  language,
}) => {
  const t = translations[language];
  const isBn = language === 'bn';
  const [showScreeningInfo, setShowScreeningInfo] = useState(false);
  const [showCheckInHistory, setShowCheckInHistory] = useState(false);
  const [guidance, setGuidance] = useState<{ summary: string; recommendations: string[]; source?: string } | null>(null);
  const [guidanceLoading, setGuidanceLoading] = useState(false);
  const [guidanceError, setGuidanceError] = useState(false);
  const [activeHeroImage, setActiveHeroImage] = useState(0);

  const getCheckInTimestamp = (checkIn: CheckIn) =>
    new Date(checkIn.updatedAt || checkIn.createdAt || checkIn.date).getTime();
  const sortedCheckIns = [...checkIns].sort((a, b) => getCheckInTimestamp(a) - getCheckInTimestamp(b));
  const latestCheckIn = sortedCheckIns.length > 0 ? sortedCheckIns[sortedCheckIns.length - 1] : null;
  const hasCheckIn = !!latestCheckIn;
  const moodScore = latestCheckIn ? latestCheckIn.mood : 0;
  const stressScore = latestCheckIn ? latestCheckIn.stressLevel : 0;
  const sleepHours = latestCheckIn ? latestCheckIn.sleepHours : 0;
  const firstRecentDate = new Date(`${getDhakaCheckInDate()}T00:00:00.000Z`);
  firstRecentDate.setUTCDate(firstRecentDate.getUTCDate() - 6);
  const firstRecentDateKey = firstRecentDate.toISOString().slice(0, 10);
  const getCheckInDateKey = (checkIn: CheckIn) => {
    const dateKey = checkIn.date.slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(dateKey) ? dateKey : '';
  };
  const archivedCheckInCount = checkIns.filter(checkIn => {
    const dateKey = getCheckInDateKey(checkIn);
    return dateKey !== '' && dateKey < firstRecentDateKey;
  }).length;

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveHeroImage(index => (index + 1) % heroImages.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!showCheckInHistory) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowCheckInHistory(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [showCheckInHistory]);

  useEffect(() => {
    if (checkIns.length === 0 && screenings.length === 0) {
      setGuidance(null);
      setGuidanceError(false);
      return;
    }

    const controller = new AbortController();
    const loadGuidance = async () => {
      setGuidanceLoading(true);
      setGuidanceError(false);
      try {
        const response = await fetch(apiUrl('/api/stress-analysis'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            checkIns: sortedCheckIns.slice(-10).reverse().map(({ date, mood, moodLabel, sleepHours: hours, sleepQuality, stressLevel: stress, energyLevel, focusLevel, tags, createdAt, updatedAt }) => ({
              date,
              mood,
              moodLabel,
              sleepHours: hours,
              sleepQuality,
              stressLevel: stress,
              energyLevel,
              focusLevel,
              tags,
              createdAt,
              updatedAt,
            })),
            screenings: [...screenings]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 10)
              .map(({ instrumentTitle, date, totalScore, maxScore, band, recommendation, flaggedSafetyQuestion }) => ({
                instrumentTitle,
                date,
                totalScore,
                maxScore,
                band,
                recommendation,
                flaggedSafetyQuestion,
              })),
            language,
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to load dashboard guidance');
        if (typeof data.summary !== 'string' || !Array.isArray(data.recommendations)) {
          throw new Error('Dashboard guidance response is invalid');
        }
        setGuidance({
          summary: data.summary,
          recommendations: data.recommendations.filter((item: unknown): item is string => typeof item === 'string'),
          source: data.source,
        });
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
        setGuidanceError(true);
      } finally {
        if (!controller.signal.aborted) setGuidanceLoading(false);
      }
    };

    void loadGuidance();
    return () => controller.abort();
  }, [checkIns, screenings, language]);

  const getMoodEmoji = (val: number) => {
    switch (val) {
      case 5: return '😄';
      case 4: return '🙂';
      case 3: return '😐';
      case 2: return '😔';
      case 1: return '😢';
      default: return '🌱';
    }
  };

  const getMoodText = (val: number) => {
    switch (val) {
      case 5: return isBn ? 'খুবই উৎফুল্ল' : 'Very Happy';
      case 4: return isBn ? 'ভালো ও শান্ত' : 'Good & Balanced';
      case 3: return isBn ? 'স্বাভাবিক' : 'Neutral';
      case 2: return isBn ? 'বিষণ্ণ / ক্লান্ত' : 'Down / Fatigued';
      case 1: return isBn ? 'কষ্টদায়ক' : 'Struggling';
      default: return isBn ? 'চেক-ইন হয়নি' : 'Not recorded';
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Banner & Greeting */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute inset-0" aria-hidden="true">
          {heroImages.map((image, index) => (
            <img
              key={image}
              src={image}
              alt=""
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                index === activeHeroImage ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/85 via-emerald-900/70 to-teal-950/55" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.dashboard.welcome} {currentUser?.name || (isBn ? 'বন্ধু' : 'Friend')}! 💚
            </h1>
            <p className="text-emerald-100 text-sm max-w-xl">
              {t.dashboard.greetingSub}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 px-4 py-3 rounded-2xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-900 flex items-center justify-center font-black">
                <Flame className="w-5 h-5 fill-slate-900" />
              </div>
              <div>
                <div className="text-xs text-emerald-100 font-medium">{t.dashboard.streak}</div>
                <div className="text-xl font-bold">{currentUser?.streakDays ?? 0} {isBn ? 'দিন' : 'Days'}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowScreeningInfo(previous => !previous)}
              className="bg-white/10 hover:bg-white/20 border border-white/20 px-3 py-3 rounded-2xl text-left transition"
              aria-expanded={showScreeningInfo}
              title={isBn ? 'টেস্টের সময়সূচি সম্পর্কে জানুন' : 'Learn about test scheduling'}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isBn ? 'টেস্টের সময়সূচি' : 'Test schedule'}</span>
              </div>
              <div className="text-[10px] text-emerald-100 mt-1">
                {isBn ? 'কী হবে?' : 'What happens?'}
              </div>
            </button>
          </div>
        </div>
        {showScreeningInfo && (
          <div className="relative z-10 mt-5 max-w-xl ml-auto rounded-2xl bg-white/95 text-slate-700 p-4 shadow-lg text-xs">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {isBn
                  ? 'প্রতিটি Mental Health Test আলাদাভাবে ৭ দিন পরপর করা যায়। প্রথমবার এখনই test শুরু করা যাবে।'
                  : 'Each mental-health test can be taken once every 7 days. You can start each test immediately the first time.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onRefreshScreenings}
              className="mt-3 ml-6 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 text-[11px] font-bold text-emerald-700 transition"
            >
              {isBn ? 'Test schedule দেখুন' : 'View test schedule'}
            </button>
            <div className="mt-3 ml-6 flex flex-wrap gap-2">
              {[
                { label: 'PHQ-9', labelBn: 'PHQ-9' },
                { label: 'GAD-7', labelBn: 'GAD-7' },
                { label: 'Burnout', labelBn: 'বার্নআউট' },
              ].map((test) => (
                <button
                  key={test.label}
                  type="button"
                  onClick={onRefreshScreenings}
                  className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white transition"
                >
                  {isBn ? test.labelBn : test.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3 Overview Indicator Cards (Based on user actual logs) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Mood Card */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-emerald-100 dark:border-slate-700 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {t.dashboard.currentMood}
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {hasCheckIn ? (
                <>
                  <span className="text-2xl">{getMoodEmoji(moodScore)}</span>
                  <span>{getMoodText(moodScore)}</span>
                </>
              ) : (
                <span className="text-slate-400 text-base font-medium">{isBn ? 'চেক-ইন করা হয়নি' : 'No check-in'}</span>
              )}
            </div>
            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1 font-medium">
              <TrendingUp className="w-3 h-3" />
              <span>
                {hasCheckIn
                  ? (isBn ? 'সর্বশেষ চেক-ইন অনুযায়ী' : 'From your latest log')
                  : (isBn ? 'আজকের অনুভূতি লগ করুন' : 'Record today’s feeling')}
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            <Smile className="w-6 h-6" />
          </div>
        </div>

        {/* Stress Card */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-emerald-100 dark:border-slate-700 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {t.dashboard.stressLevel}
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {hasCheckIn ? (
                <>
                  <span>{stressScore}/10</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    stressScore <= 4
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                      : stressScore <= 7
                        ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                        : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                  }`}>
                    {stressScore <= 4
                      ? (isBn ? 'কম চাপ' : 'Low Stress')
                      : stressScore <= 7
                        ? (isBn ? 'মাঝারি' : 'Moderate')
                        : (isBn ? 'উচ্চ চাপ' : 'High Stress')}
                  </span>
                </>
              ) : (
                <span className="text-slate-400 text-base font-medium">—/10</span>
              )}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {hasCheckIn
                ? (isBn ? 'স্বাভাবিক স্বস্তিময় অবস্থা' : 'Self-reported tone')
                : (isBn ? 'মানসিক চাপ পরীক্ষা করুন' : 'Assess your stress')}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        {/* Sleep Card */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-emerald-100 dark:border-slate-700 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {t.dashboard.sleepLastNight}
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {hasCheckIn ? (
                <>
                  <span>{sleepHours} {isBn ? 'ঘণ্টা' : 'Hours'}</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300">
                    {sleepHours >= 7 ? (isBn ? 'পর্যাপ্ত' : 'Restful') : (isBn ? 'স্বল্প ঘুম' : 'Short')}
                  </span>
                </>
              ) : (
                <span className="text-slate-400 text-base font-medium">{isBn ? 'লগ করা হয়নি' : 'Not logged'}</span>
              )}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {hasCheckIn
                ? (isBn ? 'ঘুমের মান ট্র্যাক করা হয়েছে' : 'Circadian recovery logged')
                : (isBn ? 'ঘুমের সময় যোগ করুন' : 'Log sleep duration')}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <Moon className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Quick Actions + 7-Day Trend Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 7-Day Trend Preview (Left 7 Cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-800 p-6 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-6">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {isBn ? 'গত ৭ দিনের মেজাজ ও ঘুমের ধারা' : '7-Day Wellness & Mood Rhythm'}
              </h3>
              <p className="text-xs text-slate-500">
                {isBn ? 'স্বাভাবিক পরিবর্তন ও দৈনন্দিন ভারসাম্য' : 'Recent self-reported check-in trajectory'}
              </p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto sm:shrink-0">
              <button
                type="button"
                onClick={() => setShowCheckInHistory(true)}
                aria-haspopup="dialog"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
              >
                <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'ইতিহাস' : 'History'}</span>
                {archivedCheckInCount > 0 && (
                  <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] leading-none dark:bg-emerald-900">
                    {archivedCheckInCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => onNavigate('reports')}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
              >
                <span>{isBn ? 'পূর্ণ রিপোর্ট' : 'Full Analytics'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Clean Custom SVG Bar/Line Chart or Empty Onboarding Card */}
          {checkIns.length === 0 ? (
            <div className="h-48 w-full flex flex-col items-center justify-center text-center p-6 bg-slate-50/70 dark:bg-slate-900/50 rounded-2xl border border-dashed border-emerald-200 dark:border-slate-700 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">
                  {isBn ? 'এখনো কোনো চেক-ইন রেকর্ড নেই' : 'No Check-in Records Yet'}
                </h4>
                <p className="text-[11px] text-slate-500 max-w-sm">
                  {isBn 
                    ? 'আপনার মেজাজ, ঘুম ও মানসিক চাপ লগ করতে প্রথম চেক-ইন সম্পন্ন করুন।'
                    : 'Log your daily mood, sleep, and stress to unlock your dynamic trends.'}
                </p>
              </div>
              <button
                onClick={() => onNavigate('assessment')}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition flex items-center gap-1.5"
              >
                <span>{isBn ? 'প্রথম চেক-ইন শুরু করুন' : 'Take First Check-In'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="h-48 w-full pt-4">
              <div className="flex items-end justify-between h-36 gap-2 border-b border-slate-200 dark:border-slate-700 pb-2 px-2">
                {sortedCheckIns.slice(-7).map((c, idx) => {
                  const dayName = new Date(c.date).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', { weekday: 'short' });
                  const heightPercent = (c.mood / 5) * 100;
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                      <div className="text-[10px] font-bold text-slate-400 group-hover:text-emerald-600 transition">
                        {c.mood}/5
                      </div>
                      <div className="w-full max-w-[32px] bg-emerald-100 dark:bg-emerald-950 rounded-t-lg relative h-32 flex items-end overflow-hidden">
                        <div 
                          style={{ height: `${heightPercent}%` }}
                          className="w-full bg-gradient-to-t from-emerald-600 to-teal-400 rounded-t-lg transition-all duration-500 group-hover:brightness-110"
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        {dayName}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-2">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" />
                  {isBn ? 'মেজাজের সূচক (Mood)' : 'Mood Score (1-5)'}
                </span>
                <span>{isBn ? 'প্রতিদিনের চেক-ইনের ভিত্তিতে সংগৃহীত' : 'Self-reported check-ins'}</span>
              </div>
            </div>
          )}

          <section className="p-5 sm:p-6 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-purple-800 dark:text-purple-300">
                  {isBn
                    ? 'সর্বশেষ Mind Status check-in ও মানসিক স্বাস্থ্য টেস্টের ফল দেখে তৈরি'
                    : 'Based on your latest Mind Status check-in and mental wellness test results'}
                </p>
              </div>
            </div>
            {guidanceLoading ? (
              <p className="text-xs text-slate-600 dark:text-slate-300 pl-12">
                {isBn ? 'আপনার তথ্য বিশ্লেষণ করা হচ্ছে…' : 'Reviewing your results…'}
              </p>
            ) : guidanceError ? (
              <p role="alert" className="text-xs text-rose-700 dark:text-rose-300 pl-12">
                {isBn ? 'এই মুহূর্তে পরামর্শ আনা যাচ্ছে না। পরে আবার চেষ্টা করুন।' : 'Guidance is unavailable right now. Please try again later.'}
              </p>
            ) : guidance ? (
              <div className="pl-12 space-y-2">
                <p className="text-xs text-slate-700 dark:text-slate-200">{guidance.summary}</p>
                {guidance.recommendations.length > 0 && (
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-200">
                    {guidance.recommendations.map((recommendation, index) => (
                      <li key={`${index}-${recommendation}`}>{recommendation}</li>
                    ))}
                  </ul>
                )}
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {isBn ? 'এটি স্ব-প্রতিবেদিত তথ্যভিত্তিক সহায়ক পরামর্শ, রোগ নির্ণয় নয়।' : 'Supportive guidance from self-reported data, not a diagnosis.'}
                  {guidance.source && guidance.source !== 'local-check-in-summary' && guidance.source !== 'mindcare_compassionate_engine'
                    ? (isBn ? ' চ্যাটবট বিশ্লেষণ ব্যবহার করা হয়েছে।' : ' Chatbot analysis was used.')
                    : ''}
                </p>
              </div>
            ) : (
              <div className="pl-12 flex flex-wrap items-center gap-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {isBn ? 'ব্যক্তিগত পরামর্শ পেতে একটি Mind Status check-in বা মানসিক স্বাস্থ্য টেস্ট সম্পন্ন করুন।' : 'Complete a Mind Status check-in or a mental wellness test to get personalized guidance.'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate(checkIns.length === 0 ? 'screenings' : 'assessment')}
                  className="text-xs font-bold text-purple-700 dark:text-purple-300 hover:underline"
                >
                  {isBn ? 'শুরু করুন →' : 'Get started →'}
                </button>
              </div>
            )}
          </section>

          {/* Banner */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Heart className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-xs text-emerald-950 dark:text-emerald-200">
                  {isBn ? 'আজকের শ্বাস-প্রশ্বাস অনুশীলন' : 'Today’s Calming Moment'}
                </div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  {isBn ? '৪-৭-৮ ব্রিদিং অনুশীলনে মাত্র ৩ মিনিটে মন শান্ত করুন' : 'Spend 3 minutes on 4-7-8 breathing to regulate cortisol'}
                </div>
              </div>
            </div>
            <button
              onClick={() => onNavigate('activities')}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition shrink-0"
            >
              {isBn ? 'শুরু করুন' : 'Start'}
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            {t.dashboard.quickActions}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {/* Check-in */}
            <button
              onClick={() => onNavigate('assessment')}
              className="w-full p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:shadow-md transition text-left flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center">
                  <Smile className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-emerald-600 transition">
                    {t.dashboard.takeAssessment}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isBn ? 'দৈনিক মেজাজ, ঘুম ও চাপ নির্ধারণ' : 'Log mood, stress & sleep'}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition" />
            </button>

            {/* Chat with the chatbot */}
            <button
              onClick={() => onNavigate('ai-assistant')}
              className="w-full p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:shadow-md transition text-left flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-purple-600 transition">
                    {t.dashboard.chatWithAI}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isBn ? 'সহানুভূতিশীল পরামর্শ নিন' : 'Empathetic wellness guidance'}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-1 transition" />
            </button>

            {/* Write Journal */}
            <button
              onClick={() => onNavigate('journal')}
              className="w-full p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:shadow-md transition text-left flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-teal-600 transition">
                    {t.dashboard.writeJournal}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isBn ? 'মন খুলে ব্যক্তিগত ডায়েরি লিখুন' : 'Private thoughts & gratitude'}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-1 transition" />
            </button>

            {/* Screenings */}
            <button
              onClick={() => onNavigate('screenings')}
              className="w-full p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:shadow-md transition text-left flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 flex items-center justify-center">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-blue-600 transition">
                    {isBn ? 'মানসিক স্বাস্থ্য টেস্ট (PHQ-9/GAD-7)' : 'Mental Health Tests (PHQ-9/GAD-7)'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isBn ? 'বৈজ্ঞানিক নন-ডায়াগনস্টিক টেস্ট' : 'Evidence-informed self screener'}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition" />
            </button>
          </div>
        </div>
      </div>

      {/* Non-Diagnostic Disclaimer Card */}
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-3">
        <Heart className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {isBn ? 'গোপনীয়তা ও স্বাস্থ্যনীতি:' : 'Privacy & Safety Principle:'}
          </span>{' '}
          {t.dashboard.disclaimerNotice}
        </div>
      </div>

      {showCheckInHistory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dashboard-check-in-history-title"
          onMouseDown={event => {
            if (event.target === event.currentTarget) setShowCheckInHistory(false);
          }}
        >
          <section className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <header className="flex items-start justify-between gap-4 border-b border-slate-100 p-4 dark:border-slate-800 sm:p-5">
              <div>
                <h2 id="dashboard-check-in-history-title" className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {isBn ? 'Mind Status check-in ইতিহাস' : 'Mind Status Check-in History'}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {isBn
                    ? `${checkIns.length}টি মোট রেকর্ড · ${archivedCheckInCount}টি ৭ দিনের পুরোনো`
                    : `${checkIns.length} total records · ${archivedCheckInCount} older than 7 days`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCheckInHistory(false)}
                aria-label={isBn ? 'ইতিহাস বন্ধ করুন' : 'Close history'}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </header>

            <div className="min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5">
              {sortedCheckIns.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center dark:border-slate-700">
                  <Clock3 className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
                  <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {isBn ? 'এখনও কোনো check-in সংরক্ষিত নেই।' : 'No check-ins have been saved yet.'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {[...sortedCheckIns].reverse().map(checkIn => {
                    const dateKey = getCheckInDateKey(checkIn);
                    const isArchived = dateKey !== '' && dateKey < firstRecentDateKey;
                    return (
                      <article key={checkIn.id} className="space-y-3 py-4 first:pt-0 last:pb-0">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl" aria-hidden="true">
                              {checkIn.mood === 5 ? '😄' : checkIn.mood === 4 ? '🙂' : checkIn.mood === 3 ? '😐' : checkIn.mood === 2 ? '😔' : '😢'}
                            </span>
                            <div>
                              <h3 className="font-bold text-sm text-slate-900 dark:text-white">{checkIn.moodLabel}</h3>
                              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                {new Date(checkIn.date).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                })}
                                {(checkIn.updatedAt || checkIn.createdAt) && (
                                  <> · {new Date(checkIn.updatedAt || checkIn.createdAt || '').toLocaleTimeString(isBn ? 'bn-BD' : 'en-US', { hour: 'numeric', minute: '2-digit' })}</>
                                )}
                              </p>
                            </div>
                          </div>
                          <span className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            isArchived
                              ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                          }`}>
                            {isArchived
                              ? (isBn ? '৭ দিনের আগের ইতিহাস' : 'Older than 7 days')
                              : (isBn ? 'সাম্প্রতিক' : 'Recent')}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2 pl-11 text-[11px] text-slate-600 dark:text-slate-300">
                          <span className="rounded-lg bg-blue-50 px-2 py-1 dark:bg-blue-950/40">{isBn ? 'ঘুম' : 'Sleep'}: {checkIn.sleepHours}h</span>
                          <span className="rounded-lg bg-amber-50 px-2 py-1 dark:bg-amber-950/40">{isBn ? 'চাপ' : 'Stress'}: {checkIn.stressLevel}/10</span>
                          <span className="rounded-lg bg-violet-50 px-2 py-1 dark:bg-violet-950/40">{isBn ? 'শক্তি' : 'Energy'}: {checkIn.energyLevel}/10</span>
                          <span className="rounded-lg bg-cyan-50 px-2 py-1 dark:bg-cyan-950/40">{isBn ? 'মনোযোগ' : 'Focus'}: {checkIn.focusLevel}/10</span>
                        </div>
                        {checkIn.optionalNote && (
                          <p className="pl-11 whitespace-pre-wrap text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {checkIn.optionalNote}
                          </p>
                        )}
                        {checkIn.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pl-11">
                            {checkIn.tags.map(tag => (
                              <span key={tag} className="rounded-full bg-slate-100 px-2 py-1 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
