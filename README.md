# Выбор тем курсовых работ

Студент выбирает одну свободную тему или освобождает свою. Контракт проверяет ограничения по адресу кошелька. Один человек может использовать несколько адресов.

## Локальный запуск

Нужны Git, Node.js от 22.13 и Yarn. В репозитории закреплён Yarn 4.18.1.

```powershell
git clone --branch main https://github.com/dmeteo/coursework-topics-dapp.git
Set-Location coursework-topics-dapp
yarn install --immutable
```

Запускайте команды по порядку из корня проекта в отдельных терминалах.

1. `yarn chain` запускает локальную сеть. Оставьте процесс работающим.
2. `yarn deploy` разворачивает CourseworkTopics и обновляет адрес и ABI в packages/nextjs/contracts/deployedContracts.ts. Повторяйте после перезапуска сети.
3. `yarn start` запускает [каталог](http://localhost:3000). Оставьте процесс работающим.

У каждого тестировщика своя локальная сеть. Для проверки двух пользователей переключайте адреса в одной сети. При перезапуске узла состояние сбрасывается.

## Проверка

- [Темы](http://localhost:3000/) доступны без кошелька. Проверьте поиск и фильтры.
- Для [Моей темы](http://localhost:3000/my-topic) используйте отдельный тестовый профиль MetaMask. Параметры Hardhat — RPC `http://127.0.0.1:8545`, ID `31337`, валюта ETH. Используйте только тестовые аккаунты локального узла с тестовыми ETH. Никогда не используйте их для настоящих средств и не публикуйте ключи.
- Выберите тему, отмените подпись и проверьте, что тема свободна. Подтвердите повторную попытку. Переключитесь на второй адрес и проверьте, что тема занята. Вернитесь к первому адресу, освободите тему и выберите её со второго адреса.
- [Debug Contracts](http://localhost:3000/debug) позволяет вызывать методы напрямую. ID начинаются с 1. Метод getMyTopic возвращает 0 при отсутствии выбора.
- `yarn hardhat:test` запускает автотесты в отдельной сети. Базовый тест проверяет начальное состояние каталога. Ещё шесть тестов проверяют следующие сценарии — выбор, событие TopicSelected, занятая тема, повторный выбор, освобождение с TopicReleased и повторным занятием, неверный ID.
- `yarn hardhat:check-types` и `yarn next:check-types` проверяют типы.

## Основные файлы

- [Смарт-контракт](packages/hardhat/contracts/CourseworkTopics.sol)
- [Развёртывание и начальный список тем](packages/hardhat/deploy/00_deploy_coursework_topics.ts)
- [Семь автотестов](packages/hardhat/test/CourseworkTopics.ts)
- [Каталог тем](packages/nextjs/app/page.tsx)
- [Выбор и освобождение темы](packages/nextjs/app/my-topic/page.tsx)
- [Чтение каталога](packages/nextjs/components/Topics.tsx)
- [Адрес и ABI контракта](packages/nextjs/contracts/deployedContracts.ts)
- [Подключение кошельков](packages/nextjs/services/web3/wagmiConnectors.tsx)

Проект создан на основе [Scaffold-ETH 2](https://scaffoldeth.io/).
