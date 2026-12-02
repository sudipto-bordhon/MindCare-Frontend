import React from 'react';
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Bot,
  ClipboardCheck,
  Heart,
  Languages,
  LifeBuoy,
  LockKeyhole,
  MessageCircle,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { Language } from '../../types';

interface AdminWebsiteFeaturesProps {
  language: Language;
  onBack: () => void;
}

export const AdminWebsiteFeatures: React.FC<AdminWebsiteFeaturesProps> = ({ language, onBack }) => {
  const isBn = language === 'bn';
  const sections = isBn
    ? [
      {
        title: 'নিজের যত্ন ও অগ্রগতি',
        description: 'প্রতিদিনের অনুভূতি লিখে রাখুন, সময়ের সঙ্গে নিজের পরিবর্তন বুঝুন।',
        features: [
          { title: 'দৈনিক Mind Status Check-in', description: 'মুড, ঘুম, চাপ, শক্তি ও মনোযোগের তথ্য সহজে নথিভুক্ত করুন; নোট ও আগের check-in-ও দেখুন।', icon: Heart },
          { title: 'Self-screening tools', description: 'নির্বাচিত প্রশ্নমালার উত্তর দিয়ে নিজের wellbeing সম্পর্কে ধারণা নিন। এগুলো চিকিৎসাগত diagnosis নয়।', icon: ClipboardCheck },
          { title: 'ব্যক্তিগত Journal', description: 'নিজের ভাবনা ও অভিজ্ঞতা লিখে রাখুন এবং পরে আবার ফিরে দেখুন।', icon: NotebookPen },
          { title: 'Stress ও wellness trends', description: 'নিজের দেওয়া তথ্যের ভিত্তিতে stress, mood ও wellbeing-এর পরিবর্তন লক্ষ্য করুন।', icon: Activity },
          { title: 'Progress report', description: 'Check-in ও screening-এর সংরক্ষিত তথ্য একসঙ্গে পর্যালোচনা করুন।', icon: TrendingUp },
        ],
      },
      {
        title: 'সহায়ক কনটেন্ট ও যোগাযোগ',
        description: 'সহজে ব্যবহারযোগ্য self-care উপকরণ এবং প্রয়োজনীয় সহায়তার পথ।',
        features: [
          { title: 'AI Wellness Assistant', description: 'সহানুভূতিশীল কথোপকথন, সাধারণ self-care পরামর্শ ও calming exercise-এর সহায়তা—এটি চিকিৎসক বা diagnosis-এর বিকল্প নয়।', icon: Bot },
          { title: 'শেখার লাইব্রেরি', description: 'মানসিক সুস্থতা, stress management ও self-care নিয়ে সহায়ক তথ্য পড়ুন।', icon: BookOpen },
          { title: 'Self-care activities', description: 'ছোট mindfulness, breathing ও wellness activity অনুশীলন করুন।', icon: Sparkles },
          { title: 'Admin-এর সঙ্গে support chat', description: 'সমস্যা, মতামত বা নতুন feature-এর প্রস্তাব সরাসরি টিমকে পাঠান; উত্তর একই কথোপকথনে দেখুন।', icon: MessageCircle },
          { title: 'জরুরি সহায়তার তথ্য', description: 'প্রয়োজনে crisis support ও helpline-এর তথ্য দ্রুত খুঁজে নিন।', icon: LifeBuoy },
        ],
      },
      {
        title: 'সহজ ও সুরক্ষিত ব্যবহার',
        description: 'নিজের ভাষা ও পছন্দ অনুযায়ী MindCare ব্যবহার করুন।',
        features: [
          { title: 'বাংলা ও English', description: 'এক ট্যাপেই interface-এর ভাষা পরিবর্তন করুন।', icon: Languages },
          { title: 'Account ও privacy controls', description: 'নিজের account-এ sign in করে ব্যক্তিগত তথ্য ও wellness record পরিচালনা করুন।', icon: LockKeyhole },
          { title: 'Admin workspace', description: 'অনুমোদিত admin-রা user feedback, support conversations ও website-এর পরিচালনাযোগ্য content দেখভাল করতে পারেন।', icon: Users },
          { title: 'নিরাপত্তা ও সীমাবদ্ধতা স্পষ্ট', description: 'MindCare wellness support-এর জন্য; এটি diagnosis, emergency service বা professional care-এর বিকল্প নয়।', icon: ShieldCheck },
        ],
      },
    ]
    : [
      {
        title: 'Personal wellbeing and progress',
        description: 'Record how you feel and review changes over time.',
        features: [
          { title: 'Daily Mind Status check-in', description: 'Record mood, sleep, stress, energy, and focus; add notes and revisit previous check-ins.', icon: Heart },
          { title: 'Self-screening tools', description: 'Answer selected questionnaires to reflect on wellbeing. These tools do not provide a medical diagnosis.', icon: ClipboardCheck },
          { title: 'Personal journal', description: 'Write down thoughts and experiences and return to them later.', icon: NotebookPen },
          { title: 'Stress and wellness trends', description: 'Review changes in stress, mood, and wellbeing based on information you provide.', icon: Activity },
          { title: 'Progress reports', description: 'Review saved check-in and screening information together.', icon: TrendingUp },
        ],
      },
      {
        title: 'Guidance, resources, and connection',
        description: 'Explore practical self-care resources and ways to get support.',
        features: [
          { title: 'AI Wellness Assistant', description: 'Get supportive conversation, general self-care ideas, and calming exercises. It is not a clinician and does not diagnose.', icon: Bot },
          { title: 'Learning library', description: 'Read helpful information about mental wellbeing, stress management, and self-care.', icon: BookOpen },
          { title: 'Self-care activities', description: 'Try short mindfulness, breathing, and wellness activities.', icon: Sparkles },
          { title: 'Support chat with admins', description: 'Send feedback, report issues, or suggest features directly to the team and see replies in the same conversation.', icon: MessageCircle },
          { title: 'Urgent support information', description: 'Find crisis support and helpline information when you need it.', icon: LifeBuoy },
        ],
      },
      {
        title: 'Accessible and thoughtful by design',
        description: 'Use MindCare in your preferred language and manage your account.',
        features: [
          { title: 'Bangla and English', description: 'Switch the interface language in one tap.', icon: Languages },
          { title: 'Account and privacy controls', description: 'Sign in to manage your account and personal wellbeing records.', icon: LockKeyhole },
          { title: 'Admin workspace', description: 'Authorized administrators manage user feedback, support conversations, and website content.', icon: Users },
          { title: 'Clear safety boundaries', description: 'MindCare provides wellness support; it is not a diagnosis, emergency service, or replacement for professional care.', icon: ShieldCheck },
        ],
      },
    ];

  return (
    <main className="mx-auto max-w-7xl space-y-6 pb-12">
      <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-900 to-indigo-950 p-6 text-white shadow-xl sm:p-8">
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
            <Sparkles className="h-7 w-7 text-emerald-300" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300">
              {isBn ? 'MindCare • ফিচার পরিচিতি' : 'MindCare • Feature guide'}
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {isBn ? 'ওয়েবসাইটে কী কী সুবিধা আছে' : 'Explore MindCare features'}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-emerald-50/90">
              {isBn
                ? 'নিজের wellbeing নথিভুক্ত করা থেকে শুরু করে self-care resource ও support chat—MindCare-এর গুরুত্বপূর্ণ সুবিধাগুলো এক জায়গায়।'
                : 'From tracking your wellbeing to exploring self-care resources and support chat, discover what you can do with MindCare.'}
            </p>
          </div>
        </div>
      </header>

      {sections.map((section, sectionIndex) => (
        <section
          key={section.title}
          aria-labelledby={`website-features-${sectionIndex}`}
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-7"
        >
          <div className="mb-5">
            <h2 id={`website-features-${sectionIndex}`} className="text-lg font-extrabold text-slate-900 dark:text-white">
              {section.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{section.description}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {section.features.map(feature => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 transition hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50/60 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-emerald-900 dark:hover:bg-emerald-950/20"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{feature.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{feature.description}</p>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
};
