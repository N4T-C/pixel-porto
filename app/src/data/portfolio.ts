export type DistrictId =
  | 'home'
  | 'ai-lab'
  | 'projects'
  | 'hardware'
  | 'media'
  | 'achievements'
  | 'contact';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'ai' | 'product' | 'mobile' | 'automation' | 'simulation';
  status: string;
  problem: string;
  solution: string;
  tech: string[];
  screenshots?: { src: string; caption: string; isMobile?: boolean }[];
  links?: { label: string; url: string; note?: string }[];
  highlight?: string;
  confidential?: boolean;
}

export interface ExperienceItem {
  role: string;
  org: string;
  period: string;
  summary: string;
  category: 'internship' | 'founder' | 'leadership' | 'creator' | 'ambassador';
}

export interface DistrictInfo {
  id: DistrictId;
  name: string;
  shortName: string;
  color: string;
  icon: string;
  tagline: string;
  spawnX: number;
  spawnY: number;
  description: string;
}

export const PROFILE = {
  name: 'Nathaniel Christian',
  shortName: 'NAT',
  headline: 'Founder of EZFOODZ • Product Manager • AI & Full-Stack Developer',
  subheadline: 'Integrated M.Tech CSE @ SSN College of Engineering (2024–2029)',
  cgpa: '8.19',
  education: [
    {
      institution: 'SSN College of Engineering',
      degree: 'Integrated M.Tech Computer Science Engineering',
      period: '2024–2029',
      detail: 'CGPA: 8.19',
    },
    {
      institution: 'SBOA School & Junior College',
      degree: 'Primary & Higher Secondary Education',
      period: '2010–2024',
      detail: '',
    },
  ],
  bio: 'Builder, product thinker, and aspiring founder focused on solving real-world problems through AI, full-stack systems, and disciplined execution. I care deeply about management, entrepreneurship, and leadership — turning ideas into practical tools people actually use.',
  vision: {
    title: 'NATC Industries (Long-Term Vision)',
    badge: 'Future Entrepreneurial Vision',
    statement:
      'NATC Industries is my long-term entrepreneurial vision — not yet an established company. My goal is to grow as a product leader, engineer, and strategist, building useful ventures that eventually compound into a broader technology and product ecosystem.',
  },
  contact: {
    email: 'nathanielc2007@gmail.com',
    // Phone number intentionally omitted for privacy.
    socials: [
      { label: 'GitHub', url: 'https://github.com/N4T-C', handle: '@N4T-C' },
      {
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/nathanielchristian0101/',
        handle: 'in/nathanielchristian0101',
      },
      {
        label: 'Instagram',
        url: 'https://www.instagram.com/thenatrants/',
        handle: '@thenatrants',
      },
      {
        label: 'Portfolio v1',
        url: 'https://natc-portfolio-v1.vercel.app/',
        handle: 'natc-portfolio-v1.vercel.app',
      },
    ],
  },
};

