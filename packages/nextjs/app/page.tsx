"use client";
import { useState } from "react";
import Link from "next/link";
import { zeroAddress } from "viem";
import { useAccount } from "wagmi";
import { LoadNotice, useTopics } from "~~/components/Topics";

export default function Catalog() {
  const { address } = useAccount();
  const catalog = useTopics();
  const topics = catalog.data ?? [];
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const free = topics.filter(t => t.owner === zeroAddress);
  const mine = topics.find(t => t.owner.toLowerCase() === address?.toLowerCase());
  const query = search.trim().toLowerCase();
  const shown = topics.filter(t => {
    const available = t.owner === zeroAddress;
    if (status === "free" && !available) return false;
    if (status === "taken" && available) return false;
    return t.title.toLowerCase().includes(query);
  });
  return (
    <div className="wrap content">
      <h1>Темы курсовых работ</h1>
      <div className="toolbar">
        <input
          type="search"
          aria-label="Поиск по названию"
          placeholder="Поиск по названию"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
        <select aria-label="Статус темы" value={status} onChange={event => setStatus(event.target.value)}>
          <option value="all">Все темы</option>
          <option value="free">Свободные</option>
          <option value="taken">Занятые</option>
        </select>
        {catalog.data && (
          <span>
            Свободно {free.length} из {topics.length}
          </span>
        )}
      </div>
      {mine && (
        <p>
          Вы выбрали тему № {String(mine.id)}. Изменить выбор можно на странице{" "}
          <Link className="textlink" href="/my-topic">
            «Моя тема»
          </Link>
          .
        </p>
      )}
      {catalog.isError || !catalog.data ? (
        <LoadNotice failed={catalog.isError} retry={catalog.refetch} />
      ) : shown.length === 0 ? (
        <p role="status">
          Тем не найдено.{" "}
          <button
            className="textlink"
            onClick={() => {
              setStatus("all");
              setSearch("");
            }}
          >
            Сбросить фильтры
          </button>
        </p>
      ) : (
        <table className="topics" aria-label="Темы курсовых работ">
          <thead>
            <tr>
              <th scope="col">№</th>
              <th scope="col">Название темы</th>
              <th scope="col">Статус</th>
              <th scope="col">
                <span className="sr-only">Действие или адрес</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map(t => {
              const id = String(t.id);
              const available = t.owner === zeroAddress;
              const own = t.id === mine?.id;
              return (
                <tr key={id}>
                  <td>{id}</td>
                  <th scope="row">{t.title}</th>
                  <td className={available ? "free" : ""}>{available ? "Свободна" : "Занята"}</td>
                  <td>
                    {own ? (
                      <Link href="/my-topic">Моя тема</Link>
                    ) : !available ? (
                      <span title={t.owner}>
                        {t.owner.slice(0, 6)}…{t.owner.slice(-4)}
                      </span>
                    ) : !mine ? (
                      <Link aria-label={"Выбрать тему № " + id} href={"/my-topic?id=" + id}>
                        Выбрать
                      </Link>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
