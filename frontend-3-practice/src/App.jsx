// App — корневой компонент приложения.
//
// ЗАДАНИЕ
// --------
// Перенесите свою страницу выбора даты и времени из нативного JS
// на React. У вас уже есть:
//   - готовая вёрстка (HTML);
//   - готовые стили (CSS);
//   - рабочий код на нативном JS (валидация дат, рендер календаря,
//     обработчики кликов, выбор слота).
//
// Теперь нужно то же самое сделать в React.
//
// ЧТО НУЖНО СДЕЛАТЬ
// ------------------
// 1. Разбить страницу на компоненты. Как именно — решайте сами.
//    Обычно выделяют: шапку, подвал, календарь, сетку слотов,
//    нижнюю панель.
//
// 2. Перенести вёрстку из HTML в JSX. Стили оставить как есть,
//    просто положить их в тот же проект (например, в src/styles/
//    или рядом с компонентами).
//
// 3. Заменить нативное состояние (переменные + прямые манипуляции
//    с DOM) на useState. Какие именно данные должны жить в состоянии —
//    подумайте сами. Скорее всего: текущий месяц, выбранный день,
//    выбранное время, массив слотов.
//
// 4. Рендер календаря и слотов делать через JSX и .map(),
//    без innerHTML и querySelector.
//
// 5. Обработчики кликов — через onClick прямо в JSX,
//    без addEventListener.
//
// 6. Функции для работы с датами, которые вы уже написали
//    на нативном JS (построение сетки календаря, сравнение дат,
//    проверка «не раньше сегодня»), можно переиспользовать.
//    Они чистые — не зависят от React. Создайте файл
//    src/utils/date.js и перенесите их туда.
//
//
// ПОДСКАЗКА
// ---------
// Если что-то не работает или непонятно, как перевести нативный
// код на React — вернитесь к лекции. Там разбирались все
// основные приёмы: состояние, пропсы, рендер списков, колбэки.
//
// Ниже — пустой каркас. Здесь можно начать писать.

// App — корневой компонент приложения.

// App — корневой компонент приложения.
// Весь проект находится в этом файле.
// Дополнительные компоненты и файлы создавать не нужно.

// ==========================================
// APP — КОРНЕВОЙ КОМПОНЕНТ ПРИЛОЖЕНИЯ
// ==========================================

import { useState } from "react";

const MONTHS = [
  "Январь", "Февраль", "Март", "Апрель",
  "Май", "Июнь", "Июль", "Август",
  "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

const TIMES = [
  "10:00", "11:00", "12:00", "13:00",
  "14:00", "15:00", "16:00", "17:00",
];

function getToday() {
  const date = new Date();
  return {
    day: date.getDate(),
    month: date.getMonth(),
    year: date.getFullYear(),
  };
}

function compareDates(a, b) {
  return new Date(a.year, a.month, a.day) -
    new Date(b.year, b.month, b.day);
}

function isSameDate(a, b) {
  return a.day === b.day &&
    a.month === b.month &&
    a.year === b.year;
}

function buildCalendarGrid(month, year) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(year, month, 0).getDate();
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  const cells = [];

  for (let i = offset - 1; i >= 0; i--) {
    const date = new Date(year, month - 1, daysInPreviousMonth - i);
    cells.push({
      day: date.getDate(),
      month: date.getMonth(),
      year: date.getFullYear(),
      outside: true,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ day, month, year, outside: false });
  }

  let nextDay = 1;
  while (cells.length < 42) {
    const date = new Date(year, month + 1, nextDay++);
    cells.push({
      day: date.getDate(),
      month: date.getMonth(),
      year: date.getFullYear(),
      outside: true,
    });
  }

  return cells;
}

function getSlotsForDate(date) {
  return TIMES.map((time, index) => ({
    time,
    available: (date.day + index) % 3 !== 0,
  }));
}

function formatDate(date) {
  return `${date.day} ${MONTHS[date.month].toLowerCase()} ${date.year}`;
}

function Header() {
  return (
    <header className="header">
      <a className="header__logo" href="#">Острые бритвы</a>
      <nav className="nav" aria-label="Основная навигация">
        <a className="nav__link" href="#">Услуги</a>
        <a className="nav__link" href="#">мастера</a>
        <a className="nav__link" href="#">Отзывы</a>
        <a className="nav__link" href="#contacts">контакты</a>
        <a className="nav__link" href="#">Записаться</a>
      </nav>
    </header>
  );
}

