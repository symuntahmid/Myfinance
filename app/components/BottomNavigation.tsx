"use client";


import {
  useEffect,
  useState,
} from "react";


import Link from "next/link";

import { createPortal } from "react-dom";


import { usePathname } from "next/navigation";


import {
  LayoutDashboard,
  Wallet,
  LineChart,
  FileText,
  Ellipsis,
  User,
  Landmark,
  Bell,   
  Sparkles,
  Compass, 
  Settings,
  X,
  TrendingUp,
  ArrowLeftRight,
  Target,
  CreditCard,
  Users,
  Mountain,
  Sunrise,
  Calculator,
  CalendarOff,
  LayoutGrid,
} from "lucide-react";

import { getSettings } from "@/app/data/settings";


import { t } from "@/app/data/i18n";




export default function BottomNavigation() {



  const pathname =
    usePathname();



  const [, refresh] =
    useState(0);

  const [moreOpen, setMoreOpen] =
    useState(false);

  const [showAll, setShowAll] =
    useState(false);





  /*
    Refresh navigation labels
    when language changes
  */

  useEffect(() => {


    const handleLanguageUpdate = () => {

      refresh(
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

  const mainTiles = [
    { href: "/reports", name: t("reports"), icon: FileText },
    { href: "/cash-flow", name: t("cashFlow"), icon: ArrowLeftRight },
    { href: "/goals", name: t("goalsTitle"), icon: Target },
    { href: "/debt-plan", name: bn ? "ধার" : "Debts", icon: CreditCard },
    { href: "/somiti", name: t("somMenu"), icon: Users },
    { href: "/vision", name: bn ? "আমার স্বপ্ন" : "My Vision", icon: Mountain },
    { href: "/retire", name: bn ? "অবসর" : "Retirement", icon: Sunrise },
    { href: "/calculators", name: bn ? "ক্যালকুলেটর" : "Calculators", icon: Calculator },
    { href: "/bank-holidays", name: bn ? "ব্যাংক ছুটি" : "Bank holidays", icon: CalendarOff },
    { href: "/trip-split", name: bn ? "ট্রিপ হিসাব" : "Trip split", icon: Users },
    { href: "/tax", name: bn ? "কর ও ই-টিআইএন" : "Tax and e-TIN", icon: FileText },
  ];

  const moreTiles = [
    { href: "/accounts", name: t("accountsTitle"), icon: Landmark },
    { href: "/reminders", name: t("billsTitle"), icon: Bell },
    { href: "/coach", name: t("coachMenu"), icon: Sparkles },
    { href: "/net-worth", name: bn ? "মোট সম্পদ" : "Net worth", icon: TrendingUp },
    { href: "/profile", name: t("profile"), icon: User },
    { href: "/settings", name: t("settings"), icon: Settings },
  ];

  const items = [


    {
      key: "dashboard",
      name: t("dashboard"),
      href: "/dashboard",
      icon: LayoutDashboard,
    },



    {
      key: "myMoney",
      name: t("myMoney"),
      href: "/money",
      icon: Wallet,
    },



    {
      key: "investments",
      name: t("investments"),
      href: "/investments",
      icon: LineChart,
    },



    {
      key: "ahead",
      name: t("aheadTitle"),
      href: "/ahead",
      icon: Compass,
      also: ["/vision", "/retire", "/goals", "/occasions", "/somiti"],
    },

    {
      key: "more",
      name: t("more"),
      href: "/profile",
      icon: Ellipsis,
    },


  ];







  return (


    <nav
      className="
        fixed
        bottom-0
        left-0
        right-0
        z-40
        border-t
        border-[var(--border)]
        bg-[var(--card)]
        backdrop-blur-xl
        shadow-[0_-10px-30px_rgba(0,0,0,.08)]
        lg:hidden
      "
      style={{
        paddingBottom:
          "env(safe-area-inset-bottom)",
      }}
    >





      <div
        className="
          grid
          grid-cols-5
          h-20
        "
      >





        {items.map((item) => {


          const Icon =
            item.icon;



          const active = [
            item.href,
            ...(("also" in item && item.also) || []),
          ].some(
            (href) =>
              pathname === href ||
              pathname.startsWith(href + "/")
          );



          const iconClass =
            active
              ? "bg-[var(--primary)]/15 text-[var(--primary)]"
              : "text-[var(--muted)]";



          const textClass =
            active
              ? "text-[var(--primary)]"
              : "text-[var(--muted)]";






          if (item.key === "more") {
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setMoreOpen(true)}
                className="flex flex-col items-center justify-center gap-1 transition-all duration-200"
              >
                <div
                  className={`rounded-2xl p-2 transition-all duration-200 ${
                    moreOpen || active
                      ? "bg-[var(--primary)]/15 text-[var(--primary)]"
                      : "text-[var(--muted)]"
                  }`}
                >
                  <Icon size={22} />
                </div>

                <span
                  className={`text-[11px] font-medium ${textClass}`}
                >
                  {item.name}
                </span>
              </button>
            );
          }

          return (


            <Link
              key={item.key}
              href={item.href}
              className="
                flex
                flex-col
                items-center
                justify-center
                gap-1
                transition-all
                duration-200
              "
            >




              <div
                className={`
                  rounded-2xl
                  p-2
                  transition-all
                  duration-200
                  ${iconClass}
                `}
              >

                <Icon size={22}/>

              </div>







              <span
                className={`
                  text-[11px]
                  font-medium
                  ${textClass}
                `}
              >

                {item.name}

              </span>




            </Link>


          );


        })}



      </div>



    
      {moreOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[1000] lg:hidden">
            <button
              type="button"
              aria-label="close"
              onClick={() => setMoreOpen(false)}
              className="absolute inset-0 bg-black/40"
            />

            <div
              className="absolute bottom-0 left-0 right-0 max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-[32px] bg-[var(--card)] p-5 pb-8 shadow-2xl"
              style={{
                paddingBottom:
                  "calc(env(safe-area-inset-bottom) + 1.5rem)",
              }}
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-lg font-bold text-[var(--foreground)]">
                  {t("more")}
                </p>

                <button
                  type="button"
                  aria-label="close"
                  onClick={() => setMoreOpen(false)}
                  className="rounded-full p-2 text-[var(--muted)]"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-x-1 gap-y-4">
                {[...mainTiles, ...(showAll ? moreTiles : [])].map((entry) => {
                  const EntryIcon = entry.icon;

                  return (
                    <Link
                      key={entry.href}
                      href={entry.href}
                      onClick={() => {
                        setMoreOpen(false);
                        setShowAll(false);
                      }}
                      className="flex min-w-0 flex-col items-center gap-1.5 text-center"
                    >
                      <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full border border-[var(--border)] bg-[var(--primary)]/10 text-[var(--primary)]">
                        <EntryIcon size={24} />
                      </span>

                      <span className="max-w-full break-words text-[11.5px] font-medium leading-tight text-[var(--foreground)]">
                        {entry.name}
                      </span>
                    </Link>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  aria-expanded={showAll}
                  className="flex min-w-0 flex-col items-center gap-1.5 text-center"
                >
                  <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full border border-[var(--border)] bg-[var(--primary)]/10 text-[var(--primary)]">
                    <LayoutGrid size={24} />
                  </span>

                  <span className="text-[11.5px] font-medium leading-tight text-[var(--foreground)]">
                    {bn ? (showAll ? "কম" : "সব") : showAll ? "Less" : "All"}
                  </span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

    </nav>


  );


}