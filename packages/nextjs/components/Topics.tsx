"use client";
import { hardhat } from "viem/chains";
import { useReadContract } from "wagmi";
import deployed from "~~/contracts/deployedContracts";

export const contract = { ...deployed[31337].CourseworkTopics, chainId: hardhat.id };
export function useTopics() {
  return useReadContract({ ...contract, functionName: "getTopics", query: { refetchInterval: 4000, retry: 1 } });
}
export function LoadNotice({ failed, retry }: { failed: boolean; retry: () => void }) {
  return (
    <div className="panel" role="status">
      {failed ? (
        <>
          Не удалось прочитать контракт. Проверьте локальную сеть и развёртывание.{" "}
          <button className="textlink" onClick={() => retry()}>
            Повторить
          </button>
        </>
      ) : (
        "Загружаем темы…"
      )}
    </div>
  );
}