export const SKILLS: { group: string; items: string[] }[] = [
  {
    group: 'Product & Management',
    items: [
      'Product Planning',
      'Project Coordination',
      'Workflow Analysis',
      'Team Management',
      'Problem Solving',
    ],
  },
  {
    group: 'AI & Automation',
    items: [
      'AI Integration',
      'Prompt Engineering',
      'Workflow Automation',
      'LLM Tools',
      'AI-Assisted Productivity',
    ],
  },
  {
    group: 'Programming',
    items: ['Python', 'HTML5', 'JavaScript', 'Java', 'SQL', 'C'],
  },
  {
    group: 'Frameworks & Development',
    items: ['React', 'Next.js', 'FastAPI', 'Django', 'Flutter', 'Firebase'],
  },
  {
    group: 'Tools & Platforms',
    items: [
      'Git',
      'GitHub',
      'Docker',
      'VS Code',
      'Google AI Studio',
      'Hugging Face',
      'Gemini',
      'Claude',
      'Replit',
    ],
  },
  {
    group: 'Business & Marketing',
    items: [
      'Digital Marketing',
      'Social Media Management',
      'Event Management',
      'Process Optimization',
    ],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Automation & Design Intern',
    org: 'Mahindra Research Valley',
    period: 'June–July 2026',
    summary:
      'Worked on Mahindra AI (MAI), developing automation scripts to transform and structure raw Excel data into organized datasets for operational teams. (Confidential internal details omitted.)',
    category: 'internship',
  },
  {
    role: 'Student Brand Ambassador',
    org: 'Dell Technologies',
    period: 'December 2026–Present',
    summary:
      'Participating in student-focused brand promotion, campus outreach, and digital marketing initiatives.',
    category: 'ambassador',
  },
  {
    role: 'Founder & Product Lead',
    org: 'EZFOODZ',
    period: 'Startup Concept',
    summary:
      'Founded and led an intra-campus food delivery startup concept, overseeing product planning, development, and coordination of student, restaurant, and delivery workflows.',
    category: 'founder',
  },
  {
    role: 'Independent Content Creator',
    org: 'Instagram & YouTube',
    period: 'Ongoing',
    summary:
      'Experimented with content strategy, scripting, on-camera presentation, and audience engagement; achieved 247K views on an Instagram Reel and grew a separate YouTube channel to approximately 780 subscribers.',
    category: 'creator',
  },
  {
    role: 'Content Automation Team Lead',
    org: 'Peak Top Vids',
    period: 'Team Lead',
    summary:
      'Led a 3-member creator team, automating ranking-style Shorts production and publishing; helped grow the channel to approximately 4.1K subscribers.',
    category: 'creator',
  },
];

export const LEADERSHIP_ROLES = [
  { role: 'Event Management Head', org: 'AI Student Club, SSN' },
  { role: 'Junior Core Management', org: 'Lakshya Entrepreneurship Club' },
  { role: 'PR & Marketing Core Management', org: 'Coding Club, SSN' },
  { role: 'OSS Junior Core Management', org: 'Coding Club, SSN' },
  { role: 'Marketing & Social Media', org: 'GeeksforGeeks Student Chapter' },
  { role: 'Crowd Committee Coordinator', org: "Instincts '25" },
  { role: 'Web Development Head', org: "IEEE SSIT '26" },
];

