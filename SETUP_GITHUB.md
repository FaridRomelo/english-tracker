# Как выложить English Трекер на iPhone и подключить GitHub (3 минуты)

## Шаг 1. Выложить сам трекер (публичный GitHub Pages)
1. Зайди на GitHub под аккаунтом **FaridRomelo** и создай новый **Public** репозиторий с именем `english-tracker` (галочку *Add a README file* **не ставь**).
2. Открой терминал в этой папке (`projects/english-tracker`) и выполни 2 команды:
   ```powershell
   git remote add origin https://github.com/FaridRomelo/english-tracker.git
   git push -u origin main
   ```
3. В репозитории на GitHub открой **Settings → Pages**:
   - Source: **Deploy from a branch**
   - Branch: **`main`**, папка **`/(root)`** → нажми **Save**.
4. Через 1–2 минуты трекер откроется по адресу:  
   `https://faridromelo.github.io/english-tracker/`

---

## Шаг 2. Добавить иконку на экран iPhone
1. Открой `https://faridromelo.github.io/english-tracker/` в **Safari** на iPhone.
2. Нажми кнопку **«Поделиться»** (квадрат со стрелкой вверх) → **«На экран „Домой“»** → **«Добавить»**.
3. Теперь трекер открывается как отдельное приложение и работает даже без интернета.

*(По желанию, эту же ссылку можно вставить в `@BotFather` → Mini App, если захочется открывать его из Telegram.)*

---

## Шаг 3. Подключить личную синхронизацию (`data.json`)
Чтобы уроки, слова, заметки и «Парковка» сохранялись автоматически и не зависели от памяти iPhone:

1. Создай на GitHub ещё один репозиторий — **Private** (приватный), с именем `english-tracker-data` (можно с галочкой *Add a README file*).
2. Создай отдельный безопасный токен:
   - Открой GitHub → **Settings** (иконка профиля) → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
   - Token name: `english-tracker-iphone`
   - Expiration: например, `1 year`
   - Repository access: **Only select repositories** → выбери **`english-tracker-data`**.
   - Permissions → Repository permissions → **Contents**: выбери **Read and write**.
   - Нажми **Generate token** и скопируй его.
3. Открой трекер на iPhone → вкладка **Ещё** → **Синхронизация с GitHub** → вставь токен и нажми **«Сохранить и синхронизировать»**.

---

## Шаг 4. Обновление слов и пачек через Antigravity (по желанию)
Чтобы Antigravity на ноутбуке мог видеть твой прогресс с iPhone и закидывать распознанные с фото слова прямо к тебе в трекер:
- Просто скинь фото страницы в чат или попроси подгрузить новую пачку предложений.
- При желании можешь склонировать приватный `english-tracker-data` в соседнюю папку `projects/english-tracker-data/`:
  ```powershell
  git clone https://github.com/FaridRomelo/english-tracker-data.git ../english-tracker-data
  ```
