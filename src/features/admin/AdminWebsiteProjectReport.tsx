import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Braces,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Database,
  FileText,
  Layers3,
  Network,
  ShieldCheck,
  Sparkles,
  Workflow,
} from 'lucide-react';
import type { Language, User } from '../../types';

interface AdminWebsiteProjectReportProps {
  currentUser: User | null;
  language: Language;
  onBack: () => void;
}

interface Bilingual {
  bn: string;
  en: string;
}

interface CodeExample {
  title: Bilingual;
  code: string;
}

interface DiagramData {
  type: 'flow' | 'relationship';
  nodes: Bilingual[];
  relations?: Bilingual[];
}

interface ReportSection {
  number: string;
  title: Bilingual;
  summary: Bilingual;
  points?: Bilingual[];
  diagram?: DiagramData;
  codeExamples?: CodeExample[];
  note?: Bilingual;
}

interface ReportChapter {
  title: Bilingual;
  summary: Bilingual;
  icon: React.ComponentType<{ className?: string }>;
  sections: ReportSection[];
}

const chapters: ReportChapter[] = [
  {
    title: { bn: 'Chapter 1: Introduction', en: 'Chapter 1: Introduction' },
    summary: {
      bn: 'প্রকল্পের প্রেক্ষাপট, সমস্যা, লক্ষ্য, সীমা, গুরুত্ব ও কাজের পদ্ধতি নির্ধারণ।',
      en: 'Defines the project context, problem, objectives, boundaries, significance, and working method.',
    },
    icon: BookOpen,
    sections: [
      {
        number: '1.1',
        title: { bn: 'Background of the Study', en: 'Background of the Study' },
        summary: {
          bn: 'MindCare একটি bilingual mental-wellness support website। এতে daily check-in, self-screening, journal, self-care content, AI-assisted support এবং crisis signposting একই web experience-এ সংগঠিত।',
          en: 'MindCare is a bilingual mental-wellness support website. It organizes daily check-ins, self-screening, journaling, self-care content, AI-assisted support, and crisis signposting in one web experience.',
        },
        points: [
          { bn: 'প্রকল্পটির প্রযুক্তিগত প্রেক্ষাপট: browser-ভিত্তিক React application, API server, persistent database এবং optional AI/media integrations।', en: 'Technical context: a browser-based React application, an API server, persistent storage, and optional AI/media integrations.' },
          { bn: 'এই report-এ “wellness support” বলতে self-reported tracking, educational content ও supportive guidance বোঝায়—diagnosis বা চিকিৎসা নয়।', en: 'In this report, “wellness support” means self-reported tracking, educational content, and supportive guidance—not diagnosis or treatment.' },
          { bn: 'Repository-তে বাংলা ও English UI copy, বাংলা font asset এবং language-aware feature content রয়েছে।', en: 'The repository includes Bangla and English UI copy, a Bangla font asset, and language-aware feature content.' },
        ],
        diagram: {
          type: 'flow',
          nodes: [
            { bn: 'ব্যবহারকারীর wellness প্রয়োজন', en: 'User wellness needs' },
            { bn: 'MindCare web interface', en: 'MindCare web interface' },
            { bn: 'API ও নিরাপদ data flow', en: 'API and protected data flow' },
            { bn: 'Self-care information ও support', en: 'Self-care information and support' },
          ],
        },
      },
      {
        number: '1.2',
        title: { bn: 'Problem Statement', en: 'Problem Statement' },
        summary: {
          bn: 'Mood, sleep, stress ও screening record আলাদা জায়গায় থাকলে নিজের সময়ের সঙ্গে পরিবর্তন বোঝা কঠিন হতে পারে। একই সঙ্গে, একটি support website-কে privacy, bilingual access, reliable error handling এবং AI-এর সীমা স্পষ্ট রাখতে হয়।',
          en: 'When mood, sleep, stress, and screening records are scattered, it can be difficult to review changes over time. A support website must also address privacy, bilingual access, reliable error handling, and clear AI boundaries.',
        },
        points: [
          { bn: 'সমস্যার পরিধি software/system problem: তথ্য capture, account ownership, navigation, service availability ও consistent presentation।', en: 'The scope is a software/system problem: data capture, account ownership, navigation, service availability, and consistent presentation.' },
          { bn: 'Repository-তে user research বা baseline survey ফল নেই; তাই user population-এর prevalence, demand বা clinical outcome সম্পর্কে কোনো সংখ্যা দাবি করা হচ্ছে না।', en: 'The repository contains no user-research or baseline-survey results; no figures are claimed about population prevalence, demand, or clinical outcomes.' },
        ],
      },
      {
        number: '1.3',
        title: { bn: 'Objectives of the Project', en: 'Objectives of the Project' },
        summary: {
          bn: 'প্রকল্পের লক্ষ্য হলো bilingual, modular এবং role-aware wellness support application-এর বাস্তব implementation ও developer documentation দেওয়া।',
          en: 'The objective is to provide a working implementation and developer documentation for a bilingual, modular, role-aware wellness support application.',
        },
        points: [
          { bn: 'Bangla/English navigation ও wellness-oriented screen তৈরি করা।', en: 'Provide Bangla/English navigation and wellness-oriented screens.' },
          { bn: 'Check-in, screening ও journal-এর account-owned data flow implement করা।', en: 'Implement account-owned data flows for check-ins, screenings, and journals.' },
          { bn: 'Public content ও admin-managed content আলাদা রাখা।', en: 'Separate public content from admin-managed content.' },
          { bn: 'AI-assisted feature-এ consent, scope guard, crisis pathway এবং non-diagnostic messaging যুক্ত করা।', en: 'Add consent, scope guards, crisis pathways, and non-diagnostic messaging to AI-assisted features.' },
          { bn: 'Frontend/backend architecture, APIs, schema, logic ও limitations নথিভুক্ত করা।', en: 'Document the frontend/backend architecture, APIs, schemas, logic, and limitations.' },
        ],
      },
      {
        number: '1.4',
        title: { bn: 'Scope of the Project', en: 'Scope of the Project' },
        summary: {
          bn: 'Scope নির্ধারিত হয়েছে বর্তমান repository-তে থাকা feature ও API দেখে। এটি production deployment, clinical validation বা কোনো নির্দিষ্ট user study হয়েছে—এমন দাবি করে না।',
          en: 'Scope is based on features and APIs present in the repository. It does not claim that production deployment, clinical validation, or a specific user study has taken place.',
        },
        points: [
          { bn: 'অন্তর্ভুক্ত: public landing/About/professionals content; sign-in; dashboard; check-in; screening; journal; education/activity; AI assistant/analysis; admin management।', en: 'Included: public landing/About/professionals content; sign-in; dashboard; check-ins; screenings; journal; education/activities; AI assistant/analysis; admin management.' },
          { bn: 'Backend scope: Express routes/controllers, user/admin middleware, Mongoose models, MongoDB connection, AI provider gateway এবং media/configuration services।', en: 'Backend scope: Express routes/controllers, user/admin middleware, Mongoose models, MongoDB connection, AI provider gateway, and media/configuration services.' },
          { bn: 'বহির্ভূত/প্রমাণিত নয়: clinician-supervised care, diagnosis, emergency dispatch, effectiveness study, production uptime SLA এবং measured load capacity।', en: 'Out of scope/not evidenced: clinician-supervised care, diagnosis, emergency dispatch, an effectiveness study, production uptime SLA, and measured load capacity.' },
        ],
      },
      {
        number: '1.5',
        title: { bn: 'Significance of the Study', en: 'Significance of the Study' },
        summary: {
          bn: 'এই প্রকল্পের তাৎপর্য হলো wellness-related feature, privacy-aware data flow এবং bilingual interface-কে একটি maintainable web architecture-এ একত্র করা।',
          en: 'The project’s significance is in bringing wellness-related features, privacy-aware data flows, and a bilingual interface together in a maintainable web architecture.',
        },
        points: [
          { bn: 'ব্যবহারকারীর জন্য: self-reported তথ্য দেখা, self-care content খোঁজা ও support route-এ যাওয়া।', en: 'For users: review self-reported information, find self-care content, and navigate to support resources.' },
          { bn: 'Administrator-এর জন্য: public team content, helpline, configuration এবং platform settings পরিচালনা।', en: 'For administrators: manage public team content, helplines, configuration, and platform settings.' },
          { bn: 'Developer-এর জন্য: feature separation, API boundaries, role middleware এবং schema/index-এর উদাহরণ।', en: 'For developers: examples of feature separation, API boundaries, role middleware, and schema/index design.' },
          { bn: 'এই significance implementation-based; এটি usability বা mental-health outcome study-এর ফল নয়।', en: 'This significance is implementation-based; it is not the result of a usability or mental-health outcome study.' },
        ],
      },
      {
        number: '1.6',
        title: { bn: 'Methodology', en: 'Methodology' },
        summary: {
          bn: 'এই report-এ repository inspection-ভিত্তিক software engineering methodology ব্যবহার হয়েছে: requirement শনাক্ত → architecture/route trace → implementation mapping → static validation → সীমাবদ্ধতা নথিভুক্ত।',
          en: 'This report uses a repository-inspection software-engineering method: identify requirements → trace architecture/routes → map implementation → run static validation → document limitations.',
        },
        points: [
          { bn: 'Evidence source: frontend/backend source files, package manifests, route/controller definitions, schema ও existing build/lint commands।', en: 'Evidence sources: frontend/backend source files, package manifests, routes/controllers, schemas, and existing build/lint commands.' },
          { bn: 'Validation observed for this handbook change: frontend TypeScript check (`npm run lint`) এবং Vite production build (`npm run build`) pass করেছে।', en: 'Validation observed for this handbook change: the frontend TypeScript check (`npm run lint`) and Vite production build (`npm run build`) passed.' },
          { bn: 'No user interviews, clinical trial, independent penetration test, load test বা screenshot-based usability session-এর evidence পাওয়া যায়নি।', en: 'No evidence was available for user interviews, clinical trials, independent penetration tests, load tests, or screenshot-based usability sessions.' },
        ],
        diagram: {
          type: 'flow',
          nodes: [
            { bn: 'Repository ও requirements পর্যালোচনা', en: 'Review repository and requirements' },
            { bn: 'Feature/route/data flow map', en: 'Map features/routes/data flows' },
            { bn: 'Handbook ও report outline তৈরি', en: 'Build handbook and report outline' },
            { bn: 'Type-check + production build', en: 'Type-check + production build' },
          ],
        },
      },
      {
        number: '1.7',
        title: { bn: 'Report Organization', en: 'Report Organization' },
        summary: {
          bn: 'Report-টি ছয়টি অধ্যায়, references এবং চারটি appendix-এ সাজানো।',
          en: 'The report is organized into six chapters, references, and four appendices.',
        },
        points: [
          { bn: 'Chapter 1: প্রেক্ষাপট, সমস্যা, লক্ষ্য, scope ও methodology।', en: 'Chapter 1: context, problem, objectives, scope, and methodology.' },
          { bn: 'Chapter 2: related system category, existing-system analysis ও proposed solution।', en: 'Chapter 2: related system categories, existing-system analysis, and the proposed solution.' },
          { bn: 'Chapter 3: requirements, architecture, UML-style flow এবং database design।', en: 'Chapter 3: requirements, architecture, UML-style flows, and database design.' },
          { bn: 'Chapter 4–6: implementation, verifiable testing/evaluation, conclusion ও future work।', en: 'Chapters 4–6: implementation, verifiable testing/evaluation, conclusion, and future work.' },
        ],
      },
    ],
  },
  {
    title: { bn: 'Chapter 2: Literature Review', en: 'Chapter 2: Literature Review' },
    summary: {
      bn: 'Related system-এর design pattern ও বর্তমান repository-র capability তুলনা; formal competitor benchmark নয়।',
      en: 'Reviews related system patterns and current repository capabilities; this is not a formal competitor benchmark.',
    },
    icon: FileText,
    sections: [
      {
        number: '2.1',
        title: { bn: 'Introduction', en: 'Introduction' },
        summary: {
          bn: 'এই অধ্যায় digital wellness software-এ সাধারণত দেখা যায় এমন feature category—tracking, self-screening, journaling, conversational support এবং content administration—কে analysis lens হিসেবে ব্যবহার করে।',
          en: 'This chapter uses common digital-wellness feature categories—tracking, self-screening, journaling, conversational support, and content administration—as an analysis lens.',
        },
        points: [
          { bn: 'তুলনা capability-level; কোনো নির্দিষ্ট competitor-এর feature, safety বা effectiveness সম্পর্কে অযাচাইকৃত দাবি করা হয়নি।', en: 'The comparison is at the capability level; no unverified claims are made about a named competitor’s features, safety, or effectiveness.' },
          { bn: 'প্রযুক্তি-সংক্রান্ত design choice-এর supporting documentation References-এ দেওয়া হয়েছে।', en: 'Supporting documentation for technology choices is listed in References.' },
        ],
      },
      {
        number: '2.2',
        title: { bn: 'Related Works', en: 'Related Works' },
        summary: {
          bn: 'MindCare-কে চারটি related software pattern-এর সঙ্গে conceptualভাবে দেখা যায়। Final academic submission-এ peer-reviewed study ও নির্দিষ্ট comparative system citation যোগ করা উচিত।',
          en: 'MindCare can be viewed conceptually against four related software patterns. A final academic submission should add peer-reviewed studies and citations for specific comparative systems.',
        },
        points: [
          { bn: 'Mood tracker / digital diary: নিয়মিত self-report ও history দেখা; MindCare check-in ও journal module দিয়ে এই pattern সমর্থন করে।', en: 'Mood tracker/digital diary: repeated self-report and history review; MindCare supports this pattern with check-in and journal modules.' },
          { bn: 'Self-screening portal: questionnaire response থেকে score band ও guidance; MindCare screening instrument configuration ও recommendation render করে।', en: 'Self-screening portal: score bands and guidance from questionnaire responses; MindCare renders configured screening instruments and recommendations.' },
          { bn: 'Conversational wellness assistant: natural-language support; MindCare AI chat-এ wellness scope, crisis keyword path ও non-diagnostic prompt রাখে।', en: 'Conversational wellness assistant: natural-language support; MindCare’s AI chat includes a wellness scope, a crisis-keyword path, and non-diagnostic prompts.' },
          { bn: 'Content-managed support portal: admin-editable team/helpline/configuration; MindCare public read route ও protected admin write route আলাদা রাখে।', en: 'Content-managed support portal: admin-editable team/helpline/configuration; MindCare separates public read routes from protected admin write routes.' },
        ],
        note: {
          bn: 'এখানে “related works” feature pattern-এর literature-review outline; পূর্ণ academic literature search বা evidence grading করা হয়নি।',
          en: '“Related works” here is an outline of feature patterns; no full academic literature search or evidence grading was performed.',
        },
      },
      {
        number: '2.3',
        title: { bn: 'Existing System Analysis', en: 'Existing System Analysis' },
        summary: {
          bn: 'পর্যালোচিত existing system হলো এই workspace-এর MindCare implementation। এটি React/Vite frontend ও Express/Mongoose backend-এ বিভক্ত এবং feature folder, route group ও data model ব্যবহার করে।',
          en: 'The existing system reviewed is the MindCare implementation in this workspace. It separates a React/Vite frontend from an Express/Mongoose backend and uses feature folders, route groups, and data models.',
        },
        points: [
          { bn: 'Frontend: tab-based view composition, reusable components, bilingual copy, local cache ও fetch-based API integration।', en: 'Frontend: tab-based view composition, reusable components, bilingual copy, local cache, and fetch-based API integration.' },
          { bn: 'Backend: auth/admin/user-data/AI/public routes; middleware, controllers, service helpers ও Mongoose models।', en: 'Backend: auth/admin/user-data/AI/public routes; middleware, controllers, service helpers, and Mongoose models.' },
          { bn: 'AI: provider gateway OpenRouter → OpenAI → Gemini চেষ্টা করে; AI provider অনুপস্থিত হলে task অনুযায়ী fallback/availability behavior রয়েছে।', en: 'AI: the provider gateway tries OpenRouter → OpenAI → Gemini; task-specific fallback/availability behavior exists when providers are unavailable.' },
          { bn: 'Storage: MongoDB persistent store; কিছু user state account-specific localStorage cache-এও রাখা হয়।', en: 'Storage: MongoDB is the persistent store; some user state is also cached in account-specific localStorage keys.' },
        ],
      },
      {
        number: '2.4',
        title: { bn: 'Limitations of Existing Systems', en: 'Limitations of Existing Systems' },
        summary: {
          bn: 'এই section-এ generic limitation এবং repository-তে সরাসরি দেখা সীমাবদ্ধতা আলাদা করে বলা হয়েছে; অন্য product-এর বিরুদ্ধে অযাচাইকৃত comparative claim নয়।',
          en: 'This section separates generic limitations from limitations directly visible in the repository; it does not make unverified comparative claims about other products.',
        },
        points: [
          { bn: 'Digital self-report subjective; missing, inaccurate বা sparse record থেকে নির্ভরযোগ্য clinical conclusion পাওয়া যায় না।', en: 'Digital self-report is subjective; missing, inaccurate, or sparse records cannot support reliable clinical conclusions.' },
          { bn: 'Repository-তে automated test script নেই; current frontend validation মূলত TypeScript check ও production build।', en: 'The repository has no automated test script; current frontend validation is primarily a TypeScript check and production build.' },
          { bn: 'Chat ও stress-analysis API route-এ `requireUser` নেই; chat UI sign-in চাইলেও backend route public এবং stress-analysis client-supplied data নেয়। Production hardening review দরকার।', en: 'The chat and stress-analysis API routes do not use `requireUser`; the chat UI asks for sign-in, but the backend route is public, and stress analysis accepts client-supplied data. Production hardening review is needed.' },
          { bn: 'Load/performance benchmark, user usability study, independent security audit ও clinical validation result repository-তে নেই।', en: 'Load/performance benchmarks, user usability studies, independent security audits, and clinical validation results are absent from the repository.' },
        ],
      },
      {
        number: '2.5',
        title: { bn: 'Proposed System Overview', en: 'Proposed System Overview' },
        summary: {
          bn: 'প্রস্তাবিত/বাস্তবায়িত solution হলো role-aware, multilingual web application; user-owned data API দিয়ে সংরক্ষিত, public content read-only route-এ এবং administration protected route-এ।',
          en: 'The proposed/implemented solution is a role-aware, multilingual web application: user-owned data is stored through APIs, public content uses read-only routes, and administration uses protected routes.',
        },
        diagram: {
          type: 'relationship',
          nodes: [
            { bn: 'Guest / Public', en: 'Guest / Public' },
            { bn: 'Signed-in User', en: 'Signed-in User' },
            { bn: 'Admin / Super Admin', en: 'Admin / Super Admin' },
            { bn: 'React + Vite UI', en: 'React + Vite UI' },
            { bn: 'Express API', en: 'Express API' },
            { bn: 'MongoDB + AI / Media services', en: 'MongoDB + AI / Media services' },
          ],
          relations: [
            { bn: 'Guest → public pages ও public GET API', en: 'Guest → public pages and public GET APIs' },
            { bn: 'User → signed token → নিজের wellness data', en: 'User → signed token → own wellness data' },
            { bn: 'Admin → admin token → protected management API', en: 'Admin → admin token → protected management APIs' },
            { bn: 'Frontend → Express API → database / configured integration', en: 'Frontend → Express API → database / configured integration' },
          ],
        },
      },
    ],
  },
  {
    title: { bn: 'Chapter 3: System Analysis and Design', en: 'Chapter 3: System Analysis and Design' },
    summary: {
      bn: 'Requirement, quality attributes, feasibility, architecture, UML-style interaction ও conceptual data model।',
      en: 'Requirements, quality attributes, feasibility, architecture, UML-style interactions, and the conceptual data model.',
    },
    icon: Network,
    sections: [
      {
        number: '3.1',
        title: { bn: 'Requirement Analysis', en: 'Requirement Analysis' },
        summary: {
          bn: 'Requirement analysis-এ actor, data sensitivity, access level এবং core user task শনাক্ত করা হয়েছে। নিচের requirement-গুলো current feature/API দেখে লেখা।',
          en: 'Requirement analysis identifies actors, data sensitivity, access levels, and core user tasks. The requirements below are derived from current features/APIs.',
        },
        points: [
          { bn: 'Actors: Guest, signed-in User, Admin/Super Admin, AI provider ও deployment operator।', en: 'Actors: Guest, signed-in User, Admin/Super Admin, AI provider, and deployment operator.' },
          { bn: 'Sensitive records: check-in notes, screening answers/results, journal content, auth tokens ও provider keys।', en: 'Sensitive records: check-in notes, screening answers/results, journal content, auth tokens, and provider keys.' },
          { bn: 'Core workflows: public browsing, account access, wellness entry, report viewing, crisis signposting, admin configuration।', en: 'Core workflows: public browsing, account access, wellness entry, report viewing, crisis signposting, and admin configuration.' },
        ],
      },
      {
        number: '3.2',
        title: { bn: 'Functional Requirements', en: 'Functional Requirements' },
        summary: {
          bn: 'Functional requirement-গুলো system কী action সম্পন্ন করবে তা নির্ধারণ করে।',
          en: 'Functional requirements define the actions the system must perform.',
        },
        points: [
          { bn: 'FR-01: user registration/login ও session state restore করা।', en: 'FR-01: register/sign in users and restore session state.' },
          { bn: 'FR-02: নিজের check-in, screening এবং journal record পড়া/লেখা/পরিবর্তন করা।', en: 'FR-02: read/write/update the user’s own check-in, screening, and journal records.' },
          { bn: 'FR-03: configured instrument অনুযায়ী screening score ও band দেখানো।', en: 'FR-03: show screening scores/bands according to configured instruments.' },
          { bn: 'FR-04: বাংলা ও English interface content দেখানো।', en: 'FR-04: display Bangla and English interface content.' },
          { bn: 'FR-05: public About team, professional/support content ও crisis information দেখানো।', en: 'FR-05: display public About team, professional/support content, and crisis information.' },
          { bn: 'FR-06: AI chat/analysis request process করা এবং source/error/fallback state জানানো।', en: 'FR-06: process AI chat/analysis requests and communicate source/error/fallback state.' },
          { bn: 'FR-07: admin-কে users/content/configuration পরিচালনা করতে দেওয়া; unauthorized access প্রত্যাখ্যান করা।', en: 'FR-07: allow admins to manage users/content/configuration and reject unauthorized access.' },
        ],
      },
      {
        number: '3.3',
        title: { bn: 'Non-functional Requirements', en: 'Non-functional Requirements' },
        summary: {
          bn: 'Non-functional requirement system-এর quality, safety ও maintainability নির্দেশ করে। কিছু requirement বর্তমান design-এ আছে; কিছু production deployment-এ যাচাই করতে হবে।',
          en: 'Non-functional requirements describe system quality, safety, and maintainability. Some are represented in the current design; others require deployment validation.',
        },
        points: [
          { bn: 'Security: server-side token verification, role middleware, owner-scoped query, encrypted stored AI keys।', en: 'Security: server-side token verification, role middleware, owner-scoped queries, and encrypted stored AI keys.' },
          { bn: 'Privacy: data minimization, consent-aware chat history, safe logs, retention/deletion policy এবং HTTPS deployment প্রয়োজন।', en: 'Privacy: data minimization, consent-aware chat history, safe logs, retention/deletion policy, and HTTPS deployment are required.' },
          { bn: 'Usability/accessibility: responsive layout, keyboard focus, readable error state, semantic controls ও বাংলা font।', en: 'Usability/accessibility: responsive layouts, keyboard focus, readable errors, semantic controls, and Bangla font support.' },
          { bn: 'Reliability: API error surfaced, AI provider fallback, database health monitoring ও backup দরকার।', en: 'Reliability: surfaced API errors, AI provider fallback, database health monitoring, and backups are needed.' },
          { bn: 'Performance: target response time/throughput repository-তে নির্ধারিত বা measured নয়; load-test করে service-level target স্থির করতে হবে।', en: 'Performance: target response time/throughput is neither specified nor measured in the repository; define service-level targets after load testing.' },
        ],
      },
      {
        number: '3.4',
        title: { bn: 'Feasibility Study', en: 'Feasibility Study' },
        summary: {
          bn: 'বর্তমান stack দিয়ে software implementation technically feasible। তবে production readiness data governance, resource planning ও clinical/legal review-এর ওপর নির্ভরশীল।',
          en: 'The current stack makes software implementation technically feasible. Production readiness still depends on data governance, resource planning, and clinical/legal review.',
        },
        points: [
          { bn: 'Technical: React, TypeScript, Express, MongoDB/Mongoose ও configured AI provider-এ implementation আছে।', en: 'Technical: implementation exists in React, TypeScript, Express, MongoDB/Mongoose, and configured AI-provider integrations.' },
          { bn: 'Operational: Admin console আছে; তবে support ownership, monitoring, restore drill ও incident response process আলাদা করে স্থাপন করতে হবে।', en: 'Operational: an admin console exists; support ownership, monitoring, restore drills, and incident-response processes must be established separately.' },
          { bn: 'Economic: repository-তে hosting/provider cost estimate নেই; user volume, storage, media, AI token usage ও support cost দিয়ে হিসাব করতে হবে।', en: 'Economic: the repository contains no hosting/provider cost estimate; calculate using user volume, storage, media, AI-token usage, and support costs.' },
          { bn: 'Ethical/clinical: non-diagnostic positioning আছে; qualified review, safeguarding protocol ও emergency resource verification প্রয়োজন।', en: 'Ethical/clinical: the product is positioned as non-diagnostic; qualified review, safeguarding protocols, and emergency-resource verification are needed.' },
        ],
      },
      {
        number: '3.5',
        title: { bn: 'System Architecture', en: 'System Architecture' },
        summary: {
          bn: 'Frontend API URL helper দিয়ে Express API-তে request পাঠায়। Route middleware access check করে; controller domain logic চালায়; Mongoose database access করে। AI ও media service backend-side integration।',
          en: 'The frontend sends requests to the Express API through an API URL helper. Route middleware checks access; controllers run domain logic; Mongoose accesses the database. AI and media services are backend-side integrations.',
        },
        diagram: {
          type: 'flow',
          nodes: [
            { bn: 'React / TypeScript UI', en: 'React / TypeScript UI' },
            { bn: 'Express app + /api router', en: 'Express app + /api router' },
            { bn: 'Auth middleware + controller', en: 'Auth middleware + controller' },
            { bn: 'Mongoose / service layer', en: 'Mongoose / service layer' },
            { bn: 'MongoDB / AI / Cloudinary', en: 'MongoDB / AI / Cloudinary' },
          ],
        },
        codeExamples: [
          {
            title: { bn: 'Route composition · backend/src/routes/index.js', en: 'Route composition · backend/src/routes/index.js' },
            code: `router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/user-data', userDataRoutes);
router.use(aiRoutes);
router.use(publicRoutes);`,
          },
        ],
      },
      {
        number: '3.6',
        title: { bn: 'Use Case Diagram', en: 'Use Case Diagram' },
        summary: {
          bn: 'Use case diagram-এ actor ও system capability-এর সম্পর্ক দেখানো হয়েছে। এটি repository feature থেকে তৈরি conceptual view; formal UML export নয়।',
          en: 'The use-case diagram shows actors and system capabilities. It is a conceptual view derived from repository features, not a formal UML export.',
        },
        diagram: {
          type: 'relationship',
          nodes: [
            { bn: 'Guest: public page, helpline, team দেখা', en: 'Guest: view public pages, helplines, team' },
            { bn: 'User: check-in, screening, journal, AI use', en: 'User: check-in, screening, journal, use AI' },
            { bn: 'Admin: users/content/keys/config manage', en: 'Admin: manage users/content/keys/config' },
            { bn: 'System: auth, persistence, crisis pathway', en: 'System: auth, persistence, crisis pathway' },
          ],
          relations: [
            { bn: 'Guest — public routes-এ প্রবেশ', en: 'Guest — access public routes' },
            { bn: 'User — signed token দিয়ে নিজের data access', en: 'User — access own data with signed token' },
            { bn: 'Admin — admin middleware পেরিয়ে management action', en: 'Admin — management actions through admin middleware' },
          ],
        },
      },
      {
        number: '3.7',
        title: { bn: 'Activity Diagram', en: 'Activity Diagram' },
        summary: {
          bn: 'Protected wellness record save-এর প্রধান activity: user action থেকে auth, validation, persistence ও UI confirmation।',
          en: 'The main activity for saving a protected wellness record: user action through authentication, validation, persistence, and UI confirmation.',
        },
        diagram: {
          type: 'flow',
          nodes: [
            { bn: 'Form submit', en: 'Submit form' },
            { bn: 'Token valid?', en: 'Token valid?' },
            { bn: 'Payload valid?', en: 'Payload valid?' },
            { bn: 'Save / update record', en: 'Save / update record' },
            { bn: 'Show success or actionable error', en: 'Show success or actionable error' },
          ],
        },
        points: [
          { bn: 'Invalid token হলে record write বন্ধ হবে; invalid payload হলে API validation error ফেরত দেবে।', en: 'An invalid token stops the write; an invalid payload returns an API validation error.' },
        ],
      },
      {
        number: '3.8',
        title: { bn: 'Sequence Diagram', en: 'Sequence Diagram' },
        summary: {
          bn: 'Check-in request-এ Browser, Express route, requireUser middleware, controller, Mongoose ও MongoDB-এর ক্রম দেখানো হয়েছে।',
          en: 'This sequence shows the order among the browser, Express route, requireUser middleware, controller, Mongoose, and MongoDB during a check-in request.',
        },
        diagram: {
          type: 'flow',
          nodes: [
            { bn: 'Browser: PUT + x-user-token', en: 'Browser: PUT + x-user-token' },
            { bn: 'Route → requireUser', en: 'Route → requireUser' },
            { bn: 'Controller validate + owner scope', en: 'Controller validates + scopes owner' },
            { bn: 'Mongoose upsert/query', en: 'Mongoose upsert/query' },
            { bn: 'JSON result → React state', en: 'JSON result → React state' },
          ],
        },
        codeExamples: [
          {
            title: { bn: 'Protected route · backend/src/routes/userDataRoutes.js', en: 'Protected route · backend/src/routes/userDataRoutes.js' },
            code: `router.use(requireUser);
router.put('/check-ins', controller.putUserCheckIn);`,
          },
        ],
      },
      {
        number: '3.9',
        title: { bn: 'Class Diagram', en: 'Class Diagram' },
        summary: {
          bn: 'Class-style model view-এ গুরুত্বপূর্ণ domain entity ও তাদের conceptual association দেখানো হয়েছে। Mongoose schema-গুলো relational ORM class hierarchy নয়।',
          en: 'This class-style model view shows key domain entities and their conceptual associations. The Mongoose schemas are not a relational ORM class hierarchy.',
        },
        diagram: {
          type: 'relationship',
          nodes: [
            { bn: 'User', en: 'User' },
            { bn: 'CheckIn', en: 'CheckIn' },
            { bn: 'ScreeningAttempt', en: 'ScreeningAttempt' },
            { bn: 'JournalEntry', en: 'JournalEntry' },
            { bn: 'SiteConfig / AboutTeamMember', en: 'SiteConfig / AboutTeamMember' },
          ],
          relations: [
            { bn: 'User.id ↔ CheckIn.userId · one user, many daily records', en: 'User.id ↔ CheckIn.userId · one user, many daily records' },
            { bn: 'User.id ↔ ScreeningAttempt.userId · one user, many attempts', en: 'User.id ↔ ScreeningAttempt.userId · one user, many attempts' },
            { bn: 'User.id ↔ JournalEntry.userId · one user, many entries', en: 'User.id ↔ JournalEntry.userId · one user, many entries' },
            { bn: 'Site configuration records are global/admin-managed, not user-owned', en: 'Site configuration records are global/admin-managed, not user-owned' },
          ],
        },
      },
      {
        number: '3.10',
        title: { bn: 'Database Design (ER Diagram & Schema)', en: 'Database Design (ER Diagram & Schema)' },
        summary: {
          bn: 'MongoDB document model-এ user-owned record userId দিয়ে scope হয়। Compound unique index duplicate check-in ও repeated screening attempt সীমিত করে।',
          en: 'In the MongoDB document model, user-owned records are scoped by userId. Compound unique indexes constrain duplicate check-ins and repeated screening attempts.',
        },
        diagram: {
          type: 'relationship',
          nodes: [
            { bn: 'User {id, role, preferences}', en: 'User {id, role, preferences}' },
            { bn: 'CheckIn {userId, date, mood…}', en: 'CheckIn {userId, date, mood…}' },
            { bn: 'ScreeningAttempt {userId, instrumentId, date…}', en: 'ScreeningAttempt {userId, instrumentId, date…}' },
            { bn: 'JournalEntry {userId, content, revisions…}', en: 'JournalEntry {userId, content, revisions…}' },
            { bn: 'Global configs {about, donation, AI keys…}', en: 'Global configs {about, donation, AI keys…}' },
          ],
          relations: [
            { bn: 'User 1 — N CheckIn; unique key: (userId, date)', en: 'User 1 — N CheckIn; unique key: (userId, date)' },
            { bn: 'User 1 — N ScreeningAttempt; unique key: (userId, instrumentId, date)', en: 'User 1 — N ScreeningAttempt; unique key: (userId, instrumentId, date)' },
            { bn: 'User 1 — N JournalEntry; every read/write scoped to authenticated userId', en: 'User 1 — N JournalEntry; every read/write scoped to authenticated userId' },
          ],
        },
        codeExamples: [
          {
            title: { bn: 'CheckIn compound index · backend/src/models/database.js', en: 'CheckIn compound index · backend/src/models/database.js' },
            code: `checkInSchema.index(
  { userId: 1, date: 1 },
  { unique: true }
);`,
          },
        ],
        note: {
          bn: 'ER view-টি conceptual। MongoDB-তে join/foreign-key constraint স্বয়ংক্রিয়ভাবে হয় না; ownership controller query-তে enforce করতে হয়।',
          en: 'The ER view is conceptual. MongoDB does not automatically enforce relational joins/foreign keys; controllers must enforce ownership in queries.',
        },
      },
    ],
  },
  {
    title: { bn: 'Chapter 4: System Implementation', en: 'Chapter 4: System Implementation' },
    summary: {
      bn: 'বাস্তব development stack, application modules, UI structure ও গুরুত্বপূর্ণ frontend/backend/AI implementation excerpt।',
      en: 'The development stack, application modules, UI structure, and important frontend/backend/AI implementation excerpts.',
    },
    icon: Code2,
    sections: [
      {
        number: '4.1',
        title: { bn: 'Development Environment', en: 'Development Environment' },
        summary: {
          bn: 'Frontend package manager scripts দিয়ে Vite dev/build এবং TypeScript check চলে। Backend Node.js ESM, Express ও database integration ব্যবহার করে।',
          en: 'Frontend package scripts run Vite dev/build and TypeScript checks. The backend uses Node.js ESM, Express, and database integrations.',
        },
        points: [
          { bn: 'Frontend scripts: `npm run dev`, `npm run lint`, `npm run build`।', en: 'Frontend scripts: `npm run dev`, `npm run lint`, `npm run build`.' },
          { bn: 'Backend scripts: `npm run dev` (`node --watch src/server.js`) এবং `npm start`।', en: 'Backend scripts: `npm run dev` (`node --watch src/server.js`) and `npm start`.' },
          { bn: 'Frontend build Vite 8; lint script `tsc --noEmit`; Windows development shell-এ npm.cmd execution policy workaround ব্যবহার করা হয়েছে।', en: 'The frontend uses Vite 8; the lint script runs `tsc --noEmit`. On the Windows development shell, `npm.cmd` was used to avoid the PowerShell script policy.' },
        ],
        codeExamples: [
          {
            title: { bn: 'Validation commands', en: 'Validation commands' },
            code: `# From frontend/
npm run lint
npm run build`,
          },
        ],
      },
      {
        number: '4.2',
        title: { bn: 'Software and Hardware Requirements', en: 'Software and Hardware Requirements' },
        summary: {
          bn: 'Software dependency manifest-এ আছে; নির্দিষ্ট production server specification বা hardware benchmark repository-তে নেই।',
          en: 'Software dependencies are documented in package manifests; specific production-server specifications and hardware benchmarks are not present in the repository.',
        },
        points: [
          { bn: 'Software: Node.js/npm-compatible runtime, modern browser, MongoDB connection; AI/media feature চালাতে সংশ্লিষ্ট credentials/configuration।', en: 'Software: a Node.js/npm-compatible runtime, modern browser, MongoDB connection, and relevant credentials/configuration for AI/media features.' },
          { bn: 'Development machine-এর minimum CPU/RAM requirement package manifest-এ নির্ধারিত নয়।', en: 'Minimum CPU/RAM requirements for a development machine are not specified in the package manifests.' },
          { bn: 'Production sizing concurrent users, MongoDB workload, audio/image volume ও AI request pattern মেপে নির্ধারণ করতে হবে।', en: 'Size production infrastructure after measuring concurrent users, MongoDB workload, media volume, and AI request patterns.' },
        ],
        note: {
          bn: 'অজানা hardware specification কল্পনা করে লেখা হয়নি; deployment architecture অনুযায়ী পরে পূরণ করুন।',
          en: 'Unknown hardware specifications are not invented; fill this section after selecting the deployment architecture.',
        },
      },
      {
        number: '4.3',
        title: { bn: 'Programming Languages and Technologies Used', en: 'Programming Languages and Technologies Used' },
        summary: {
          bn: 'Manifest ও source file থেকে শনাক্ত technology list; version package manifest অনুযায়ী।',
          en: 'Technology list identified from manifests and source files; versions follow the package manifests.',
        },
        points: [
          { bn: 'Frontend: TypeScript, React 19, Vite 8, Tailwind CSS 4, lucide-react; package-এ jspdf, motion ও অন্যান্য UI utility-ও আছে।', en: 'Frontend: TypeScript, React 19, Vite 8, Tailwind CSS 4, and lucide-react; the package also includes jspdf, motion, and other UI utilities.' },
          { bn: 'Backend: JavaScript ESM, Node.js, Express 4, Mongoose 9, CORS ও dotenv।', en: 'Backend: JavaScript ESM, Node.js, Express 4, Mongoose 9, CORS, and dotenv.' },
          { bn: 'Integration: Google GenAI SDK, Cloudinary SDK, MongoDB; OpenAI/OpenRouter-compatible provider call service layer-এ আছে।', en: 'Integrations: Google GenAI SDK, Cloudinary SDK, and MongoDB; OpenAI/OpenRouter-compatible provider calls are implemented in the service layer.' },
          { bn: 'Deployment config: Vite/Vercel configuration ও environment-based API URL; actual hosting account/region এই repository থেকে নিশ্চিত নয়।', en: 'Deployment config: Vite/Vercel configuration and environment-based API URL; the actual hosting account/region cannot be confirmed from this repository.' },
        ],
      },
      {
        number: '4.4',
        title: { bn: 'System Modules', en: 'System Modules' },
        summary: {
          bn: 'Feature module-গুলো আলাদা করে development ও maintenance সহজ করে; API module backend responsibility অনুযায়ী বিভক্ত।',
          en: 'Feature modules separate concerns for development and maintenance; backend API modules are divided by responsibility.',
        },
        points: [
          { bn: 'Public: Landing, About, Professionals/Helplines, Education।', en: 'Public: Landing, About, Professionals/Helplines, Education.' },
          { bn: 'User wellness: Dashboard, Assessment, Screening, Journal, Activities, Stress Analysis, Reports, AI Assistant।', en: 'User wellness: Dashboard, Assessment, Screening, Journal, Activities, Stress Analysis, Reports, AI Assistant.' },
          { bn: 'Admin: metrics, user management, content/knowledge/activity, AI keys, crisis helplines, donation settings, About Team, audit-related views।', en: 'Admin: metrics, user management, content/knowledge/activity, AI keys, crisis helplines, donation settings, About Team, and audit-related views.' },
          { bn: 'Backend: auth, admin, user-data, AI ও public routes; controllers, middleware, models, AI service/keyStore ও storage services।', en: 'Backend: auth, admin, user-data, AI, and public routes; controllers, middleware, models, AI service/keyStore, and storage services.' },
        ],
        diagram: {
          type: 'relationship',
          nodes: [
            { bn: 'Public pages', en: 'Public pages' },
            { bn: 'Wellness tools', en: 'Wellness tools' },
            { bn: 'AI support', en: 'AI support' },
            { bn: 'Admin console', en: 'Admin console' },
            { bn: 'Shared API + models', en: 'Shared API + models' },
          ],
          relations: [
            { bn: 'Frontend feature folder → reusable view/component', en: 'Frontend feature folder → reusable view/component' },
            { bn: 'Backend route group → middleware → controller', en: 'Backend route group → middleware → controller' },
            { bn: 'Controller → model/service → response', en: 'Controller → model/service → response' },
          ],
        },
      },
      {
        number: '4.5',
        title: { bn: 'User Interface Design', en: 'User Interface Design' },
        summary: {
          bn: 'UI-তে emerald/teal wellness palette, responsive card layouts, shared navigation, bilingual labels, dark-mode classes ও feedback states দেখা যায়।',
          en: 'The UI uses an emerald/teal wellness palette, responsive card layouts, shared navigation, bilingual labels, dark-mode classes, and feedback states.',
        },
        points: [
          { bn: 'Main shell: Navbar → selected view → footer; protected admin view role condition-এ render হয়।', en: 'Main shell: Navbar → selected view → footer; the protected admin view renders conditionally by role.' },
          { bn: 'Admin guide: chapter navigation, section cards, code panels, visual diagrams, source-file map এবং Navbar language state অনুসরণ করে।', en: 'Admin guide: chapter navigation, section cards, code panels, visual diagrams, source-file maps, and language state inherited from the Navbar.' },
          { bn: 'Accessibility considerations: semantic headings/buttons, descriptive accessible names, keyboard focus এবং responsive layout। পূর্ণ WCAG audit করা হয়নি।', en: 'Accessibility considerations include semantic headings/buttons, descriptive accessible names, keyboard focus, and responsive layout. A full WCAG audit has not been performed.' },
        ],
        note: {
          bn: 'Appendix C-তে প্রয়োজনীয় screenshot-এর checklist আছে; বর্তমান session-এ application screenshot capture করা হয়নি।',
          en: 'Appendix C lists the screenshots to capture; no application screenshots were captured in this session.',
        },
      },
      {
        number: '4.6',
        title: { bn: 'Code Implementation (Key Modules)', en: 'Code Implementation (Key Modules)' },
        summary: {
          bn: 'নিচের snippet-গুলো মূল source-এর সংক্ষিপ্ত illustrative excerpt; সম্পূর্ণ copy-paste implementation নয়।',
          en: 'The snippets below are concise illustrative excerpts from key source modules, not complete copy-paste implementations.',
        },
        points: [
          { bn: 'Frontend role gate navigation/UI-তে; backend middleware protected API-তে authoritative।', en: 'The frontend role gate controls navigation/UI; backend middleware is authoritative for protected APIs.' },
          { bn: 'Data owner verified token থেকে নিতে হবে; client payload-এর userId থেকে নয়।', en: 'Derive data ownership from the verified token, not from a userId in the client payload.' },
        ],
        codeExamples: [
          {
            title: { bn: 'Frontend · admin view composition', en: 'Frontend · admin view composition' },
            code: `const isAdmin =
  currentUser?.role === 'admin' ||
  currentUser?.role === 'super_admin';

{isAdmin && currentTab === 'admin' && (
  <AdminPanelView currentUser={currentUser} language={language} />
)}`,
          },
          {
            title: { bn: 'Backend · protected user data', en: 'Backend · protected user data' },
            code: `router.use(requireUser);
router.get('/', controller.getUserData);
router.put('/check-ins', controller.putUserCheckIn);`,
          },
          {
            title: { bn: 'AI · crisis guard-এর আগে completion নয়', en: 'AI · crisis guard before completion' },
            code: `const isCrisis = checkCrisis(message);
if (isCrisis) {
  return res.json({
    reply: crisisReply,
    isCrisis: true,
    source: 'crisis_protocol',
  });
}
const result = await requestAICompletion({
  systemInstruction,
  messages,
  language,
});`,
          },
          {
            title: { bn: 'AI provider · fallback order (service layer)', en: 'AI provider · fallback order (service layer)' },
            code: `OpenRouter providers/keys
  -> OpenAI keys
  -> Gemini keys/models
  -> task-specific local fallback or unavailable response`,
          },
        ],
      },
    ],
  },
  {
    title: { bn: 'Chapter 5: Testing and Results', en: 'Chapter 5: Testing and Results' },
    summary: {
      bn: 'বাস্তবে চালানো validation এবং এখনও run/measure না করা test/evaluation-কে স্পষ্ট আলাদা করা হয়েছে।',
      en: 'Separates validations actually run from tests/evaluations that have not yet been run or measured.',
    },
    icon: ClipboardCheck,
    sections: [
      {
        number: '5.1',
        title: { bn: 'Testing Strategy', en: 'Testing Strategy' },
        summary: {
          bn: 'স্তরভিত্তিক strategy: type/build validation → focused component/API tests → auth/data flow tests → usability/security/performance evaluation।',
          en: 'A layered strategy: type/build validation → focused component/API tests → auth/data-flow tests → usability/security/performance evaluation.',
        },
        points: [
          { bn: 'Static: TypeScript compile, production bundle build, dependency/config review।', en: 'Static: TypeScript compilation, production bundle build, dependency/configuration review.' },
          { bn: 'Functional: public page, sign-in, check-in, screening, journal, AI fallback, admin editing।', en: 'Functional: public pages, sign-in, check-in, screening, journaling, AI fallback, and admin editing.' },
          { bn: 'Security: anonymous/invalid token, role boundary, cross-account object access, secret exposure, rate limiting।', en: 'Security: anonymous/invalid tokens, role boundaries, cross-account object access, secret exposure, and rate limiting.' },
          { bn: 'Evaluation: responsive/accessibility review, performance measurement ও consenting usability questionnaire।', en: 'Evaluation: responsive/accessibility review, performance measurement, and a consented usability questionnaire.' },
        ],
      },
      {
        number: '5.2',
        title: { bn: 'Test Cases', en: 'Test Cases' },
        summary: {
          bn: 'নিচের functional test case-গুলো report preparation-এ প্রস্তাবিত; শুধু status “Verified” দেওয়া case-গুলো এই change-এ বাস্তবে চালানো হয়েছে।',
          en: 'The functional test cases below are proposed for the report; only cases marked “Verified” were actually run for this change.',
        },
        points: [
          { bn: 'TC-01 Frontend TypeScript check — Verified: pass (`npm run lint`)।', en: 'TC-01 Frontend TypeScript check — Verified: pass (`npm run lint`).' },
          { bn: 'TC-02 Production frontend build — Verified: pass (`npm run build`); Vite emitted a large-main-chunk warning।', en: 'TC-02 Production frontend build — Verified: pass (`npm run build`); Vite emitted a large-main-chunk warning.' },
          { bn: 'TC-03 Navbar language switch updates handbook copy — Not browser-tested in this session।', en: 'TC-03 Navbar language switch updates handbook copy — Not browser-tested in this session.' },
          { bn: 'TC-04 User token ছাড়া user-data API 401 — Not run in this session।', en: 'TC-04 User-data API without a user token returns 401 — Not run in this session.' },
          { bn: 'TC-05 Admin token ছাড়া admin API 403 — Not run in this session।', en: 'TC-05 Admin API without an admin token returns 403 — Not run in this session.' },
          { bn: 'TC-06 Cross-account record read/update block — Not run in this session; dedicated test দরকার।', en: 'TC-06 Block cross-account record read/update — Not run in this session; a dedicated test is required.' },
          { bn: 'TC-07 AI provider failure/fallback এবং crisis routing — Not run in this session।', en: 'TC-07 AI-provider failure/fallback and crisis routing — Not run in this session.' },
        ],
      },
      {
        number: '5.3',
        title: { bn: 'Test Results', en: 'Test Results' },
        summary: {
          bn: 'এই handbook-এর code change-এ frontend static check ও production build সফল হয়েছে। Functional API, browser interaction, backend suite বা user testing-এর ফল এখানে দাবি করা হচ্ছে না।',
          en: 'For this handbook change, the frontend static check and production build succeeded. No functional API, browser-interaction, backend-suite, or user-testing results are claimed here.',
        },
        points: [
          { bn: 'TypeScript: pass।', en: 'TypeScript: pass.' },
          { bn: 'Vite production build: pass; main bundle size warning দেখিয়েছে।', en: 'Vite production build: pass; it reported a main-bundle-size warning.' },
          { bn: 'Frontend package-এ test script নেই; backend package-এও test script manifest-এ দেখা যায়নি।', en: 'No test script is defined in the frontend package; no backend test script is listed in its manifest either.' },
          { bn: 'Final project report-এ বাস্তবে চালানো test log, environment, date, expected ও actual result যোগ করতে হবে।', en: 'The final project report should include actual test logs, environment, date, expected result, and actual result.' },
        ],
      },
      {
        number: '5.4',
        title: { bn: 'Performance Evaluation', en: 'Performance Evaluation' },
        summary: {
          bn: 'Repository-তে benchmark result নেই। তাই response time, throughput, error rate বা AI latency-র কোনো সংখ্যা কল্পনা করে দেওয়া হয়নি।',
          en: 'The repository contains no benchmark results. No response-time, throughput, error-rate, or AI-latency figures are invented.',
        },
        points: [
          { bn: 'মাপুন: p50/p95 API latency, error rate, concurrent users, database query latency, AI provider latency, bundle transfer size।', en: 'Measure: p50/p95 API latency, error rate, concurrent users, database-query latency, AI-provider latency, and bundle transfer size.' },
          { bn: 'Test environment, dataset size, region, machine specification ও warm/cold cache state report-এ লিখুন।', en: 'Record test environment, dataset size, region, machine specification, and warm/cold cache state.' },
          { bn: 'AI external provider latency ও rate limit আলাদা করে report করুন; frontend timeout/provider timeout-এর সঙ্গে মিলিয়ে দেখুন।', en: 'Report external AI-provider latency and rate limits separately; compare with frontend/provider timeouts.' },
        ],
        diagram: {
          type: 'flow',
          nodes: [
            { bn: 'Define workload + target', en: 'Define workload + target' },
            { bn: 'Run repeatable test', en: 'Run repeatable test' },
            { bn: 'Collect latency/errors/resources', en: 'Collect latency/errors/resources' },
            { bn: 'Compare against target', en: 'Compare against target' },
          ],
        },
      },
      {
        number: '5.5',
        title: { bn: 'Discussion', en: 'Discussion' },
        summary: {
          bn: 'বর্তমান evidence implementation ও static build quality নিশ্চিত করে; product usability, clinical value, production reliability বা security assurance প্রমাণ করে না।',
          en: 'Current evidence confirms implementation and static build quality; it does not prove product usability, clinical value, production reliability, or security assurance.',
        },
        points: [
          { bn: 'Positive: modular feature structure, distinct API groups, protected admin/user data routes, bilingual support এবং AI fallback path আছে।', en: 'Positive: modular features, distinct API groups, protected admin/user-data routes, bilingual support, and AI fallback paths exist.' },
          { bn: 'Needs validation: test coverage, public AI endpoint abuse controls, AI output correctness, data retention, performance এবং deployment security।', en: 'Needs validation: test coverage, public AI endpoint abuse controls, AI-output correctness, data retention, performance, and deployment security.' },
        ],
      },
    ],
  },
  {
    title: { bn: 'Chapter 6: Conclusion and Future Work', en: 'Chapter 6: Conclusion and Future Work' },
    summary: {
      bn: 'Implemented capability-এর সারাংশ, প্রমাণের সীমা এবং পরবর্তী engineering/research priority।',
      en: 'Summary of implemented capabilities, evidence limits, and next engineering/research priorities.',
    },
    icon: Sparkles,
    sections: [
      {
        number: '6.1',
        title: { bn: 'Conclusion', en: 'Conclusion' },
        summary: {
          bn: 'MindCare repository-তে bilingual wellness web application-এর frontend, Express API, user/admin access flow, MongoDB model এবং AI/media integration-এর ভিত্তি আছে।',
          en: 'The MindCare repository contains the foundation of a bilingual wellness web application: frontend, Express APIs, user/admin access flows, MongoDB models, and AI/media integrations.',
        },
        points: [
          { bn: 'এই report architecture ও source implementation ব্যাখ্যা করে; clinical effectiveness বা user satisfaction-এর conclusion দেয় না।', en: 'This report explains architecture and source implementation; it does not conclude clinical effectiveness or user satisfaction.' },
        ],
      },
      {
        number: '6.2',
        title: { bn: 'Achievements', en: 'Achievements' },
        summary: {
          bn: 'Repository evidence অনুযায়ী অর্জনগুলো feature/architecture level-এ।',
          en: 'Based on repository evidence, achievements are at the feature/architecture level.',
        },
        points: [
          { bn: 'React/TypeScript frontend ও Express/Mongoose backend-এর modular separation।', en: 'Modular separation between the React/TypeScript frontend and Express/Mongoose backend.' },
          { bn: 'Bilingual UI এবং check-in, screening, journal, activities, report ও support feature।', en: 'Bilingual UI and check-in, screening, journal, activity, report, and support features.' },
          { bn: 'User/admin route protection, data schema/index, encrypted AI key storage design এবং AI provider fallback।', en: 'User/admin route protection, data schemas/indexes, encrypted AI-key storage design, and AI-provider fallback.' },
          { bn: 'Admin-only developer report structure, code examples, diagrams ও appendices।', en: 'An admin-only developer report with structured chapters, code examples, diagrams, and appendices.' },
        ],
      },
      {
        number: '6.3',
        title: { bn: 'Limitations', en: 'Limitations' },
        summary: {
          bn: 'বর্তমান implementation-এ product ও verification সীমা আছে; এগুলো report-এর conclusion-এ স্পষ্ট থাকা জরুরি।',
          en: 'The current implementation has product and verification limits that should remain explicit in the report’s conclusions.',
        },
        points: [
          { bn: 'No documented clinical validation, usability study, penetration test, automated integration suite বা measured performance result।', en: 'No documented clinical validation, usability study, penetration test, automated integration suite, or measured performance result.' },
          { bn: 'Chat/stress-analysis public API route-এর authentication/rate-limit policy deployment-এর আগে review দরকার।', en: 'Authentication/rate-limit policy for public chat/stress-analysis API routes needs review before deployment.' },
          { bn: 'AI-generated response ভুল/অসম্পূর্ণ হতে পারে; crisis keyword filter সব পরিস্থিতি শনাক্ত করতে পারে না।', en: 'AI-generated responses can be wrong/incomplete; a crisis keyword filter cannot detect every situation.' },
          { bn: 'Production infrastructure, hardware capacity, availability target ও operating cost নির্ধারিত নয়।', en: 'Production infrastructure, hardware capacity, availability targets, and operating costs are unspecified.' },
        ],
      },
      {
        number: '6.4',
        title: { bn: 'Future Enhancements', en: 'Future Enhancements' },
        summary: {
          bn: 'পরবর্তী কাজের অগ্রাধিকার হওয়া উচিত security, testability, privacy operations এবং evidence-based evaluation।',
          en: 'Prioritize security, testability, privacy operations, and evidence-based evaluation in future work.',
        },
        points: [
          { bn: 'AI chat/stress endpoints-এর identity, abuse prevention, rate limiting, payload limits ও audit logging policy harden/test করা।', en: 'Harden/test identity, abuse prevention, rate limiting, payload limits, and audit logging for AI chat/stress endpoints.' },
          { bn: 'Frontend component tests, backend controller/middleware tests, API integration tests ও CI build gate যোগ করা।', en: 'Add frontend component tests, backend controller/middleware tests, API integration tests, and CI build gates.' },
          { bn: 'Privacy notice, consent versioning, retention schedule, export/delete verification ও incident response documentation।', en: 'Document privacy notices, consent versioning, retention schedules, export/delete verification, and incident response.' },
          { bn: 'Screen reader/keyboard/accessibility audit, Bangla usability study এবং consented user evaluation করা।', en: 'Conduct screen-reader/keyboard/accessibility audits, Bangla usability studies, and consented user evaluations.' },
          { bn: 'Load test, monitoring dashboard, backup/restore drill, provider-cost tracking ও resilience review যোগ করা।', en: 'Add load tests, monitoring dashboards, backup/restore drills, provider-cost tracking, and resilience reviews.' },
          { bn: 'Qualified mental-health professional-এর review-এ crisis wording, referrals, instruments ও safeguarding flow যাচাই করা।', en: 'Have qualified mental-health professionals review crisis wording, referrals, instruments, and safeguarding flows.' },
        ],
      },
    ],
  },
];

