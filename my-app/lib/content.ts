// Every piece of text on the site lives here. Replace anything in [brackets].

export const profile = {
  name: "Hans Adrian Lao",
  shortName: "Hans Lao",
  initials: "HL",
  role: "Software Engineer",
  location: "[City, Country]",
  headline: "I build things and bring people together to build them.",
  // Background-removed cutout in /public; the hero headline is layered around it.
  photo: "/me.png" as string | null,
};

// Replace each href with your own profile link.
export const socials = [
  { label: "Instagram", href: "https://www.instagram.com/hansusenpai/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/hanslao05/" },
  { label: "GitHub", href: "https://github.com/NissanAlGaib" },
  { label: "Facebook", href: "https://www.facebook.com/hans.lao.35/" },
] as const;

export const about = {
  heading: "The coder behind the vibe",
  intro:
    "A developer and community leader based in the Philippines always eager to discover and learn new things in tech.",
  // One chapter is open at a time, and the helix turns to the photos with the same id
  // (see gallery below). Wrap words in **double asterisks** to brighten them.
  chapters: [
    {
      id: "student",
      title: "The student",
      text: "I'm a 4th year student at **Western Mindanao State University**, and it's where programming became more than a subject to me. Writing code gave me a way to create and innovate: to start with a rough idea and keep shaping it until it actually works.",
    },
    {
      id: "lead",
      title: "The community lead",
      text: "University also brought out one of my strongest skills, leadership. As the Lead of **Google Developer Groups on Campus Crimsons**, I get to do more than build on my own. I help bring students together, make room for them to learn from each other, and show newcomers that they belong in tech too.",
    },
    {
      id: "competitor",
      title: "The competitor",
      text: "I also like putting myself to the test in cybersecurity. My team and I have competed in Hack4Gov, the national competition the DICT hosts every year, and **placed 3rd two years in a row**. It's the kind of pressure that teaches you to stay calm when a problem won't budge, split the work and trust the people beside you.",
    },
  ],
  closing: "What drives me is turning ideas into things people can use, and helping others discover that they can build too. Whether I'm writing code, leading a community or chasing a flag with my team, I'm ready for the next challenge.",
  paragraphs: [
    "[How you got into tech, and the kind of problems you like working on.]",
    "[What you are like outside of code: interests, values, how you work with a team.]",
  ],
  skills: ["[Language]", "[Framework]", "[Tool]", "[Design skill]", "[Soft skill]"],
};

// Photos for the helix in the About section. Put a file in /public/gallery, then add a line
// here with the chapter it belongs to. Fewer than ten photos repeat to fill the spiral.
// Square pictures show uncropped.
export const gallery: { src: string; alt: string; chapter: string }[] = [
  { src: "/gallery/InfoSession.jpg", alt: "Speaking at the GDG on Campus WMSU Info Session 2025", chapter: "lead" },
  { src: "/gallery/InfoSession2.jpg", alt: "Presenting a certificate of appreciation at the Info Session", chapter: "lead" },
  { src: "/gallery/InfoSession3.jpg", alt: "Handing a speaker their certificate and gift at the Info Session", chapter: "lead" },
  { src: "/gallery/me.jpg", alt: "A photo of me", chapter: "student" },
  { src: "/gallery/me2.jpg", alt: "Another photo of me", chapter: "student" },
  { src: "/gallery/h4g.jpg", alt: "H4G Cybersecurity Competition", chapter: "competitor" },
  { src: "/gallery/h4g2.jpg", alt: "H4G Cybersecurity Competition 2", chapter: "competitor" },
  { src: "/gallery/h4g3.jpg", alt: "H4G Cybersecurity Competition 3", chapter: "competitor" },
];

export const projectCategories = ["Web", "Mobile", "Other"] as const;

export type Project = {
  id: string; // also the folder in /public/projects that holds its photos
  title: string;
  category: (typeof projectCategories)[number];
  label: string; // the kind of project, shown on the card
  year: string;
  summary: string; // one line
  description: string;
  stats?: { value: string; label: string }[];
  note?: string; // thesis, team project and so on
  stack: string[];
  screens?: "phone"; // set for portrait screenshots, which are shown as phones
  repo?: string;
  href?: string; // live site
};

export const projectsHeading = "Things I have built";

