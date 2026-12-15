import { CONTACT_EMAIL } from "@/app/data/appInfo";

type Lang = "en" | "bn";

export type LegalSection = { title: string; body: string };

export type LegalDoc = {
  title: string;
  intro: string;
  sections: LegalSection[];
};

const contact = {
  en: CONTACT_EMAIL
    ? `Write to us at ${CONTACT_EMAIL}. You can also use Settings, then Send feedback.`
    : "Use Settings, then Send feedback in the app.",
  bn: CONTACT_EMAIL
    ? `আমাদের লিখুন: ${CONTACT_EMAIL}। অ্যাপের সেটিংসে গিয়ে মতামত পাঠাতেও পারেন।`
    : "অ্যাপের সেটিংসে গিয়ে মতামত পাঠান।",
};

export const PRIVACY: Record<Lang, LegalDoc> = {
  en: {
    title: "Privacy Policy",
    intro:
      "ShohozMoney is a personal money app. This page explains in plain words what happens to your information.",
    sections: [
      {
        title: "Your data stays on your phone",
        body: "Everything you enter (spending, income, accounts, budgets, goals, debts, investments, notes, receipt photos and settings) is saved only in your own browser or phone storage. ShohozMoney has no accounts. We do not receive, see or keep your financial data on any server of ours.",
      },
      {
        title: "What we do not do",
        body: "We do not sell your data. We do not show ads. This version has no trackers and no analytics.",
      },
      {
        title: "Camera, photos and voice",
        body: "When you use the camera, the photo is read on your device to find the total. It is not uploaded. When you use the microphone, your phone or browser's own speech service turns your voice into text. On many Android phones that service is run by Google and follows Google's privacy policy. We do not receive your voice. Permission is asked only when you tap these buttons, and you can turn it off any time in your phone settings.",
      },
      {
        title: "Notifications",
        body: "Reminders are created on your device. No notification service of ours receives your data.",
      },
      {
        title: "Our website host",
        body: "The app is delivered through Vercel. Like any website host, it may record technical details such as your IP address and browser type to run and protect the service.",
      },
      {
        title: "Backups and deleting your data",
        body: "You can save a backup file yourself, and you decide where it is kept. To delete everything, use Settings, then Delete my data, or clear the site data in your browser, or uninstall the app. Because we hold no copy, we cannot get deleted data back.",
      },
      {
        title: "App lock",
        body: "The optional PIN lock keeps casual onlookers out of the app on your device. It is not strong encryption.",
      },
      {
        title: "Children",
        body: "ShohozMoney is not meant for children under 13.",
      },
      {
        title: "Changes",
        body: "If we ever add accounts, cloud backup, ads or analytics, we will update this page first and ask you where the law requires it.",
      },
      { title: "Contact", body: contact.en },
    ],
  },
  bn: {
    title: "গোপনীয়তা নীতি",
    intro:
      "ShohozMoney আপনার নিজের টাকার হিসাবের অ্যাপ। আপনার তথ্যের কী হয়, এখানে সহজ ভাষায় লেখা আছে।",
    sections: [
      {
        title: "আপনার তথ্য থাকে আপনার ফোনেই",
        body: "আপনি যা লেখেন (খরচ, আয়, অ্যাকাউন্ট, বাজেট, লক্ষ্য, ঋণ, বিনিয়োগ, নোট, রসিদের ছবি ও সেটিংস) তা শুধু আপনার নিজের ব্রাউজার বা ফোনের স্টোরেজে জমা থাকে। ShohozMoney-এ কোনো অ্যাকাউন্ট নেই। আপনার আর্থিক তথ্য আমরা পাই না, দেখি না, আমাদের কোনো সার্ভারে রাখিও না।",
      },
      {
        title: "আমরা যা করি না",
        body: "আমরা আপনার তথ্য বিক্রি করি না। কোনো বিজ্ঞাপন দেখাই না। এই সংস্করণে কোনো ট্র্যাকার বা অ্যানালিটিক্স নেই।",
      },
      {
        title: "ক্যামেরা, ছবি ও ভয়েস",
        body: "ক্যামেরা ব্যবহার করলে মোট অংক পড়ার কাজটি আপনার ফোনেই হয়, ছবি কোথাও আপলোড হয় না। মাইক্রোফোন ব্যবহার করলে আপনার ফোন বা ব্রাউজারের নিজস্ব স্পিচ সার্ভিস কথাকে লেখায় বদলায়। অনেক অ্যান্ড্রয়েড ফোনে এই সার্ভিস গুগলের এবং গুগলের গোপনীয়তা নীতি মেনে চলে। আপনার ভয়েস আমরা পাই না। এই বাটনগুলোতে চাপ দিলেই শুধু অনুমতি চাওয়া হয়, আর ফোনের সেটিংসে গিয়ে যেকোনো সময় বন্ধ করতে পারেন।",
      },
      {
        title: "নোটিফিকেশন",
        body: "রিমাইন্ডার আপনার ফোনেই তৈরি হয়। আমাদের কোনো নোটিফিকেশন সার্ভিস আপনার তথ্য পায় না।",
      },
      {
        title: "ওয়েবসাইট হোস্ট",
        body: "অ্যাপটি Vercel-এর মাধ্যমে পৌঁছায়। যেকোনো ওয়েবসাইট হোস্টের মতো তারা সেবা চালাতে ও সুরক্ষিত রাখতে আপনার আইপি ঠিকানা ও ব্রাউজারের ধরনের মতো প্রযুক্তিগত তথ্য রেকর্ড করতে পারে।",
      },
      {
        title: "ব্যাকআপ ও তথ্য মুছে ফেলা",
        body: "আপনি নিজেই ব্যাকআপ ফাইল সেভ করতে পারেন, কোথায় রাখবেন সেটা আপনার সিদ্ধান্ত। সব মুছতে সেটিংসে গিয়ে \"আমার তথ্য মুছুন\" চাপুন, অথবা ব্রাউজারের সাইট ডেটা মুছুন, অথবা অ্যাপ আনইনস্টল করুন। আমাদের কাছে কোনো কপি নেই, তাই মুছে যাওয়া তথ্য ফিরিয়ে দিতে পারি না।",
      },
      {
        title: "অ্যাপ লক",
        body: "ঐচ্ছিক পিন লক আপনার ফোনে অন্য কেউ হঠাৎ অ্যাপ খুলে দেখা আটকায়। এটি শক্তিশালী এনক্রিপশন নয়।",
      },
      {
        title: "শিশু",
        body: "ShohozMoney ১৩ বছরের কম বয়সী শিশুদের জন্য নয়।",
      },
      {
        title: "পরিবর্তন",
        body: "ভবিষ্যতে অ্যাকাউন্ট, ক্লাউড ব্যাকআপ, বিজ্ঞাপন বা অ্যানালিটিক্স যোগ করলে আগে এই পাতা বদলাব, আর আইন চাইলে আপনার অনুমতি নেব।",
      },
      { title: "যোগাযোগ", body: contact.bn },
    ],
  },
};

