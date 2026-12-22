import Link from "next/link";

export function Footer() {
  return (
    <footer className="wrap foot">
      <span>Локальная сеть · Hardhat 31337</span>
      <Link href="/debug">Контракт ↗</Link>
    </footer>
  );
}
