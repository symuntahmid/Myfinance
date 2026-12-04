import Image from "next/image";

/* The MyFinance logo (the gold M). One place, used everywhere. */
export default function AppLogo({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <Image
      src="/icon-192.png"
      alt=""
      width={size}
      height={size}
      priority
      className={`shrink-0 rounded-[22%] ${className}`}
    />
  );
}
