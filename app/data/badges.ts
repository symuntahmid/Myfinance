export type BadgeCategory =
  | "Points"
  | "Saving"
  | "Investment"
  | "Psychology"
  | "Premium";


export type BadgeMetric =
  | "XP"
  | "AMOUNT"
  | "COUNT"
  | "DAYS"
  | "MONTHS";


export type Badge = {

  id: string;

  name: string;

  description: string;

  icon: string;

  category: BadgeCategory;

  requirement: string;

  // Value needed to unlock the badge.
  target: number;

  // What the target value represents.
  metric: BadgeMetric;

  // XP earned after unlocking.
  reward: number;

  premium: boolean;

};



export const badges: Badge[] = [

  /* ==========================================
     POINTS
  ========================================== */

  {
    id: "getting-started",
    name: "Getting Started",
    description:
      "You took your first step on your financial journey.",
    icon: "🌱",
    category: "Points",
    requirement: "Earn 100 XP",
    target: 100,
    metric: "XP",
    reward: 50,
    premium: false,
  },


  {
    id: "momentum",
    name: "Momentum",
    description:
      "You're building consistency and gaining financial momentum.",
    icon: "⚡",
    category: "Points",
    requirement: "Earn 500 XP",
    target: 500,
    metric: "XP",
    reward: 150,
    premium: false,
  },


  {
    id: "money-master",
    name: "Money Master",
    description:
      "Your financial knowledge and habits are becoming stronger.",
    icon: "🏆",
    category: "Points",
    requirement: "Earn 1,000 XP",
    target: 1000,
    metric: "XP",
    reward: 500,
    premium: false,
  },


  {
    id: "financial-champion",
    name: "Financial Champion",
    description:
      "You've reached an elite milestone in your financial journey.",
    icon: "👑",
    category: "Points",
    requirement: "Earn 5,000 XP",
    target: 5000,
    metric: "XP",
    reward: 1000,
    premium: false,
  },



  /* ==========================================
     SAVING
  ========================================== */


  {
    id: "first-saver",
    name: "First Saver",
    description:
      "You started building the habit of paying yourself first.",
    icon: "🐿️",
    category: "Saving",
    requirement: "Save your first 100 currency units",
    target: 100,
    metric: "AMOUNT",
    reward: 100,
    premium: false,
  },


  {
    id: "safety-builder",
    name: "Safety Builder",
    description:
      "You're creating a stronger financial safety net.",
    icon: "🛡️",
    category: "Saving",
    requirement: "Save 1,000 currency units",
    target: 1000,
    metric: "AMOUNT",
    reward: 250,
    premium: false,
  },


  {
    id: "saving-streak",
    name: "Saving Streak",
    description:
      "Consistency is becoming part of your financial identity.",
    icon: "🔥",
    category: "Saving",
    requirement: "Save money for 3 consecutive months",
    target: 3,
    metric: "MONTHS",
    reward: 300,
    premium: false,
  },


  {
    id: "emergency-ready",
    name: "Emergency Ready",
    description:
      "You've built a meaningful financial buffer for unexpected moments.",
    icon: "🏦",
    category: "Saving",
    requirement: "Reach your emergency-fund target",
    target: 1,
    metric: "COUNT",
    reward: 500,
    premium: false,
  },
    /* ==========================================
     INVESTMENT
  ========================================== */


  {
    id: "first-investor",
    name: "First Investor",
    description:
      "You made your first move toward growing your wealth.",
    icon: "🌱",
    category: "Investment",
    requirement: "Make your first investment",
    target: 1,
    metric: "COUNT",
    reward: 150,
    premium: false,
  },


  {
    id: "portfolio-builder",
    name: "Portfolio Builder",
    description:
      "You're moving from saving money to growing it.",
    icon: "📊",
    category: "Investment",
    requirement:
      "Invest a total of 1,000 currency units",
    target: 1000,
    metric: "AMOUNT",
    reward: 300,
    premium: false,
  },


  {
    id: "long-term-thinker",
    name: "Long-Term Thinker",
    description:
      "You understand that wealth building takes patience.",
    icon: "🧠",
    category: "Investment",
    requirement:
      "Maintain an investment for 12 months",
    target: 12,
    metric: "MONTHS",
    reward: 500,
    premium: false,
  },


  {
    id: "diversifier",
    name: "Diversifier",
    description:
      "You're learning not to put all your financial eggs in one basket.",
    icon: "💎",
    category: "Investment",
    requirement:
      "Invest across 3 asset types",
    target: 3,
    metric: "COUNT",
    reward: 400,
    premium: false,
  },



  /* ==========================================
     PSYCHOLOGY / BEHAVIOR
  ========================================== */


  {
    id: "goal-focused",
    name: "Goal Focused",
    description:
      "You consistently make financial decisions with a goal in mind.",
    icon: "🎯",
    category: "Psychology",
    requirement:
      "Maintain a financial goal for 30 days",
    target: 30,
    metric: "DAYS",
    reward: 200,
    premium: false,
  },


  {
    id: "mindful-spender",
    name: "Mindful Spender",
    description:
      "You're becoming more intentional about where your money goes.",
    icon: "🧘",
    category: "Psychology",
    requirement:
      "Track spending consistently for 30 days",
    target: 30,
    metric: "DAYS",
    reward: 250,
    premium: false,
  },


  {
    id: "habit-builder",
    name: "Habit Builder",
    description:
      "Small financial actions are becoming consistent habits.",
    icon: "🔄",
    category: "Psychology",
    requirement:
      "Record financial activity for 14 consecutive days",
    target: 14,
    metric: "DAYS",
    reward: 150,
    premium: false,
  },


  {
    id: "impulse-controller",
    name: "Impulse Controller",
    description:
      "You are learning to pause before making unnecessary purchases.",
    icon: "🛑",
    category: "Psychology",
    requirement:
      "Maintain an intentional spending streak",
    target: 30,
    metric: "DAYS",
    reward: 300,
    premium: false,
  },


  {
    id: "growth-mindset",
    name: "Growth Mindset",
    description:
      "Your financial behavior continues to improve over time.",
    icon: "🌿",
    category: "Psychology",
    requirement:
      "Improve your financial score for 3 consecutive months",
    target: 3,
    metric: "MONTHS",
    reward: 500,
    premium: false,
  },
    /* ==========================================
     PREMIUM
  ========================================== */


  {
    id: "wealth-architect",
    name: "Wealth Architect",
    description:
      "Build a strong combination of saving, investing, and financial consistency.",
    icon: "🏛️",
    category: "Premium",
    requirement:
      "Reach strong milestones across saving and investing",
    target: 1,
    metric: "COUNT",
    reward: 1000,
    premium: true,
  },


  {
    id: "financial-strategist",
    name: "Financial Strategist",
    description:
      "Your financial decisions show consistency across multiple areas.",
    icon: "♟️",
    category: "Premium",
    requirement:
      "Maintain strong saving, investment, and goal habits",
    target: 1,
    metric: "COUNT",
    reward: 1500,
    premium: true,
  },


  {
    id: "money-psychology-master",
    name: "Money Psychology Master",
    description:
      "You've developed sustained, intentional financial behavior.",
    icon: "🧠",
    category: "Premium",
    requirement:
      "Maintain healthy financial habits over an extended period",
    target: 1,
    metric: "COUNT",
    reward: 2000,
    premium: true,
  },

];