const references = [
  { id: 'R1', title: 'React Documentation', url: 'https://react.dev/learn' },
  { id: 'R2', title: 'TypeScript Documentation', url: 'https://www.typescriptlang.org/docs/' },
  { id: 'R3', title: 'Vite Guide', url: 'https://vite.dev/guide/' },
  { id: 'R4', title: 'Express: Routing', url: 'https://expressjs.com/en/guide/routing.html' },
  { id: 'R5', title: 'MongoDB Manual: Data Modeling', url: 'https://www.mongodb.com/docs/manual/data-modeling/' },
  { id: 'R6', title: 'Mongoose Guide', url: 'https://mongoosejs.com/docs/guide.html' },
  { id: 'R7', title: 'Google Gemini API Documentation', url: 'https://ai.google.dev/gemini-api/docs' },
  { id: 'R8', title: 'OWASP Application Security Verification Standard', url: 'https://owasp.org/www-project-application-security-verification-standard/' },
];

const appendixContent: Array<{ title: Bilingual; intro: Bilingual; points: Bilingual[]; code?: string }> = [
  {
    title: { bn: 'Appendix A: Source Code (Sample)', en: 'Appendix A: Source Code (Sample)' },
    intro: {
      bn: 'নিচের sample report-এ সংক্ষিপ্ত করা হয়েছে; মূল implementation-এর path-ও দেওয়া আছে।',
      en: 'The samples below are shortened for the report; paths to the actual implementations are included.',
    },
    points: [
      { bn: 'Frontend view composition: `frontend/src/App.tsx`।', en: 'Frontend view composition: `frontend/src/App.tsx`.' },
      { bn: 'Admin route authorization: `backend/src/routes/adminRoutes.js` ও `backend/src/middleware/adminAuth.js`।', en: 'Admin route authorization: `backend/src/routes/adminRoutes.js` and `backend/src/middleware/adminAuth.js`.' },
      { bn: 'AI completion/provider fallback: `backend/src/ai/service.js`।', en: 'AI completion/provider fallback: `backend/src/ai/service.js`.' },
      { bn: 'MongoDB schemas/indexes: `backend/src/models/database.js`।', en: 'MongoDB schemas/indexes: `backend/src/models/database.js`.' },
    ],
    code: `// A protected route and its authorization boundary
router.use(requireAdmin);
router.get('/users', controller.getAdminUsers);

// A user-owned query must use verified identity
const userId = req.userIdentity.userId;
const records = await CheckInModel.find({ userId }).lean();`,
  },
  {
    title: { bn: 'Appendix B: User Manual', en: 'Appendix B: User Manual' },
    intro: {
      bn: 'End-user guide; screen label language Navbar-এর switch দিয়ে বদলায়। Feature availability ও saving-এর জন্য sign-in লাগতে পারে।',
      en: 'End-user guide; the Navbar switch changes screen language. Some features require sign-in to save data or become available.',
    },
    points: [
      { bn: '1. Landing page খুলুন; Navbar থেকে ভাষা ও প্রয়োজনীয় section নির্বাচন করুন।', en: '1. Open the landing page; choose a language and section from the Navbar.' },
      { bn: '2. Account দরকার হলে Register/Sign in করুন; credential কাউকে share করবেন না।', en: '2. Register/sign in when an account is needed; do not share credentials.' },
      { bn: '3. Daily assessment/check-in-এ নিজের তথ্য দিন; save confirmation না দেখা পর্যন্ত page বন্ধ করবেন না।', en: '3. Enter your own information in a daily assessment/check-in; wait for confirmation before leaving.' },
      { bn: '4. Screening result-কে self-screening হিসেবে পড়ুন—diagnosis নয়। উদ্বেগ থাকলে qualified professional-এর সঙ্গে কথা বলুন।', en: '4. Treat screening results as self-screening—not diagnosis. Consult a qualified professional if concerned.' },
      { bn: '5. AI feature ব্যবহার করলে consent/memory setting দেখুন; AI response ভুল হতে পারে, জরুরি পরিস্থিতিতে human/emergency help নিন।', en: '5. Review consent/memory settings before using AI. AI may be wrong; seek human/emergency help in an urgent situation.' },
      { bn: '6. Public device হলে sign out করুন এবং local/private data মুছে ফেলার account policy অনুসরণ করুন।', en: '6. Sign out on shared devices and follow the account policy for removing local/private data.' },
    ],
  },
  {
    title: { bn: 'Appendix C: Screenshots', en: 'Appendix C: Screenshots' },
    intro: {
      bn: 'এই report change-এ screenshot capture করা হয়নি। Final submission-এর আগে actual application থেকে permission-safe screenshot যোগ করুন; mock screenshot-কে বাস্তব বলে দেখাবেন না।',
      en: 'No screenshots were captured for this report change. Add permission-safe screenshots from the actual application before final submission; do not present mock images as real.',
    },
    points: [
      { bn: 'Figure C-1: Landing page (Bangla এবং English state)।', en: 'Figure C-1: Landing page (Bangla and English states).' },
      { bn: 'Figure C-2: Dashboard/check-in এবং screening result।', en: 'Figure C-2: Dashboard/check-in and screening result.' },
      { bn: 'Figure C-3: Journal ও AI Assistant-এর consent/privacy control।', en: 'Figure C-3: Journal and AI Assistant consent/privacy controls.' },
      { bn: 'Figure C-4: Admin About Team section-এর ছোট Guide button এবং report chapter view।', en: 'Figure C-4: Compact Guide button in Admin About Team and the report chapter view.' },
      { bn: 'Figure C-5: Mobile responsive screen ও error/empty state।', en: 'Figure C-5: Mobile responsive screen and an error/empty state.' },
    ],
  },
  {
    title: { bn: 'Appendix D: Questionnaire', en: 'Appendix D: Questionnaire' },
    intro: {
      bn: 'নিচের প্রশ্নগুলো optional software usability feedback-এর template; কোনো উত্তর বা participant result সংগ্রহ করা হয়নি। এটি mental-health assessment নয়।',
      en: 'The following questions are an optional software-usability feedback template; no answers or participant results have been collected. This is not a mental-health assessment.',
    },
    points: [
      { bn: 'Scale: 1 = একমত নই, 2 = কিছুটা একমত নই, 3 = নিরপেক্ষ, 4 = কিছুটা একমত, 5 = সম্পূর্ণ একমত; “প্রযোজ্য নয়” বিকল্প দিন।', en: 'Scale: 1 = strongly disagree, 2 = disagree, 3 = neutral, 4 = agree, 5 = strongly agree; include “not applicable.”' },
      { bn: 'D-1: প্রয়োজনীয় page খুঁজে পাওয়া সহজ ছিল।', en: 'D-1: It was easy to find the page I needed.' },
      { bn: 'D-2: Bangla/English language switch প্রত্যাশামতো কাজ করেছে।', en: 'D-2: The Bangla/English language switch worked as expected.' },
      { bn: 'D-3: Check-in বা journal form-এর instruction বোঝা সহজ ছিল।', en: 'D-3: Instructions for the check-in or journal form were easy to understand.' },
      { bn: 'D-4: Loading, save confirmation ও error message যথেষ্ট পরিষ্কার ছিল।', en: 'D-4: Loading, save confirmation, and error messages were clear enough.' },
      { bn: 'D-5: Mobile screen-এ লেখা পড়া ও button ব্যবহার করা সহজ ছিল।', en: 'D-5: Text and buttons were easy to use on a mobile screen.' },
      { bn: 'D-6: AI feature-এর সীমা এবং privacy/consent control পরিষ্কার ছিল।', en: 'D-6: The AI feature’s limits and privacy/consent controls were clear.' },
      { bn: 'D-7: কোন feature confusing বা inaccessible লেগেছে? (ঐচ্ছিক free text)', en: 'D-7: Which feature felt confusing or inaccessible? (optional free text)' },
      { bn: 'D-8: আপনি কোন improvement আগে দেখতে চান? (ঐচ্ছিক free text)', en: 'D-8: Which improvement would you prioritize? (optional free text)' },
    ],
  },
];

