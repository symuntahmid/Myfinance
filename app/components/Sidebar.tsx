"use client";


import AppLogo from "@/app/components/AppLogo";
import {
  useEffect,
  useState,
} from "react";


import NavItem from "./NavItem";


import {
  LayoutDashboard,
  Wallet,
  LineChart,
  FileText,
  Settings,
  User,
  Landmark,
  Bell,
  Target,
  Moon,
  Users, 
  Sparkles,
  Flag,    
  Mountain,
  ArrowLeftRight,
  CreditCard,
  TrendingUp,
  Sunrise,
  Calculator,
  CalendarOff,
} from "lucide-react";


import { usePathname } from "next/navigation";


import { t } from "@/app/data/i18n";
import { getSettings } from "@/app/data/settings";



export default function Sidebar() {


  const pathname =
    usePathname();



const [, setRefresh] =
  useState(0);


  /*
    Update sidebar text
    after changing language
  */

  useEffect(() => {


    const handleLanguageUpdate = () => {

setRefresh(
  value => value + 1
);

    };



    window.addEventListener(
      "languageUpdated",
      handleLanguageUpdate
    );



    return () => {

      window.removeEventListener(
        "languageUpdated",
        handleLanguageUpdate
      );

    };


  }, []);





  const bn = getSettings().language === "bn";

  const groups = [
    {
      title: t("aheadTitle"),
      items: [
        { href: "/vision", name: getSettings().language === "bn" ? "আমার স্বপ্ন" : "My Vision", icon: Mountain },
        { href: "/goals", name: t("goalsTitle"), icon: Target },
        { href: "/occasions", name: t("occMenu"), icon: Moon },
        { href: "/somiti", name: t("somMenu"), icon: Users },
        { href: "/retire", name: bn ? "অবসর" : "Retirement", icon: Sunrise },
        { href: "/ahead", name: t("aheadTitle"), icon: Flag },
      ],
    },
    {
      title: t("moreGroupMoney"),
      items: [
        { href: "/accounts", name: t("accountsTitle"), icon: Landmark },
        { href: "/cash-flow", name: t("cashFlow"), icon: ArrowLeftRight },
        { href: "/debt-plan", name: bn ? "ধার" : "Debts", icon: CreditCard },
        { href: "/net-worth", name: bn ? "মোট সম্পদ" : "Net worth", icon: TrendingUp },
        { href: "/reminders", name: t("billsTitle"), icon: Bell },
      ],
    },
    {
      title: bn ? "টুলস" : "Tools",
      items: [
        { href: "/calculators", name: bn ? "ক্যালকুলেটর" : "Calculators", icon: Calculator },
        { href: "/tax", name: bn ? "কর ও ই-টিআইএন" : "Tax and e-TIN", icon: FileText },
        { href: "/bank-holidays", name: bn ? "ব্যাংক ছুটি" : "Bank holidays", icon: CalendarOff },
        { href: "/trip-split", name: bn ? "ট্রিপ হিসাব" : "Trip split", icon: Users },
      ],
    },
    {
      title: t("moreGroupInsights"),
      items: [
        { href: "/coach", name: t("coachMenu"), icon: Sparkles },
      ],
    },
    {
      title: t("moreGroupYou"),
      items: [
        { href: "/profile", name: t("profile"), icon: User },
        { href: "/settings", name: t("settings"), icon: Settings },
      ],
    },
  ];

  return (

    <aside
      className="
        hidden
        lg:flex
        lg:w-72
        lg:h-screen
        lg:flex-col
        bg-[var(--card)]
        border-r
        border-[var(--border)]
        px-6
        py-8
        shadow-sm
        overflow-hidden
      "
    >



      <div className="mb-8">


        <div className="flex items-center gap-3">
          <AppLogo size={44} />

          <h1
            className="
              text-3xl
              font-extrabold
              tracking-tight
              text-[var(--primary-dark)]
            "
          >
            MyFinance
          </h1>
        </div>



        <p
          className="
            mt-2
            text-sm
            text-[var(--muted)]
          "
        >
          {t("wealthHub")}
        </p>


      </div>






      <nav className="-mr-3 flex-1 space-y-5 overflow-y-auto pr-3">

        <div className="space-y-1">
          <NavItem href="/dashboard" active={pathname === "/dashboard"} icon={<LayoutDashboard size={20} />}>
            {t("dashboard")}
          </NavItem>
          <NavItem href="/money" active={pathname === "/money"} icon={<Wallet size={20} />}>
            {t("myMoney")}
          </NavItem>
          <NavItem href="/investments" active={pathname === "/investments"} icon={<LineChart size={20} />}>
            {t("investments")}
          </NavItem>
          <NavItem href="/reports" active={pathname === "/reports"} icon={<FileText size={20} />}>
            {t("reports")}
          </NavItem>
        </div>

        {groups.map((group) => (
          <div key={group.title}>
            <p className="mb-1 px-4 text-xs font-semibold text-[var(--muted)]">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavItem
                    key={item.href}
                    href={item.href}
                    active={pathname === item.href || pathname.startsWith(`${item.href}/`)}
                    icon={<Icon size={20} />}
                  >
                    {item.name}
                  </NavItem>
                );
              })}
            </div>
          </div>
        ))}

      </nav>



    </aside>

  );

}