/* Bengali names and goals for each badge. Numbers stay English digits. */
export const BADGE_BN: Record<string, { name: string; requirement: string }> = {
  "getting-started": { name: "শুরুটা হলো", requirement: "100 XP অর্জন করুন" },
  momentum: { name: "গতি পেয়েছেন", requirement: "500 XP অর্জন করুন" },
  "money-master": { name: "টাকার ওস্তাদ", requirement: "1,000 XP অর্জন করুন" },
  "financial-champion": { name: "অর্থের চ্যাম্পিয়ন", requirement: "5,000 XP অর্জন করুন" },
  "first-saver": { name: "প্রথম সঞ্চয়ী", requirement: "প্রথম 100 জমান" },
  "safety-builder": { name: "নিরাপত্তা গড়ছেন", requirement: "1,000 জমান" },
  "saving-streak": { name: "টানা সঞ্চয়", requirement: "টানা 3 মাস টাকা জমান" },
  "emergency-ready": { name: "জরুরি অবস্থায় প্রস্তুত", requirement: "জরুরি তহবিলের লক্ষ্যে পৌঁছান" },
  "first-investor": { name: "প্রথম বিনিয়োগকারী", requirement: "প্রথম বিনিয়োগ করুন" },
  "portfolio-builder": { name: "পোর্টফোলিও গড়ছেন", requirement: "মোট 1,000 বিনিয়োগ করুন" },
  "long-term-thinker": { name: "দীর্ঘমেয়াদি ভাবনা", requirement: "12 মাস ধরে একটি বিনিয়োগ রাখুন" },
  diversifier: { name: "ছড়িয়ে বিনিয়োগ", requirement: "3 ধরনের সম্পদে বিনিয়োগ করুন" },
  "goal-focused": { name: "লক্ষ্যে স্থির", requirement: "30 দিন একটি লক্ষ্য ধরে রাখুন" },
  "mindful-spender": { name: "সচেতন খরচকারী", requirement: "30 দিন নিয়মিত খরচ লিখুন" },
  "habit-builder": { name: "অভ্যাস গড়ছেন", requirement: "টানা 14 দিন হিসাব লিখুন" },
  "impulse-controller": { name: "ঝোঁক সামলাতে পারেন", requirement: "ইচ্ছাকৃতভাবে খরচ কমানোর ধারা ধরে রাখুন" },
  "growth-mindset": { name: "এগিয়ে চলার মন", requirement: "টানা 3 মাস আর্থিক স্কোর বাড়ান" },
  "wealth-architect": { name: "সম্পদের স্থপতি", requirement: "সঞ্চয় ও বিনিয়োগে বড় ধাপ পার করুন" },
  "financial-strategist": { name: "আর্থিক কৌশলী", requirement: "সঞ্চয়, বিনিয়োগ ও লক্ষ্যের ভালো অভ্যাস ধরে রাখুন" },
  "money-psychology-master": { name: "টাকার মনের ওস্তাদ", requirement: "অনেক দিন ধরে ভালো আর্থিক অভ্যাস ধরে রাখুন" },
};