const text = (value: Bilingual, language: Language) =>
  language === 'bn' ? value.bn : value.en;

export const AdminWebsiteProjectReport: React.FC<AdminWebsiteProjectReportProps> = ({
  currentUser,
  language,
  onBack,
}) => {
  const canView = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';
  const isBn = language === 'bn';

  if (!canView) return null;

  return (
    <article lang={language} className="mx-auto max-w-6xl space-y-7 pb-12">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-emerald-950 to-teal-900 p-6 text-white shadow-xl sm:p-9">
        <div aria-hidden="true" className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-36 left-1/3 -z-10 h-72 w-72 rounded-full bg-cyan-300/10 blur-3xl" />
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {isBn ? 'About Team-এ ফিরুন' : 'Back to About Team'}
        </button>
        <div className="mt-8 flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
            <BookOpen className="h-6 w-6 text-emerald-200" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">MindCare · Project Report</p>
            <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-4xl">
              {isBn ? 'MindCare ওয়েবসাইট: Project Report' : 'MindCare Website: Project Report'}
            </h1>
          </div>
        </div>
        <p className="mt-5 max-w-4xl text-sm leading-7 text-slate-200 sm:text-base">
          {isBn
            ? 'আপনার দেওয়া Chapter 1–6, References ও Appendices structure অনুসারে সাজানো। Navbar-এর language switch ব্যবহার করলে report-এর ভাষাও বদলাবে।'
            : 'Organized using your Chapter 1–6, References, and Appendices structure. The report follows the language switch in the Navbar.'}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-xs font-semibold text-emerald-100">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {isBn ? 'Admin ও Super Admin' : 'Admin and Super Admin'}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/85">
            <FileText className="h-4 w-4" aria-hidden="true" />
            {isBn ? '৬ অধ্যায় · References · ৪ Appendix' : '6 chapters · References · 4 appendices'}
          </span>
        </div>
      </header>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-extrabold text-slate-900 dark:text-white">{isBn ? 'সূচিপত্র' : 'Table of Contents'}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{isBn ? 'অধ্যায়, references অথবা appendix-এ যান।' : 'Jump to a chapter, references, or appendix.'}</p>
          </div>
        </div>
        <nav aria-label={isBn ? 'Project report সূচিপত্র' : 'Project report table of contents'} className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {chapters.map((chapter, index) => (
            <a key={chapter.title.en} href={`#mindcare-report-chapter-${index + 1}`} className="group flex min-h-12 items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 dark:border-slate-700 dark:text-slate-200 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/30 dark:hover:text-emerald-200">
              <span>{text(chapter.title, language)}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-700" aria-hidden="true" />
            </a>
          ))}
          <a href="#mindcare-report-references" className="flex min-h-12 items-center rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:text-slate-200 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/30">
            {isBn ? 'References' : 'References'}
          </a>
          <a href="#mindcare-report-appendices" className="flex min-h-12 items-center rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:text-slate-200 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/30">
            {isBn ? 'Appendices A–D' : 'Appendices A–D'}
          </a>
        </nav>
      </section>

      {chapters.map((chapter, chapterIndex) => {
        const Icon = chapter.icon;
        return (
          <section key={chapter.title.en} id={`mindcare-report-chapter-${chapterIndex + 1}`} className="scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <header className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-emerald-50/70 p-5 dark:border-slate-700 dark:from-slate-900/70 dark:to-emerald-950/20 sm:p-7">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-md dark:bg-emerald-600">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400">
                    {isBn ? `অধ্যায় ${chapterIndex + 1} · ${chapter.sections.length}টি section` : `Chapter ${chapterIndex + 1} · ${chapter.sections.length} sections`}
                  </p>
                  <h2 className="mt-1 text-xl font-black tracking-tight text-slate-900 dark:text-white sm:text-2xl">{text(chapter.title, language)}</h2>
                  <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600 dark:text-slate-300">{text(chapter.summary, language)}</p>
                </div>
              </div>
            </header>

            <div className="space-y-4 p-4 sm:p-6">
              {chapter.sections.map(section => (
                <ReportSectionCard key={section.number} section={section} language={language} />
              ))}
            </div>
          </section>
        );
      })}

      <section id="mindcare-report-references" className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-6">
        <h2 className="flex items-center gap-3 text-xl font-black text-slate-900 dark:text-white">
          <FileText className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          References
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {isBn
            ? 'এগুলো ব্যবহৃত technology ও security practice-এর official documentation। Related-work-এর peer-reviewed academic source final submission-এ supervisor/department-এর citation style অনুযায়ী যোগ করতে হবে।'
            : 'These are official references for technologies and security practices used. Add peer-reviewed academic sources for related work using the required institutional citation style before final submission.'}
        </p>
        <ol className="mt-4 space-y-3">
          {references.map(reference => (
            <li key={reference.id} className="flex flex-col gap-1 rounded-xl border border-slate-200 p-3 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">[{reference.id}] {reference.title}</span>
              <a href={reference.url} target="_blank" rel="noopener noreferrer" className="break-all text-xs text-emerald-700 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-200">{reference.url}</a>
            </li>
          ))}
        </ol>
      </section>

      <section id="mindcare-report-appendices" className="scroll-mt-24 space-y-4">
        <header className="px-1">
          <h2 className="flex items-center gap-3 text-xl font-black text-slate-900 dark:text-white">
            <FileText className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            Appendices
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{isBn ? 'নমুনা, ব্যবহার নির্দেশিকা, screenshot checklist ও usability questionnaire।' : 'Samples, user manual, screenshot checklist, and usability questionnaire.'}</p>
        </header>
        {appendixContent.map(appendix => (
          <section key={appendix.title.en} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{text(appendix.title, language)}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{text(appendix.intro, language)}</p>
            <ul className="mt-4 space-y-2.5">
              {appendix.points.map((point, index) => (
                <li key={index} className="flex items-start gap-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>{text(point, language)}</span>
                </li>
              ))}
            </ul>
            {appendix.code && <CodeBlock code={appendix.code} />}
          </section>
        ))}
      </section>

      <footer className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/25 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-extrabold text-slate-900 dark:text-white">
              {isBn ? 'Final academic submission-এর আগে' : 'Before final academic submission'}
            </h2>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              {isBn
                ? 'নিজস্ব cover page, institution format, supervisor-approved citations, বাস্তব test evidence, deployment details এবং অনুমতিপ্রাপ্ত screenshot যোগ করুন। এই report repository-এর observed implementation-এর সঙ্গে মিলিয়ে লেখা।'
                : 'Add your cover page, institutional format, supervisor-approved citations, actual test evidence, deployment details, and approved screenshots. This report is written against the implementation observed in the repository.'}
            </p>
          </div>
          <button type="button" onClick={onBack} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {isBn ? 'About Team-এ ফিরুন' : 'Back to About Team'}
          </button>
        </div>
      </footer>
    </article>
  );
};

