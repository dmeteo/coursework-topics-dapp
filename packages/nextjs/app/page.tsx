"use client";
import { useState } from "react";
import Link from "next/link";
import { zeroAddress } from "viem";
import { useAccount } from "wagmi";
import {
  AcademicCapIcon,
  ArrowRightIcon,
  BeakerIcon,
  BookOpenIcon,
  HandRaisedIcon,
  HeartIcon,
  MagnifyingGlassIcon,
  TruckIcon,
} from "@heroicons/react/24/outline";
import { LoadNotice, useTopics } from "~~/components/Topics";

const icons = [AcademicCapIcon, BookOpenIcon, BeakerIcon, HandRaisedIcon, TruckIcon, HeartIcon];
export default function Catalog() {
  const { address } = useAccount();
  const catalog = useTopics();
  const topics = catalog.data ?? [];
  const [filter, setFilter] = useState(0);
  const [search, setSearch] = useState("");
  const free = topics.filter(t => t.owner === zeroAddress);
  const mine = topics.find(t => t.owner.toLowerCase() === address?.toLowerCase());
  const shown = topics.filter(
    t =>
      (!filter || (filter === 1) === (t.owner === zeroAddress)) &&
      t.title.toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <div className="wrap content">
      <section className="banner">
        <h1>Темы курсовых работ</h1>
        <p>Выберите одну тему и закрепите её за своим кошельком.</p>
        <strong>{catalog.data ? "Свободно " + free.length + " из " + topics.length : "Каталог тем"}</strong>
      </section>
      <div className="toolbar">
        <div className="filters">
          {["Все", "Свободные", "Занятые"].map((item, i) => (
            <button key={item} aria-pressed={i === filter} onClick={() => setFilter(i)}>
              {item}
            </button>
          ))}
        </div>
        <label className="search">
          <MagnifyingGlassIcon />
          <input
            type="search"
            aria-label="Поиск по названию"
            placeholder="Поиск по названию"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </label>
      </div>
      {catalog.isError || !catalog.data ? (
        <LoadNotice failed={catalog.isError} retry={catalog.refetch} />
      ) : shown.length === 0 ? (
        <div className="panel">
          Тем по этим условиям нет.{" "}
          <button
            className="textlink"
            onClick={() => {
              setFilter(0);
              setSearch("");
            }}
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className="cards">
          {shown.map(t => {
            const id = Number(t.id),
              available = t.owner === zeroAddress,
              own = t.id === mine?.id;
            const Icon = icons[(id - 1) % icons.length];
            return (
              <article className="tile" key={id}>
                <div className="row">
                  <span className={"symbol s" + (id % 6)}>
                    <Icon />
                  </span>
                  <span className={"badgeTopic " + (available ? "free" : "")}>
                    {own ? "Моя тема" : available ? "Свободна" : "Занята"}
                  </span>
                </div>
                <small>ТЕМА № {String(id).padStart(2, "0")}</small>
                <h2>{t.title}</h2>
                <div className="bottom">
                  {own || (available && !mine) ? (
                    <Link className="row textlink" href={own ? "/my-topic" : "/my-topic?id=" + id}>
                      {own ? "Открыть мою тему" : "Выбрать тему"}
                      <ArrowRightIcon />
                    </Link>
                  ) : available ? (
                    <Link href="/my-topic">Сначала освободите свою тему</Link>
                  ) : (
                    <span title={t.owner}>
                      Кошелёк {t.owner.slice(0, 6)}…{t.owner.slice(-4)}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