export const TERMS: Record<Lang, LegalDoc> = {
  en: {
    title: "Terms of Use",
    intro:
      "These are the simple rules for using ShohozMoney. By using the app you agree to them.",
    sections: [
      {
        title: "What ShohozMoney is",
        body: "ShohozMoney is a free personal tool for tracking money and making plans.",
      },
      {
        title: "Not financial advice",
        body: "Numbers, plans, free-by dates, savings targets and tips are estimates based on what you enter and on simple assumptions, such as interest rates and price rises. They are not financial, investment, tax or legal advice. Please check important decisions with a qualified person. Planned results are not promised.",
      },
      {
        title: "Your data and backups",
        body: "Your data is stored on your own device. If you clear your browser data, change phones or uninstall without a backup, it can be lost. Please save a backup regularly.",
      },
      {
        title: "Your part",
        body: "Keep your device and PIN safe. Enter correct information, because the results depend on it.",
      },
      {
        title: "Fair use",
        body: "Please do not misuse the app, try to break it, or copy it and call it your own.",
      },
      {
        title: "As is",
        body: "The app is provided as it is. We do not promise it is free of errors or always available. As far as the law allows, we are not responsible for losses from using the app or relying on its numbers.",
      },
      {
        title: "Changes",
        body: "We may update the app and these terms. If you keep using the app after a change, you accept the new terms.",
      },
      {
        title: "Law",
        body: "These terms are governed by the laws of Bangladesh.",
      },
      { title: "Contact", body: contact.en },
    ],
  },
  bn: {
    title: "ব্যবহারের শর্ত",
    intro:
      "ShohozMoney ব্যবহারের সহজ নিয়মগুলো এখানে। অ্যাপ ব্যবহার করলে আপনি এগুলো মেনে নিচ্ছেন।",
    sections: [
      {
        title: "ShohozMoney কী",
        body: "ShohozMoney টাকার হিসাব রাখা ও পরিকল্পনা করার একটি বিনামূল্যের ব্যক্তিগত টুল।",
      },
      {
        title: "আর্থিক পরামর্শ নয়",
        body: "সংখ্যা, পরিকল্পনা, মুক্তির তারিখ, জমানোর লক্ষ্য ও পরামর্শ আপনার দেওয়া তথ্য এবং সুদের হার ও দাম বাড়ার মতো সহজ অনুমানের ওপর ভিত্তি করা আনুমানিক হিসাব। এগুলো আর্থিক, বিনিয়োগ, কর বা আইনি পরামর্শ নয়। বড় সিদ্ধান্তের আগে যোগ্য কারও সঙ্গে কথা বলুন। পরিকল্পিত ফলের কোনো নিশ্চয়তা নেই।",
      },
      {
        title: "আপনার তথ্য ও ব্যাকআপ",
        body: "আপনার তথ্য আপনার নিজের ডিভাইসে থাকে। ব্যাকআপ ছাড়া ব্রাউজারের ডেটা মুছলে, ফোন বদলালে বা অ্যাপ আনইনস্টল করলে তথ্য হারিয়ে যেতে পারে। নিয়মিত ব্যাকআপ সেভ করুন।",
      },
      {
        title: "আপনার দায়িত্ব",
        body: "ফোন ও পিন নিরাপদে রাখুন। সঠিক তথ্য দিন, কারণ ফল তার ওপরই নির্ভর করে।",
      },
      {
        title: "সঠিক ব্যবহার",
        body: "অ্যাপের অপব্যবহার, ভাঙার চেষ্টা বা নকল করে নিজের বলে চালানো করবেন না।",
      },
      {
        title: "যেমন আছে তেমন",
        body: "অ্যাপ যেমন আছে তেমনই দেওয়া হয়। এটি ভুলমুক্ত বা সবসময় চালু থাকবে, এমন প্রতিশ্রুতি দিই না। আইন যতটা অনুমতি দেয়, অ্যাপ ব্যবহার বা এর সংখ্যার ওপর ভরসা করে হওয়া ক্ষতির দায় আমরা নিই না।",
      },
      {
        title: "পরিবর্তন",
        body: "আমরা অ্যাপ ও এই শর্ত বদলাতে পারি। বদলের পরও অ্যাপ ব্যবহার করলে নতুন শর্ত মেনে নিচ্ছেন বলে ধরা হবে।",
      },
      {
        title: "আইন",
        body: "এই শর্ত বাংলাদেশের আইন অনুযায়ী চলবে।",
      },
      { title: "যোগাযোগ", body: contact.bn },
    ],
  },
};