interface ReportSectionCardProps {
  section: ReportSection;
  language: Language;
}

const ReportSectionCard: React.FC<ReportSectionCardProps> = ({ section, language }) => {
  const isBn = language === 'bn';
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
      <header className="border-b border-slate-100 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-900/30 sm:p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400">{section.number}</p>
        <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{text(section.title, language)}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{text(section.summary, language)}</p>
      </header>
      <div className="space-y-4 p-4 sm:p-5">
        {section.points && (
          <ul className="space-y-2.5">
            {section.points.map((point, index) => (
              <li key={index} className="flex items-start gap-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>{text(point, language)}</span>
              </li>
            ))}
          </ul>
        )}
        {section.diagram && <DiagramPanel diagram={section.diagram} language={language} />}
        {section.codeExamples?.map(example => (
          <section key={example.title.en}>
            <h4 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <Braces className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              {text(example.title, language)}
            </h4>
            <CodeBlock code={example.code} />
          </section>
        ))}
        {section.note && (
          <aside className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-amber-100">
            <strong className="mb-1 block">{isBn ? 'দ্রষ্টব্য' : 'Note'}</strong>
            {text(section.note, language)}
          </aside>
        )}
      </div>
    </article>
  );
};

interface DiagramPanelProps {
  diagram: DiagramData;
  language: Language;
}