export const ACHIEVEMENTS = [
  {
    title: "Top 10 Finalist — Neurathon '26",
    detail: 'Selected among approximately 200–300 competing teams for SpellFolio.',
    badge: 'Hackathon',
  },
  {
    title: 'Ranked 51st — Smart India Hackathon',
    detail:
      '4-Way Junction Traffic Optimization Simulator — narrowly missed the Top 50 finalist cutoff.',
    badge: 'Competition',
  },
  {
    title: '247K Views — Instagram Reel',
    detail: 'Achieved through independent content strategy, scripting, and presentation.',
    badge: 'Creator',
  },
  {
    title: '~4.1K Subscribers — Peak Top Vids',
    detail: 'Grew a ranking-style YouTube Shorts channel by leading a 3-member automation team.',
    badge: 'Growth',
  },
  {
    title: '~780 Subscribers — Separate YouTube Channel',
    detail: 'Built independently through consistent experimentation and audience engagement.',
    badge: 'Creator',
  },
  {
    title: 'CGPA 8.19 — Integrated M.Tech CSE',
    detail: 'SSN College of Engineering (2024–2029).',
    badge: 'Academic',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'ezfoodz',
    title: 'EZFOODZ',
    subtitle: 'Intra-Campus Food Delivery Platform (Founder)',
    category: 'product',
    status: 'Founder Concept / Active Build',
    highlight: 'Flagship Venture',
    problem:
      'Campus canteens become heavily crowded during peak hours, forcing students to wait in long queues — particularly uncomfortable for introverts who must wait for staff to call on them.',
    solution:
      'Founded and led the development of an intra-campus ordering platform featuring remote ordering, pickup verification codes, and a student delivery system allowing peers to earn part-time income.',
    tech: ['Python', 'FastAPI', 'React', 'Flutter', 'Firebase', 'SQLite'],
    screenshots: [
      {
        src: '/assets/projects/ezfoodz-1.png',
        caption: 'Campus Store Hub & live availability',
        isMobile: true,
      },
      {
        src: '/assets/projects/ezfoodz-2.png',
        caption: 'Order history & pickup verification codes',
        isMobile: true,
      },
      {
        src: '/assets/projects/ezfoodz-3.png',
        caption: 'Integrated payment flow prototype',
        isMobile: true,
      },
    ],
    links: [
      { label: 'Portfolio v1 Reference', url: 'https://natc-portfolio-v1.vercel.app/' },
      { label: 'GitHub Profile', url: 'https://github.com/N4T-C' },
    ],
  },
  {
    id: 'shelly',
    title: 'SHELLY',
    subtitle: 'Modular AI Assistant',
    category: 'ai',
    status: 'Proprietary Software (In Development)',
    highlight: 'AI Lab Showcase',
    problem:
      'AI assistants often depend on individual model providers, limiting flexibility and continuity across different AI ecosystems.',
    solution:
      'Developing a modular AI assistant with interchangeable AI providers, MCP integrations, permission controls, and automated tool execution.',
    tech: ['Python', 'MCP', 'LLM APIs', 'Gemini', 'Claude', 'Automation'],
    confidential: true,
  },
  {
    id: 'insta-auto-dm',
    title: 'Instagram Comment-to-DM Automation',
    subtitle: 'Self-Hosted Marketing Automation Engine',
    category: 'automation',
    status: 'Proprietary Software',
    highlight: 'Automation Engine',
    problem:
      'Manually responding to large volumes of Instagram comments with resource links is tedious, while third-party marketing automation platforms can be expensive.',
    solution:
      'Built a self-hosted automation engine using Meta Webhooks to detect keyword-triggered comments and send customized direct messages through an admin dashboard.',
    tech: ['Node.js', 'Express', 'Meta Webhooks', 'Meta Graph API', 'SQLite'],
    screenshots: [
      {
        src: '/assets/projects/insta-auto-dm.png',
        caption: 'Self-hosted campaign & telemetry admin dashboard',
        isMobile: false,
      },
    ],
    confidential: true,
    links: [{ label: 'Instagram (@thenatrants)', url: 'https://www.instagram.com/thenatrants/' }],
  },
  {
    id: 'spellfolio',
    title: 'SpellFolio',
    subtitle: 'AI-Powered ATS Resume Builder',
    category: 'ai',
    status: "Top 10 Finalist — Neurathon '26",
    highlight: 'Top 10 / 200–300 Teams',
    problem:
      'Job seekers often lack awareness of ATS screening systems, causing qualified candidates to miss opportunities due to poorly optimized resumes.',
    solution:
      "Led development of an AI-powered resume optimization platform providing suggestions aligned with job requirements; selected as a Top 10 finalist among approximately 200–300 teams at Neurathon '26.",
    tech: ['React', 'FastAPI', 'Firebase', 'LLM APIs'],
    links: [{ label: 'GitHub Profile', url: 'https://github.com/N4T-C' }],
  },
  {
    id: 'edtek',
    title: 'EdTek',
    subtitle: 'AI-Powered Learning & Assessment Platform',
    category: 'ai',
    status: 'AMD Hackathon Project',
    problem:
      'Generic AI tutors often overwhelm students with information regardless of their learning capacity, while teachers need efficient ways to prepare assessments and revision materials.',
    solution:
      'Developed an AI learning platform for the AMD Hackathon featuring prompt/PDF-based explanations, quizzes after every three interactions, revision cheat-sheet PDFs, and automated question paper generation.',
    tech: ['Next.js', 'React', 'Firebase', 'Gemini AI', 'PDF Generation'],
    links: [{ label: 'GitHub Profile', url: 'https://github.com/N4T-C' }],
  },
  {
    id: 'pixel-pet',
    title: 'Pixel Pet',
    subtitle: 'Virtual Pet Android Application',
    category: 'mobile',
    status: 'Google Play Distribution Prep',
    problem:
      'Taking a consumer mobile application from development to publication requires store preparation, testing, and release management.',
    solution:
      'Developed and prepared a virtual pet Android application for Google Play distribution, handling store listing preparation, testing tracks, and release coordination.',
    tech: ['Flutter', 'Android', 'Google Play Console', 'Release Management'],
    links: [{ label: 'GitHub Profile', url: 'https://github.com/N4T-C' }],
  },
  {
    id: 'traffic-sim',
    title: '4-Way Junction Traffic Simulator',
    subtitle: 'Traffic Optimization Simulator (SIH)',
    category: 'simulation',
    status: 'SIH — Ranked 51st (Near Top 50 Cutoff)',
    problem:
      'Understanding traffic management strategies and comparing scheduling algorithms is difficult without accessible, interactive traffic simulations.',
    solution:
      'Developed an interactive 4-way junction simulator for the Smart India Hackathon, allowing users to generate or control traffic and visualize how different scheduling algorithms influence traffic flow. Ranked 51st, narrowly missing the Top 50 finalist cutoff.',
    tech: ['Python', 'Simulation Algorithms', 'Scheduling Algorithms', 'Replit'],
    links: [{ label: 'GitHub Profile', url: 'https://github.com/N4T-C' }],
  },
];

