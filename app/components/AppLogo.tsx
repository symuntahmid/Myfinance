import Image from "next/image";

/* The ShohozMoney logo (the green "m" with a gold coin). One place, used everywhere. */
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
