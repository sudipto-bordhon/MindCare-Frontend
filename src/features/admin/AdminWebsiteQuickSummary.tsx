import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Bot,
  Code2,
  Database,
  GitBranch,
  Globe2,
  KeyRound,
  LayoutDashboard,
  LockKeyhole,
  Monitor,
  Server,
  ShieldCheck,
  Users,
  Workflow,
} from 'lucide-react';
import type { Language } from '../../types';

interface AdminWebsiteQuickSummaryProps {
  language: Language;
  onBack: () => void;
}

export const AdminWebsiteQuickSummary: React.FC<AdminWebsiteQuickSummaryProps> = ({ language, onBack }) => {
  const isBn = language === 'bn';
  const architecture = [
    {
      title: isBn ? 'ব্যবহারকারী' : 'People',
      description: isBn ? 'Guest • User • Admin' : 'Guest • User • Admin',
      icon: Users,
      color: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300',
    },
    {
      title: isBn ? 'Frontend' : 'Frontend',
      description: 'React • TypeScript • Vite',
      icon: Monitor,
      color: 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300',
    },
    {
      title: isBn ? 'Backend API' : 'Backend API',
      description: 'Node.js • Express',
      icon: Server,
      color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
    },
    {
      title: isBn ? 'Database' : 'Database',
      description: 'MongoDB • Mongoose',
      icon: Database,
      color: 'bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300',
    },
  ];

  const flows = isBn
    ? [
      ['১', 'ব্যবহারকারী UI-তে কাজ করেন'],
      ['২', 'Frontend প্রয়োজনমতো API request পাঠায়'],
      ['৩', 'Route → auth middleware → validation/controller'],
      ['৪', 'Mongoose MongoDB-তে data পড়ে বা লেখে'],
      ['৫', 'JSON response পেয়ে UI update হয়'],
    ]
    : [
      ['1', 'A person interacts with the UI'],
      ['2', 'Frontend sends an API request when needed'],
      ['3', 'Route → auth middleware → validation/controller'],
      ['4', 'Mongoose reads or writes data in MongoDB'],
      ['5', 'JSON response updates the UI'],
    ];

  const sourceMap = [
    ['frontend/src/App.tsx', isBn ? 'প্রধান app, navigation ও page state' : 'App shell, navigation, and page state'],
    ['frontend/src/features/', isBn ? 'Dashboard, Journal, AI ও admin feature UI' : 'Dashboard, Journal, AI, and admin feature UI'],
    ['backend/src/app.js', isBn ? 'Express app, middleware ও API mount' : 'Express app, middleware, and API mount'],
    ['backend/src/routes/', isBn ? 'Auth, user-data, admin, AI ও public routes' : 'Auth, user-data, admin, AI, and public routes'],
    ['backend/src/controllers/', isBn ? 'Request validation ও business logic' : 'Request validation and business logic'],
    ['backend/src/models/database.js', isBn ? 'MongoDB/Mongoose model ও schema' : 'MongoDB/Mongoose models and schemas'],
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-6 pb-12">
      <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-emerald-950 p-6 text-white shadow-xl sm:p-8">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex min-h-9 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {isBn ? 'About team-এ ফিরুন' : 'Back to About team'}
        </button>
        <div className="flex items-start gap-4">
          <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 sm:flex">
            <LayoutDashboard className="h-7 w-7 text-emerald-300" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300">
              {isBn ? 'দ্রুত পরিচিতি • ৫ মিনিটে' : 'Quick orientation • 5 minutes'}
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {isBn ? 'MindCare Website Overview' : 'MindCare Website Overview'}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-200">
              {isBn
                ? 'Frontend থেকে database পর্যন্ত website কীভাবে চলে, কোন অংশ কী করে এবং গুরুত্বপূর্ণ code কোথায় আছে—এক নজরে।'
                : 'See how the website works from frontend to database, what each layer does, and where the key code lives.'}
            </p>
          </div>
        </div>
      </header>

      <section aria-labelledby="architecture-title" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-7">
        <div className="mb-5 flex items-center gap-3">
          <Workflow className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <div>
            <h2 id="architecture-title" className="font-bold text-slate-900 dark:text-white">
              {isBn ? '১. Website Architecture' : '1. Website architecture'}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {isBn ? 'মূল data request এই স্তরগুলো পেরিয়ে যায়।' : 'Most data requests pass through these layers.'}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-stretch gap-2 lg:flex-row lg:items-center lg:gap-3">
          {architecture.map((node, index) => {
            const Icon = node.icon;
            return (
              <React.Fragment key={node.title}>
                <article className={`flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-slate-100 p-4 dark:border-slate-700 ${node.color}`}>
                  <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold">{node.title}</h3>
                    <p className="mt-1 break-words text-[11px] opacity-80">{node.description}</p>
                  </div>
                </article>
                {index < architecture.length - 1 && (
                  <span className="flex justify-center text-slate-400" aria-hidden="true">
                    <ArrowDown className="h-4 w-4 lg:hidden" />
                    <ArrowRight className="hidden h-4 w-4 lg:block" />
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/60">
            <Bot className="mt-0.5 h-4 w-4 shrink-0 text-purple-600 dark:text-purple-300" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <strong className="text-slate-800 dark:text-white">{isBn ? 'AI integration: ' : 'AI integration: '}</strong>
              {isBn ? 'Backend AI provider-এর সঙ্গে কথা বলে; provider ও key admin settings-এ পরিচালিত হয়।' : 'The backend communicates with the AI provider; provider settings and keys are managed by admins.'}
            </p>
          </div>
          <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/60">
            <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <strong className="text-slate-800 dark:text-white">{isBn ? 'Optional media: ' : 'Optional media: '}</strong>
              {isBn ? 'Profile image ও CV-এর মতো upload Cloudinary storage ব্যবহার করতে পারে।' : 'Uploads such as profile images and CVs may use Cloudinary storage.'}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-7">
          <div className="mb-5 flex items-center gap-3">
            <GitBranch className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="font-bold text-slate-900 dark:text-white">{isBn ? '২. একটি request কীভাবে চলে' : '2. How a request flows'}</h2>
          </div>
          <ol className="space-y-3">
            {flows.map(([number, text], index) => (
              <li key={number} className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{number}</span>
                <div className="flex-1 rounded-xl bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-700 dark:bg-slate-900/60 dark:text-slate-300">{text}</div>
                {index < flows.length - 1 && <span className="sr-only">{isBn ? 'তারপর' : 'then'}</span>}
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-7">
          <div className="mb-5 flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="font-bold text-slate-900 dark:text-white">{isBn ? '৩. কার কী access' : '3. Who can access what'}</h2>
          </div>
          <div className="space-y-3">
            <AccessCard
              icon={Globe2}
              title={isBn ? 'Guest' : 'Guest'}
              text={isBn ? 'Public page, library ও helpline দেখা যায়; private account data নয়।' : 'Can view public pages, library, and helplines—not private account data.'}
            />
            <AccessCard
              icon={KeyRound}
              title={isBn ? 'Signed-in user' : 'Signed-in user'}
              text={isBn ? 'User token দিয়ে নিজের profile, check-in, journal, screening ও chat data access করে।' : 'Uses a user token to access their own profile, check-ins, journal, screenings, and chats.'}
            />
            <AccessCard
              icon={LockKeyhole}
              title={isBn ? 'Admin / Super Admin' : 'Admin / Super Admin'}
              text={isBn ? 'Admin routes role check করে। Chat history read-only; প্রতিটি view audit log-এ রাখা হয়।' : 'Admin routes enforce role checks. Chat history is read-only and every view is audit-logged.'}
            />
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-7">
          <div className="mb-4 flex items-center gap-3">
            <Code2 className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <h2 className="font-bold text-slate-900 dark:text-white">{isBn ? '৪. Frontend বনাম Backend' : '4. Frontend vs backend'}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-sky-50 p-4 dark:bg-sky-950/30">
              <h3 className="text-sm font-bold text-sky-900 dark:text-sky-200">{isBn ? 'Frontend — যা user দেখে' : 'Frontend — what people see'}</h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <li>• {isBn ? 'React component ও navigation' : 'React components and navigation'}</li>
                <li>• {isBn ? 'বাংলা/English UI ও form state' : 'Bangla/English UI and form state'}</li>
                <li>• {isBn ? 'API request, loading/error ও response display' : 'API requests, loading/errors, and response display'}</li>
                <li>• {isBn ? 'Dashboard, Journal, AI Assistant ও Admin Panel' : 'Dashboard, Journal, AI Assistant, and Admin Panel'}</li>
              </ul>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
              <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">{isBn ? 'Backend — যা server করে' : 'Backend — what the server does'}</h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <li>• {isBn ? 'API route ও authentication middleware' : 'API routes and authentication middleware'}</li>
                <li>• {isBn ? 'Input validation ও business logic' : 'Input validation and business logic'}</li>
                <li>• {isBn ? 'MongoDB-তে data read/write' : 'Read/write data in MongoDB'}</li>
                <li>• {isBn ? 'AI provider ও media service-এর সঙ্গে যোগাযোগ' : 'Communication with AI and media services'}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-7">
          <div className="mb-4 flex items-center gap-3">
            <Database className="h-5 w-5 text-violet-600 dark:text-violet-400" aria-hidden="true" />
            <h2 className="font-bold text-slate-900 dark:text-white">{isBn ? '৫. Data map' : '5. Data map'}</h2>
          </div>
          <div className="rounded-2xl bg-violet-50 p-4 text-center dark:bg-violet-950/30">
            <div className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-violet-900 shadow-sm dark:bg-slate-800 dark:text-violet-200">
              <Users className="h-4 w-4" aria-hidden="true" /> User account
            </div>
            <div className="my-2 text-xs tracking-[0.28em] text-violet-500" aria-hidden="true">│</div>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-700 dark:text-slate-200 sm:grid-cols-4">
              {['Check-ins', 'Screenings', 'Journal', 'Chat sessions'].map(label => (
                <span key={label} className="rounded-lg bg-white px-2 py-2 dark:bg-slate-800">{label}</span>
              ))}
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {isBn
              ? 'User-owned record userId দিয়ে account-এ scope হয়। Admin-managed library, theme ও team content আলাদা global config হিসেবে থাকে।'
              : 'User-owned records are scoped to an account by userId. Admin-managed library, theme, and team content live as separate global configuration.'}
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-7">
        <div className="mb-5 flex items-center gap-3">
          <Code2 className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">{isBn ? '৬. Code map — কোথা থেকে শুরু করবেন' : '6. Code map — where to start'}</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {isBn ? 'প্রতিটি স্তরের মূল entry point ও দায়িত্ব।' : 'The key entry points and responsibilities in each layer.'}
            </p>
          </div>
        </div>
        <div className="grid gap-2 md:grid-cols-2">
          {sourceMap.map(([path, description]) => (
            <div key={path} className="flex min-w-0 flex-col gap-1 rounded-xl bg-slate-50 p-3 dark:bg-slate-900/60 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <code className="break-all text-[11px] font-bold text-slate-800 dark:text-slate-100">{path}</code>
              <span className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 sm:text-right">{description}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-emerald-950 dark:text-emerald-100">
            <strong>{isBn ? 'Security note: ' : 'Security note: '}</strong>
            {isBn
              ? 'Password database-এ salted hash হিসেবে থাকে। Protected API-তে role/identity check হয়; chat access read-only ও audit-logged।'
              : 'Passwords are stored as salted hashes. Protected APIs check identity/role; chat access is read-only and audit-logged.'}
          </p>
        </div>
      </section>
    </main>
  );
};

interface AccessCardProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  text: string;
}

const AccessCard: React.FC<AccessCardProps> = ({ icon: Icon, title, text }) => (
  <article className="flex items-start gap-3 rounded-2xl border border-slate-100 p-3 dark:border-slate-700">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />
    <div>
      <h3 className="text-xs font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
    </div>
  </article>
);
