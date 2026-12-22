import { deployScript, artifacts } from "../rocketh/deploy.js";

const titles = [
  "Проверка подлинности электронных дипломов",
  "Учёт выдачи книг в университетской библиотеке",
  "Бронирование лабораторного оборудования",
  "Голосование за проекты студенческого совета",
  "Отслеживание поставок лекарственных препаратов",
  "Прозрачный сбор средств на благотворительные проекты",
];

export default deployScript(
  async env => {
    const contract = await env.deploy("CourseworkTopics", {
      account: env.namedAccounts.deployer,
      artifact: artifacts.CourseworkTopics,
      args: [titles],
    });

    const topics = await env.read(contract, { functionName: "getTopics" });
    console.log("Available topics in the catalog:", topics.length);
  },
  { tags: ["CourseworkTopics"] },
);