export const HARDWARE_NOTE = {
  title: 'Hardware Workshop — Verified Status',
  status: 'Placeholder — Ready for Your Verified Hardware Specs',
  message:
    'I am interested in exploring electronics and embedded systems (such as Raspberry Pi, Arduino, and ESP32). Specific completed hardware project entries are intentionally left unfabricated so you can add verified builds, schematics, and photos right into `src/data/portfolio.ts` whenever ready.',
};

// Map coordinates (tile size = 32, world = 64 x 48 tiles = 2048 x 1536 px)
export const DISTRICTS: DistrictInfo[] = [
  {
    id: 'home',
    name: "NAT's Home",
    shortName: 'Home',
    color: '#facc15',
    icon: 'home',
    tagline: 'Welcome Square & Orientation',
    spawnX: 32 * 32,
    spawnY: 30 * 32,
    description: "Starting courtyard with Nathaniel's intro, controls guide, and NATC Industries future vision.",
  },
  {
    id: 'ai-lab',
    name: 'AI Laboratory',
    shortName: 'AI Lab',
    color: '#22d3ee',
    icon: 'cpu',
    tagline: 'SHELLY, SpellFolio & EdTek',
    spawnX: 14 * 32,
    spawnY: 22 * 32,
    description: 'AI assistants, modular MCP tools, adaptive learning, and hackathon AI builds.',
  },
  {
    id: 'projects',
    name: 'Project District',
    shortName: 'Projects',
    color: '#f97316',
    icon: 'briefcase',
    tagline: 'EZFOODZ, Pixel Pet & Builds',
    spawnX: 32 * 32,
    spawnY: 13 * 32,
    description: 'Flagship venture EZFOODZ, Android apps, automation engines, and traffic simulator.',
  },
  {
    id: 'hardware',
    name: 'Hardware Workshop',
    shortName: 'Hardware',
    color: '#a3e635',
    icon: 'wrench',
    tagline: 'Embedded & Electronics Lab',
    spawnX: 50 * 32,
    spawnY: 22 * 32,
    description: 'A workshop space reserved for verified Raspberry Pi, Arduino, and ESP32 builds.',
  },
  {
    id: 'media',
    name: 'Media & Creator Studio',
    shortName: 'Studio',
    color: '#e879f9',
    icon: 'video',
    tagline: 'YouTube, Reels & Peak Top Vids',
    spawnX: 14 * 32,
    spawnY: 11 * 32,
    description: '247K Reel views, ~4.1K Peak Top Vids subs, and ~780 personal channel subs.',
  },
  {
    id: 'achievements',
    name: 'Achievement Hall',
    shortName: 'Hall',
    color: '#fbbf24',
    icon: 'trophy',
    tagline: 'Internships, Leadership & Honours',
    spawnX: 50 * 32,
    spawnY: 11 * 32,
    description: 'Mahindra Research Valley, Dell Ambassador, Neurathon Top 10, SSN leadership & CGPA 8.19.',
  },
  {
    id: 'contact',
    name: 'Contact Centre',
    shortName: 'Contact',
    color: '#14b8a6',
    icon: 'mail',
    tagline: 'Connect & Collaborate',
    spawnX: 46 * 32,
    spawnY: 36 * 32,
    description: 'GitHub, LinkedIn, Instagram (@thenatrants), Email, and NATC Industries vision.',
  },
];
