"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type Address, zeroAddress } from "viem";
import { useAccount, usePublicClient, useReadContract, useSwitchChain, useWriteContract } from "wagmi";
import { WalletButton } from "~~/components/Header";
import { LoadNotice, contract, useTopics } from "~~/components/Topics";
import { FaucetButton } from "~~/components/scaffold-eth/FaucetButton";

export default function MyTopic() {
  return (
    <Suspense>
      <TopicPage />
    </Suspense>
  );
}
function TopicPage() {
  const { address } = useAccount();
  const params = useSearchParams();
  return (
    <div className="wrap content personal">
      <Link className="textlink" href="/">
        Все темы
      </Link>
      <h1>Моя тема</h1>
      <Selection key={address + ":" + params.get("id")} address={address} initial={params.get("id") ?? ""} />
    </div>
  );
}
function Selection({ address, initial }: { address?: Address; initial: string }) {
  const { chainId, connector } = useAccount();
  const { switchChain, isPending: switching, isError: switchFailed } = useSwitchChain();
  const catalog = useTopics();
  const mine = useReadContract({
    ...contract,
    functionName: "getMyTopic",
    account: address,
    query: { enabled: !!address, refetchInterval: 4000, retry: 1 },
  });
  const client = usePublicClient({ chainId: contract.chainId });
  const { writeContractAsync } = useWriteContract();
  const [chosen, setChosen] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const own = catalog.data?.find(t => t.id === mine.data);
  const free = catalog.data?.filter(t => t.owner === zeroAddress) ?? [];
  const selected = free.find(t => String(t.id) === chosen);
  const refresh = () => Promise.all([mine.refetch(), catalog.refetch()]);
  async function submit() {
    if (!client || !address || busy || (!own && !selected)) return;
    setBusy(true);
    setFailed(false);
    setMessage("Подтвердите действие в кошельке…");
    let sent = false;
    try {
      const hash = own
        ? await writeContractAsync({ ...contract, account: address, functionName: "releaseTopic" })
        : await writeContractAsync({
            ...contract,
            account: address,
            functionName: "selectTopic",
            args: [BigInt(chosen)],
          });
      sent = true;
      setMessage("Транзакция отправлена. Ждём подтверждения…");
      const receipt = await client.waitForTransactionReceipt({ hash, timeout: 60000 });
      if (receipt.status === "reverted") {
        setFailed(true);
        setMessage("Контракт отклонил транзакцию.");
        return;
      }
      setChosen("");
      setMessage(own ? "Тема освобождена. Теперь можно выбрать другую." : "Тема закреплена за вашим кошельком.");
    } catch (error) {
      setFailed(true);
      setMessage(
        /rejected|denied|4001/i.test(String(error))
          ? "Вы отменили подпись в кошельке."
          : sent
            ? "Не удалось проверить результат. Проверьте транзакцию в кошельке."
            : "Не удалось отправить транзакцию. Проверьте доступность темы, сеть и баланс.",
      );
    } finally {
      await refresh();
      setBusy(false);
    }
  }
  if (catalog.isError || !catalog.data || (address && (mine.isError || mine.data === undefined)))
    return (
      <LoadNotice
        failed={catalog.isError || mine.isError}
        retry={() => {
          void catalog.refetch();
          if (address) void mine.refetch();
        }}
      />
    );
  return (
    <section className="panel">
      {address && chainId === contract.chainId && (
        <div>
          <p>
            {connector?.name} · {address.slice(0, 6)}…{address.slice(-4)}
            {connector?.id === "burnerWallet" && " · Тестовый кошелёк без подтверждения подписи"}
          </p>
          <FaucetButton />
        </div>
      )}
      {own ? (
        <>
          <small>Ваша тема № {String(own.id)}</small>
          <h2>{own.title}</h2>
          <p>После отказа тему сможет занять другой студент.</p>
        </>
      ) : (
        <>
          <label htmlFor="choice">Свободные темы</label>
          <select
            id="choice"
            value={selected ? chosen : ""}
            disabled={busy || !free.length}
            onChange={e => {
              setChosen(e.target.value);
              setMessage("");
            }}
          >
            <option value="">{free.length ? "Выберите тему" : "Свободных тем пока нет"}</option>
            {free.map(t => (
              <option key={String(t.id)} value={String(t.id)}>
                {String(t.id)}. {t.title}
              </option>
            ))}
          </select>
          {chosen && !selected && !busy && <p>Эта тема уже занята. Выберите другую.</p>}
          {selected && <h2>{selected.title}</h2>}
          <p>
            {address
              ? "Можно выбрать только одну тему."
              : "Выберите MetaMask для подписания транзакций или Burner Wallet для локальной проверки без пароля."}
          </p>
        </>
      )}
      {!address ? (
        <WalletButton />
      ) : chainId !== contract.chainId ? (
        <>
          <button className="action" disabled={switching} onClick={() => switchChain({ chainId: contract.chainId })}>
            Перейти в сеть Hardhat
          </button>
          {switchFailed && <p role="alert">Выберите сеть Hardhat 31337 в кошельке.</p>}
        </>
      ) : (
        <button className={own ? "action release" : "action"} disabled={busy || (!own && !selected)} onClick={submit}>
          {busy ? "Ожидание…" : own ? "Отказаться от темы" : "Закрепить тему"}
        </button>
      )}
      {message && (
        <p className={failed ? "failure" : "notice"} role="status">
          {message}
        </p>
      )}
    </section>
  );
}
