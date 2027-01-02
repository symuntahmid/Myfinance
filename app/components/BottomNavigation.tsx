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
  ArrowLeftRight,
  Ellipsis,
  MinusCircle,
  Plus,
  PlusCircle,
  User,
  Landmark,
  Bell,
  Check,
  Compass, 
  Settings,
  X,
} from "lucide-react";

import QuickAddSheet from "@/app/components/QuickAddSheet";
import VoiceButton from "@/app/components/VoiceButton";
import { nothingWrittenToday, sayNothingSpent } from "@/app/data/checkIn";
import { playSound } from "@/app/utils/sound";
import NudgeBubble from "@/app/components/NudgeBubble";
import { getSettings } from "@/app/data/settings";


import { t } from "@/app/data/i18n";




export default function BottomNavigation() {



  const pathname =
    usePathname();



  const [, refresh] =
    useState(0);

  const [moreOpen, setMoreOpen] =
    useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [quick, setQuick] = useState<"expense" | "income" | "transfer" | null>(null);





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







  // Empty lists can ask for the Add sheet.
  useEffect(() => {
    const open = () => setAddOpen(true);

    window.addEventListener("openAdd", open);

    return () => window.removeEventListener("openAdd", open);
  }, []);

  const bn = getSettings().language === "bn";

  // The More menu is only for the person: accounts, profile and settings.
  const moreTiles = [
    { href: "/accounts", name: t("accountsTitle"), icon: Landmark },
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
      key: "add",
      name: bn ? "যোগ করুন" : "Add",
      href: "/dashboard",
      icon: Plus,
    },

    {
      key: "ahead",
      name: t("aheadTitle"),
      href: "/ahead",
      icon: Compass,
      also: ["/investments", "/retire", "/goals", "/occasions", "/somiti", "/debt-plan"],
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
        left-3
        right-3
        z-40
        overflow-visible
        rounded-[28px]
        border
        border-white/60
        bg-[color-mix(in_srgb,var(--card)_82%,transparent)]
        backdrop-blur-xl
        shadow-[0_10px_34px_rgba(10,90,80,.18)]
        lg:hidden
      "
      style={{
        bottom: "calc(0.5rem + env(safe-area-inset-bottom))",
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






          if (item.key === "add") {
            return (
              <button
                key={item.key}
                type="button"
                aria-label={item.name}
                onClick={() => setAddOpen(true)}
                className="relative flex flex-col items-center justify-end pb-2"
              >
                <span className="absolute -top-6 flex h-14 w-14 items-center justify-center rounded-full border-4 border-[var(--card)] bg-[var(--primary)] text-white shadow-[0_6px_16px_rgba(0,0,0,.25)] transition-transform active:scale-95">
                  <Plus size={28} strokeWidth={2.4} />
                </span>

                <span className="text-[11px] font-medium text-[var(--muted)]">{item.name}</span>
              </button>
            );
          }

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



      <NudgeBubble enabled={pathname === "/dashboard" && !moreOpen && !addOpen && !quick} onOpen={() => setAddOpen(true)} />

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

              <div className="grid grid-cols-3 gap-x-1 gap-y-4">
                {moreTiles.map((entry) => {
                  const EntryIcon = entry.icon;

                  return (
                    <Link
                      key={entry.href}
                      href={entry.href}
                      onClick={() => {
                        setMoreOpen(false);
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

              </div>
            </div>
          </div>,
          document.body
        )}

      {addOpen &&
        createPortal(
          <div className="fixed inset-0 z-[1000]">
            <button type="button" aria-label="close" onClick={() => setAddOpen(false)} className="absolute inset-0 bg-black/40" />

            <div
              className="absolute bottom-0 left-0 right-0 rounded-t-[32px] bg-[var(--card)] p-5"
              style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 1.5rem)" }}
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-lg font-bold">{bn ? "যোগ করুন" : "Add"}</p>

                <button type="button" aria-label="close" onClick={() => setAddOpen(false)} className="rounded-full p-2 text-[var(--muted)]">
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {(
                  [
                    ["expense", bn ? "খরচ" : "Expense", MinusCircle],
                    ["income", bn ? "আয়" : "Income", PlusCircle],
                    ["transfer", bn ? "ট্রান্সফার" : "Transfer", ArrowLeftRight],
                  ] as const
                ).map(([kind, label, KindIcon]) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => {
                      setAddOpen(false);
                      setQuick(kind);
                    }}
                    className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--background)] py-4 text-sm font-semibold active:scale-95"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--primary)]/12 text-[var(--primary)]">
                      <KindIcon size={26} strokeWidth={1.9} />
                    </span>
                    {label}
                  </button>
                ))}
              </div>

              {nothingWrittenToday() && (
                <button
                  type="button"
                  onClick={() => {
                    playSound("tick");
                    sayNothingSpent();
                    setAddOpen(false);
                  }}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border)] py-3 text-sm font-semibold text-[var(--primary)] active:scale-[.99]"
                >
                  <Check size={18} aria-hidden="true" />
                  {bn ? "আজ কিছু খরচ হয়নি" : "Nothing spent today"}
                </button>
              )}

              <div className="mt-3">
                <VoiceButton variant="header" />
              </div>
            </div>
          </div>,
          document.body
        )}

      {quick !== null &&
        createPortal(<QuickAddSheet open initialKind={quick} onClose={() => setQuick(null)} />, document.body)}

    </nav>


  );


}