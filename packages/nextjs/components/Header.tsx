"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { AcademicCapIcon, WalletIcon } from "@heroicons/react/24/solid";

export function WalletButton() {
  return (
    <ConnectButton.Custom>
      {({ account, mounted, openConnectModal, openAccountModal }) => (
        <button className="action" onClick={mounted && account ? openAccountModal : openConnectModal}>
          <WalletIcon />
          {mounted && account ? account.displayName : "Подключить кошелёк"}
        </button>
      )}
    </ConnectButton.Custom>
  );
}
export function Header() {
  const path = usePathname();
  return (
    <header className="top">
      <div className="wrap">
        <Link href="/" className="brand">
          <AcademicCapIcon />
          Курсовая
        </Link>
        <nav>
          {[
            ["/", "Темы"],
            ["/my-topic", "Моя тема"],
          ].map(([href, name]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
              {name}
            </Link>
          ))}
        </nav>
        <WalletButton />
      </div>
    </header>
  );
}