const DiagramPanel: React.FC<DiagramPanelProps> = ({ diagram, language }) => (
  <section className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-cyan-50/70 p-4 dark:border-emerald-900/60 dark:from-emerald-950/25 dark:to-cyan-950/15">
    <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
      {diagram.type === 'flow'
        ? <Workflow className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
        : <Network className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />}
      {language === 'bn' ? 'Diagram' : 'Diagram'}
    </h4>
    {diagram.type === 'flow' ? (
      <ol className="flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {diagram.nodes.map((node, index) => (
          <React.Fragment key={index}>
            <li className="flex min-h-12 flex-1 items-center justify-center rounded-xl border border-emerald-200/80 bg-white px-3 py-2 text-center text-xs font-semibold leading-5 text-slate-700 shadow-sm dark:border-emerald-900/60 dark:bg-slate-900/70 dark:text-slate-200">
              <span className="mr-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-black text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">{index + 1}</span>
              {text(node, language)}
            </li>
            {index < diagram.nodes.length - 1 && <ArrowRight className="mx-auto h-4 w-4 shrink-0 rotate-90 text-emerald-700 sm:rotate-0 dark:text-emerald-400" aria-hidden="true" />}
          </React.Fragment>
        ))}
      </ol>
    ) : (
      <>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {diagram.nodes.map((node, index) => (
            <div key={index} className="rounded-xl border border-emerald-200/80 bg-white px-3 py-3 text-xs font-semibold leading-5 text-slate-700 shadow-sm dark:border-emerald-900/60 dark:bg-slate-900/70 dark:text-slate-200">
              <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-black text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">{index + 1}</span>
              {text(node, language)}
            </div>
          ))}
        </div>
        {diagram.relations && (
          <ul className="mt-3 space-y-2 border-t border-emerald-200 pt-3 dark:border-emerald-900/60">
            {diagram.relations.map((relation, index) => (
              <li key={index} className="text-xs leading-5 text-slate-600 dark:text-slate-300">
                <span className="mr-2 font-black text-emerald-700 dark:text-emerald-400">↳</span>{text(relation, language)}
              </li>
            ))}
          </ul>
        )}
      </>
    )}
  </section>
);

const CodeBlock: React.FC<{ code: string }> = ({ code }) => (
  <pre className="max-h-[28rem] overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs leading-6 text-emerald-100 sm:text-[13px]">
    <code>{code}</code>
  </pre>
);