// Shown as stacked cards, in this order. To add photos, drop image files into
// /public/projects/<id>/. They are picked up automatically, in file name order.
export const projects: Project[] = [
  {
    id: "mochi",
    title: "MOCHI",
    category: "Other",
    label: "AI security",
    year: "2026",
    summary: "Middleware that guards chatbots against prompt injection.",
    description:
      "MOCHI checks every message before it reaches the model and every reply before it reaches the user, in English, Tagalog and Taglish. It works with apps built on OpenAI, Anthropic, Gemini or Ollama and runs on a CPU.",
    stats: [
      { value: "99.29%", label: "of attacks caught in a 25,639-message test set" },
      { value: "85.3%", label: "of 1,000 unseen, human-written attacks caught" },
    ],
    note: "Undergraduate thesis, team of three",
    stack: ["Python", "FastAPI", "PyTorch", "Transformers"],
    repo: "https://github.com/NissanAlGaib/MOCHI",
  },
  {
    id: "reviewme",
    title: "ReviewMe",
    category: "Web",
    label: "Study tool",
    year: "2026",
    summary: "Turns exam materials into quizzes you can review.",
    description:
      "Upload an exam, an answer key or lecture notes, and ReviewMe uses Gemini to pull out or write multiple-choice, true-or-false and identification questions. Take the quiz, look back at your attempts and share a set with a link.",
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Better Auth", "Gemini API"],
    repo: "https://github.com/NissanAlGaib/ReviewMe",
    href: "https://review-me-chi.vercel.app/",
  },
  {
    id: "pawlink",
    title: "PawLink",
    category: "Mobile",
    label: "Mobile app",
    year: "2025 to 2026",
    summary: "Matchmaking for responsible pet breeding.",
    description:
      "Owners verify their pets, find a match, chat and agree on a breeding contract, then keep track of health records and litters. An AI model identifies breeds, and a web admin panel handles verification and payments.",
    note: "Team project",
    stack: ["React Native", "Expo", "TypeScript", "Laravel", "MySQL", "TensorFlow"],
    screens: "phone",
    repo: "https://github.com/NissanAlGaib/KHAT",
  },
  {
    id: "accreditation",
    title: "Org Accreditation",
    category: "Web",
    label: "School system",
    year: "2026",
    summary: "Accreditation for student organizations, without the paper chase.",
    description:
      "Organization presidents upload their requirements and follow where each one stands. Admins verify them or return them with remarks, manage the requirement list and keep an archive for every academic year.",
    stack: ["PHP", "MySQL", "JavaScript", "Tailwind CSS"],
    repo: "https://github.com/NissanAlGaib/Org-Accreditation-System",
  },
  {
    id: "portfolio",
    title: "This Portfolio",
    category: "Web",
    label: "Personal site",
    year: "2026",
    summary: "The site you are looking at.",
    description:
      "Designed in Figma and built one section at a time, with a water-like background you can stir with your cursor, letters that react as you point at them, a guided scroll between screens and a 3D photo helix.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion", "WebGL2"],
  },
];

export const toolsHeading = "Tools I build with";

// Places named under `also` below that are not projects, as the Tools spotlight shows them.
// `crop` is which part of the picture to keep, as in CSS object-position.
export const toolPlaces: Record<string, { label: string; images: string[]; crop?: string }> = {
  Hack4Gov: { label: "Cybersecurity competition", images: ["/gallery/h4g3.jpg"], crop: "50% 66%" },
};

// The Tools section. A tool is shown as used in every project above whose `stack` names it;
// add anywhere else you used it under `also`.
export const toolGroups: { title: string; tools: { name: string; also?: string[] }[] }[] = [
  {
    title: "Web and mobile",
    tools: [
      { name: "Next.js" },
      { name: "React", also: ["ReviewMe"] },
      { name: "React Native" },
      { name: "Expo" },
      { name: "Laravel" },
      { name: "FastAPI", also: ["PawLink"] },
      { name: "Tailwind CSS", also: ["ReviewMe", "PawLink"] },
    ],
  },
  {
    title: "Languages",
    tools: [
      { name: "TypeScript" },
      { name: "JavaScript" },
      { name: "Python", also: ["PawLink"] },
      { name: "PHP", also: ["PawLink"] },
    ],
  },
  { title: "Data", tools: [{ name: "PostgreSQL" }, { name: "MySQL" }, { name: "Prisma" }] },
  {
    title: "AI and machine learning",
    tools: [{ name: "PyTorch" }, { name: "Transformers" }, { name: "TensorFlow" }, { name: "Gemini API" }],
  },
  {
    title: "Design and workflow",
    tools: [
      { name: "Figma", also: ["This Portfolio"] },
      { name: "Git", also: ["MOCHI", "ReviewMe", "PawLink", "Org Accreditation"] },
      { name: "GitHub", also: ["MOCHI", "ReviewMe", "PawLink", "Org Accreditation"] },
    ],
  },
  {
    title: "Security",
    tools: [
      { name: "Wireshark", also: ["Hack4Gov"] },
      { name: "Burp Suite", also: ["Hack4Gov"] },
      { name: "Nmap", also: ["Hack4Gov"] },
      { name: "Kali Linux", also: ["Hack4Gov"] },
    ],
  },
];

export type Competition = {
  name: string;
  date: string;
  result: string; // e.g. "Champion", "Finalist", "Participant"
  description: string;
};

// Newest first.
export const competitions: Competition[] = [
  {
    name: "[Competition name]",
    date: "[Month Year]",
    result: "[Placement]",
    description: "[What you built or solved, your role, and what you learned.]",
  },
  {
    name: "[Competition name]",
    date: "[Month Year]",
    result: "[Placement]",
    description: "[What you built or solved, your role, and what you learned.]",
  },
  {
    name: "[Competition name]",
    date: "[Month Year]",
    result: "[Placement]",
    description: "[What you built or solved, your role, and what you learned.]",
  },
];

export const leadership = {
  role: "GDGC Lead",
  organization: "Google Developer Groups on Campus, [University]",
  term: "[Start] to [End]",
  summary:
    "[What you set out to do as lead, and what changed in the community during your term.]",
  stats: [
    { value: "[#]", label: "Members" },
    { value: "[#]", label: "Events run" },
    { value: "[#]", label: "Core team" },
  ],
  highlights: [
    {
      title: "[Flagship event]",
      description: "[What it was, how many came, and why it mattered.]",
    },
    {
      title: "[Workshop or study series]",
      description: "[The topics covered and what people could do afterwards.]",
    },
    {
      title: "[Team or partnership]",
      description: "[How you grew the team or who you worked with.]",
    },
  ],
};

export const contact = {
  heading: "Let's talk",
  message: "Have a project in mind, an event to plan or a challenge to take on? I'd love to hear from you.",
  // Put an address here to show an email button in the footer. Empty hides it.
  email: "",
  links: [
    { label: "GitHub", href: "https://github.com/NissanAlGaib" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
  ],
};
