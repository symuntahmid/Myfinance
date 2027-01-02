"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { createPortal } from "react-dom";

import {
  Bell,
  CheckCheck,
  Sparkles,
} from "lucide-react";


import {
  getReminderNotifications,
  ReminderNotification,
} from "@/app/services/transactionScheduler";


import {
  markAllNotificationsRead,
} from "@/app/services/browserNotification";

import { useLanguage } from "@/app/context/LanguageContext";
import { sayNothingSpent } from "@/app/data/checkIn";

const WORDS = {
  en: {
    title: "Notifications",
    sub: "Your reminders",
    clear: "Clear",
    done: "You're all caught up",
    nothing: "Nothing spent",
    none: "No reminders today.",
  },
  bn: {
    title: "নোটিফিকেশন",
    sub: "আপনার রিমাইন্ডার",
    clear: "মুছুন",
    done: "সব দেখা হয়েছে",
    nothing: "কিছু খরচ হয়নি",
    none: "আজ কোনো রিমাইন্ডার নেই।",
  },
} as const;



export default function NotificationBell({ onDark = false }: { onDark?: boolean } = {}) {


  const { language } = useLanguage();
  const w = WORDS[language === "bn" ? "bn" : "en"];

  const [
    notifications,
    setNotifications
  ] =
  useState<ReminderNotification[]>([]);



  const [
    open,
    setOpen
  ] =
  useState(false);



  const containerRef =
    useRef<HTMLDivElement>(null);

  const panelRef =
    useRef<HTMLDivElement>(null);





  function refreshNotifications(){

    setNotifications(
      getReminderNotifications()
    );

  }





  useEffect(()=>{


    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: sync state on mount/prop change
    refreshNotifications();



    window.addEventListener(
      "transactionsUpdated",
      refreshNotifications
    );

    window.addEventListener(
      "remindersUpdated",
      refreshNotifications
    );

    window.addEventListener(
      "dailyJourneyUpdated",
      refreshNotifications
    );

    // The evening check-in appears by itself when its time comes.
    const timer = setInterval(refreshNotifications, 60000);

    return()=>{
      clearInterval(timer);

      window.removeEventListener(
        "dailyJourneyUpdated",
        refreshNotifications
      );

      window.removeEventListener(
        "transactionsUpdated",
        refreshNotifications
      );

      window.removeEventListener(
        "remindersUpdated",
        refreshNotifications
      );

    };


  },[]);








  useEffect(()=>{


    function handleClickOutside(
      e:MouseEvent
    ){

      if(
        containerRef.current &&
        !containerRef.current.contains(
          e.target as Node
        ) &&
        !panelRef.current?.contains(
          e.target as Node
        )
      ){

        setOpen(false);

      }

    }



    document.addEventListener(
      "mousedown",
      handleClickOutside
    );



    return()=>{

      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

    };


  },[]);







  const unread =
    notifications.length;






  return (

<div
ref={containerRef}
className="
relative
"
>



<button

onClick={()=>{


const next =
!open;


setOpen(next);



if(next){

refreshNotifications();

}


}}


className={`relative flex ${onDark ? "h-9 w-9" : "h-10 w-10"} items-center justify-center rounded-full ${onDark ? "bg-white/15 text-white" : "border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]"}`}

>


<Bell
size={18}
className={onDark ? "text-white" : "text-[var(--primary)]"}
/>



{unread > 0 && (

<span
className="
absolute
-right-1
-top-1
flex
h-5
w-5
items-center
justify-center
rounded-full
bg-red-500
text-[10px]
font-black
text-white
ring-2
ring-[var(--card)]
"
>

{unread}

</span>

)}



</button>







{open && (

createPortal(
<div
ref={panelRef}

className="
fixed
right-4
top-20
z-[1000]
w-[min(24rem,calc(100vw-2rem))]
overflow-hidden
rounded-[28px]
border
border-[var(--border)]
bg-[var(--card)]
shadow-2xl
backdrop-blur-xl
"

>


{/* Header */}


<div

className="
flex
items-center
justify-between
border-b
border-[var(--border)]
px-6
py-5
"

>


<div
className="
flex
items-center
gap-3
"
>


<div

className="
flex
h-10
w-10
items-center
justify-center
rounded-2xl
bg-[var(--primary)]/10
"

>

<Sparkles
size={20}
className="
text-[var(--primary)]
"
/>

</div>



<div>

<h3
className="
font-bold
text-[var(--foreground)]
"
>
{w.title}
</h3>


<p
className="
text-xs
text-[var(--muted)]
"
>
{w.sub}
</p>


</div>


</div>





{notifications.length > 0 && (

<button

onClick={()=>{

markAllNotificationsRead(
notifications.map(
(n)=>n.id
)
);

setNotifications([]);

}}

className="
flex
items-center
gap-1
rounded-xl
px-3
py-2
text-xs
font-bold
text-[var(--primary)]
transition
hover:bg-[var(--background)]
"

>


<CheckCheck size={14}/>

{w.clear}


</button>

)}



</div>







{notifications.length === 0 ? (


<div

className="
px-6
py-12
text-center
"

>


<div

className="
mx-auto
flex
h-14
w-14
items-center
justify-center
rounded-full
bg-emerald-500/10
"

>

✓

</div>



<p

className="
mt-4
font-bold
text-[var(--foreground)]
"

>

{w.done}

</p>



<p

className="
mt-2
text-sm
text-[var(--muted)]
"

>

{w.none}

</p>


</div>



) : (



<div

className="
max-h-96
overflow-y-auto
"

>


{notifications.map(
(item)=>(


<div

key={item.id}

className="
border-b
border-[var(--border)]
px-6
py-5
transition
hover:bg-[var(--background)]
"

>


<p

className="
font-bold
text-[var(--foreground)]
"

>

{item.title}

</p>



<p

className="
mt-1
text-sm
leading-5
text-[var(--muted)]
"

>

{item.message}

</p>

{item.id.startsWith("checkin-") && (
<button
type="button"
onClick={()=>{
sayNothingSpent();
refreshNotifications();
}}
className="mt-3 rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white"
>
{w.nothing}
</button>
)}



<p

className="
mt-3
text-xs
text-[var(--muted)]
"

>

{item.date}

</p>


</div>


)

)}


</div>



)}



</div>
,document.body)

)}



</div>

  );

}