function Steps() {
  return (
    <section className="steps-section" aria-label="Шаги записи">
      <ol className="steps">
        {[1, 2, 3, 4, 5].map((number) => (
          <li
            className={[
              "step",
              number < 3 ? "step--done" : "",
              number === 3 ? "step--current" : "",
              number === 5 ? "step--last" : "",
            ].filter(Boolean).join(" ")}
            key={number}
            aria-current={number === 3 ? "step" : undefined}
          >
            <span className="step__num">{number}</span>
            <span className="step__bar" />
            {number !== 5 && <span className="step__line" />}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Calendar({
  currentMonth,
  currentYear,
  today,
  selectedDay,
  onSelectDay,
  onChangeMonth,
}) {
  const cells = buildCalendarGrid(currentMonth, currentYear);

  const previousDisabled =
    currentYear < today.year ||
    (currentYear === today.year && currentMonth <= today.month);

  return (
    <section className="calendar" aria-labelledby="calendar-title">
      <div className="calendar__head">
        <h2 className="calendar__title" id="calendar-title">
          {MONTHS[currentMonth]} {currentYear}
        </h2>

        <div className="calendar__arrows">
          <button
            className="arrow"
            type="button"
            aria-label="Предыдущий месяц"
            disabled={previousDisabled}
            onClick={() => onChangeMonth(-1)}
          >
            <svg className="arrow__icon" viewBox="0 0 14 14" width="14" height="14">
              <path className="arrow__path" d="M9 3.5 5 7l4 3.5" />
            </svg>
          </button>

          <button
            className="arrow"
            type="button"
            aria-label="Следующий месяц"
            onClick={() => onChangeMonth(1)}
          >
            <svg className="arrow__icon" viewBox="0 0 14 14" width="14" height="14">
              <path className="arrow__path" d="M5 3.5 9 7l-4 3.5" />
            </svg>
          </button>
        </div>
      </div>

      <ul className="weekdays">
        {WEEKDAYS.map((day) => (
          <li className="weekdays__item" key={day}>{day}</li>
        ))}
      </ul>

      <div className="days">
        {cells.map((date, index) => {
          const disabled =
            date.outside || compareDates(date, today) < 0;
          const selected = isSameDate(date, selectedDay);

          return (
            <button
              className={[
                "day",
                !disabled ? "day--available" : "",
                selected ? "day--selected" : "",
              ].filter(Boolean).join(" ")}
              key={index}
              type="button"
              disabled={disabled}
              onClick={() => onSelectDay(date)}
            >
              {date.day}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function TimeSlots({ slots, selectedTime, onSelectTime }) {
  return (
    <section className="slots" aria-labelledby="slots-title">
      <h2 className="slots__title" id="slots-title">Доступное время</h2>

      <div className="slots__grid">
        {slots.map((slot) => (
          <button
            className={[
              "slot",
              !slot.available ? "slot--busy" : "",
              selectedTime === slot.time ? "slot--selected" : "",
            ].filter(Boolean).join(" ")}
            key={slot.time}
            type="button"
            disabled={!slot.available}
            onClick={() => onSelectTime(slot.time)}
          >
            <span className="slot__time">{slot.time}</span>
            <span className="slot__note">
              {slot.available ? "Свободно" : "Занято"}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Summary({ selectedDay, selectedTime }) {
  return (
    <section className="summary" aria-label="Выбранные дата и время">
      <p className="summary__text">
        <span className="summary__label">Выбранное время</span>
        <span className="summary__value">
          {selectedTime
            ? `${formatDate(selectedDay)}, ${selectedTime}`
            : ""}
        </span>
      </p>

      <button className="next-button" type="button" disabled={!selectedTime}>
        Продолжить
      </button>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__cols">
        <section className="footer__col">
          <p className="footer__logo">Острые бритвы</p>
          <p className="footer__desc">Дружелюбное описание услуг</p>
        </section>

        <section className="footer__col" id="contacts">
          <h2 className="footer__heading">КОНТАКТЫ</h2>
          <address className="contacts">
            <p className="contacts__item">
              <svg className="contacts__icon" viewBox="0 0 24 24" width="16" height="16">
                <path className="contacts__path" d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle className="contacts__path" cx="12" cy="10" r="3" />
              </svg>
              <span className="contacts__text">ул. Садовая, 15, Москва</span>
            </p>

            <p className="contacts__item">
              <svg className="contacts__icon" viewBox="0 0 24 24" width="16" height="16">
                <path className="contacts__path" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <a className="contacts__phone" href="tel:+74951234567">
                +7 (495) 123-45-67
              </a>
            </p>
          </address>
        </section>

        <section className="footer__col">
          <h2 className="footer__heading">РЕЖИМ РАБОТЫ</h2>
          <div className="hours">
            <p className="hours__line">Пн–Пт: 9:00 – 21:00</p>
            <p className="hours__line">Сб–Вс: 10:00 – 19:00</p>
          </div>
        </section>
      </div>

      <div className="footer__bottom">
        <p className="footer__copy">© 2026. Все права защищены.</p>
        <a className="footer__policy" href="#">Политика конфиденциальности</a>
      </div>
    </footer>
  );
}

export default function App() {
  const [today] = useState(getToday);
  const [currentMonth, setCurrentMonth] = useState(today.month);
  const [currentYear, setCurrentYear] = useState(today.year);
  const [selectedDay, setSelectedDay] = useState(today);
  const [selectedTime, setSelectedTime] = useState(null);
  const [slots, setSlots] = useState(() => getSlotsForDate(today));

  function handleSelectDay(date) {
    setSelectedDay(date);
    setSelectedTime(null);
    setSlots(getSlotsForDate(date));
  }

  function handleChangeMonth(direction) {
    const newDate = new Date(currentYear, currentMonth + direction, 1);
    const earliestMonth = new Date(today.year, today.month, 1);

    if (newDate < earliestMonth) return;

    setCurrentMonth(newDate.getMonth());
    setCurrentYear(newDate.getFullYear());
  }

  return (
    <div className="page">
      <Header />
      <Steps />

      <main className="main">
        <div className="title-row">
          <span className="title-row__bar" aria-hidden="true" />
          <h1 className="title-row__title">выбор даты и времени</h1>
        </div>

        <p className="subtitle">
          Выберите удобную дату и время для посещения барбершопа
        </p>

        <div className="booking">
          <Calendar
            currentMonth={currentMonth}
            currentYear={currentYear}
            today={today}
            selectedDay={selectedDay}
            onSelectDay={handleSelectDay}
            onChangeMonth={handleChangeMonth}
          />

          <TimeSlots
            slots={slots}
            selectedTime={selectedTime}
            onSelectTime={setSelectedTime}
          />
        </div>

        <Summary selectedDay={selectedDay} selectedTime={selectedTime} />
      </main>

      <Footer />
    </div>
  );
}