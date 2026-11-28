// JavaScript для страницы выбора даты и времени.
//
// ЗАДАНИЕ
// ========
// Оживить свою свёрстанную страницу. Скорее всего на ней будет работать:
//   1. При открытии страницы выбрать день по умолчанию.
//   2. По клику на день — день становится выбранным,
//      слоты обновляются.
//   3. По клику на слот — время становится выбранным,
//      попадает в нижнюю панель.
//   4. Стрелки «‹» и «›» листают месяцы.
//   5. Дни раньше «сегодня» нельзя выбрать.
//   6. Нижняя панель обновляется при выборе дня и времени.
//
// ГДЕ ЖИВУТ ДАННЫЕ
// ----------------
// Слотов пока нет с сервера. Захардкодьте массив в этом файле.
// Формат слота: { time: "10:00", available: true }.
// «Сегодня» можно взять из new Date() или захардкодить —
// как удобнее для проверки.
//
// СТРУКТУРА КОДА
// --------------
// Разделите код на смысловые части комментариями:
//   1. Данные (слоты, «сегодня»).
//   2. Состояние (месяц, день, время, слоты).
//   3. Чистые функции (для работы с датами).
//   4. Отрисовка и обработчики.
//   5. Инициализация.
//
// ЧИСТЫЕ ФУНКЦИИ
// --------------
// Если понадобится строить сетку календаря — вот функция,
// которую можно использовать. Она не зависит от DOM,
// просто принимает год и месяц и возвращает массив недель.
//
// function buildCalendarGrid(year, month) {
//   const firstDay = new Date(year, month, 1);
//   const lastDay = new Date(year, month + 1, 0);
//   const daysInMonth = lastDay.getDate();
//   const startDayOfWeek = firstDay.getDay();
//   const offset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
//   const prevMonthLastDay = new Date(year, month, 0).getDate();
//
//   const cells = [];
//
//   for (let i = offset - 1; i >= 0; i--) {
//     cells.push({ day: prevMonthLastDay - i, otherMonth: true });
//   }
//   for (let d = 1; d <= daysInMonth; d++) {
//     cells.push({ day: d, otherMonth: false });
//   }
//   const totalCells = Math.ceil(cells.length / 7) * 7;
//   let nextDay = 1;
//   while (cells.length < totalCells) {
//     cells.push({ day: nextDay, otherMonth: true });
//     nextDay++;
//   }
//
//   const weeks = [];
//   for (let i = 0; i < cells.length; i += 7) {
//     weeks.push(cells.slice(i, i + 7));
//   }
//   return weeks;
// }

// Начните писать код здесь.

// Страница выбора даты и времени — «Острые бритвы».
// Нативный JavaScript, без зависимостей.


// Данные


const MONTH_NAMES = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];

const MONTH_NAMES_GENITIVE = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];

const WEEKDAY_NAMES = [
  "Воскресенье", "Понедельник", "Вторник", "Среда",
  "Четверг", "Пятница", "Суббота",
];

// Слоты на день

const SLOTS = [
  { time: "10:00", available: true },
  { time: "11:00", available: true },
  { time: "12:00", available: true },
  { time: "13:00", available: true },
  { time: "14:00", available: true },
  { time: "15:00", available: true },
  { time: "16:00", available: true },
  { time: "17:00", available: true },
];

// Сегодня берём из системной даты
const now = new Date();
const today = {
  year: now.getFullYear(),
  month: now.getMonth(),
  day: now.getDate(),
};


// Состояние


const state = {
  viewYear: today.year, // какой месяц показан в календаре
  viewMonth: today.month,
  selectedDate: { ...today }, // выбранный день: { year, month, day }
  selectedTime: null, // выбранное время: "12:00" или null
  slots: [], // слоты выбранного дня
};


// Чистые функции


// Сетка календаря: массив недель по 7 ячеек { day, otherMonth }
function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay();
  const offset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
  const prevMonthLastDay = new Date(year, month, 0).getDate();

  const cells = [];

  for (let i = offset - 1; i >= 0; i--) {
    cells.push({ day: prevMonthLastDay - i, otherMonth: true });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, otherMonth: false });
  }
  const totalCells = Math.ceil(cells.length / 7) * 7;
  let nextDay = 1;
  while (cells.length < totalCells) {
    cells.push({ day: nextDay, otherMonth: true });
    nextDay++;
  }

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

// -1, если a раньше b; 1, если позже; 0, если это один день.
function compareDates(a, b) {
  const d1 = new Date(a.year, a.month, a.day);
  const d2 = new Date(b.year, b.month, b.day);
  if (d1 < d2) return -1;
  if (d1 > d2) return 1;
  return 0;
}

function isSameDate(a, b) {
  return a !== null && b !== null && compareDates(a, b) === 0;
}

// День можно выбрать, если он не раньше «сегодня».
function isSelectable(date) {
  return compareDates(date, today) >= 0;
}

// Слоты на конкретный день: у разных дней заняты разные слоты.
function getSlotsForDate(date) {
  return SLOTS.map((slot, index) => ({
    time: slot.time,
    available: slot.available && (date.day + index) % 3 !== 0,
  }));
}

// «Пятница, 17 октября 2026»
function formatDate(date) {
  const weekday = WEEKDAY_NAMES[new Date(date.year, date.month, date.day).getDay()];
  return `${weekday}, ${date.day} ${MONTH_NAMES_GENITIVE[date.month]} ${date.year}`;
}

// Показан ли сейчас самый ранний допустимый месяц (текущий).
function isCurrentViewMonth(viewYear, viewMonth) {
  return viewYear * 12 + viewMonth <= today.year * 12 + today.month;
}


// Отрисовка и обработчики


const titleEl = document.querySelector("#calendar-title");
const prevBtn = document.querySelector("#prev-month");
const nextBtn = document.querySelector("#next-month");
const daysEl = document.querySelector("#days");
const slotsEl = document.querySelector("#slots");
const summaryEl = document.querySelector("#summary-value");
const submitBtn = document.querySelector("#next-button");

function renderCalendar() {
  titleEl.textContent = `${MONTH_NAMES[state.viewMonth]} ${state.viewYear}`;
  prevBtn.disabled = isCurrentViewMonth(state.viewYear, state.viewMonth);

  const weeks = buildCalendarGrid(state.viewYear, state.viewMonth);
  let html = "";

  weeks.forEach((week) => {
    week.forEach((cell) => {
      if (cell.otherMonth) {
        html += `<button class="day" type="button" disabled>${cell.day}</button>`;
        return;
      }

      const date = { year: state.viewYear, month: state.viewMonth, day: cell.day };
      if (!isSelectable(date)) {
        html += `<button class="day" type="button" disabled>${cell.day}</button>`;
        return;
      }

      let classes = "day day--available";
      const selected = isSameDate(date, state.selectedDate);
      if (selected) classes += " day--selected";
      html += `<button class="${classes}" type="button" data-day="${cell.day}" aria-pressed="${selected}">${cell.day}</button>`;
    });
  });

  daysEl.innerHTML = html;
}

function renderSlots() {
  if (!state.slots.some((slot) => slot.available)) {
    slotsEl.innerHTML = '<p class="slots__empty">Нет свободного времени на этот день</p>';
    return;
  }

  let html = "";
  state.slots.forEach((slot) => {
    if (!slot.available) {
      html += `<button class="slot slot--busy" type="button" disabled>
        <span class="slot__time">${slot.time}</span>
        <span class="slot__note">Занято</span>
      </button>`;
      return;
    }

    const selected = slot.time === state.selectedTime;
    const classes = selected ? "slot slot--selected" : "slot";
    html += `<button class="${classes}" type="button" data-time="${slot.time}" aria-pressed="${selected}">
      <span class="slot__time">${slot.time}</span>
    </button>`;
  });

  slotsEl.innerHTML = html;
}

function renderSummary() {
  const time = state.selectedTime ? state.selectedTime : "время не выбрано";
  summaryEl.textContent = `${formatDate(state.selectedDate)} • ${time}`;
  submitBtn.disabled = state.selectedTime === null;
}

function onDayClick(event) {
  const button = event.target.closest(".day--available");
  if (!button) return;

  state.selectedDate = {
    year: state.viewYear,
    month: state.viewMonth,
    day: parseInt(button.dataset.day, 10),
  };
  state.selectedTime = null; // при смене дня время сбрасывается
  state.slots = getSlotsForDate(state.selectedDate);

  renderCalendar();
  renderSlots();
  renderSummary();
}

function onSlotClick(event) {
  const button = event.target.closest(".slot[data-time]");
  if (!button) return;

  state.selectedTime = button.dataset.time;

  renderSlots();
  renderSummary();
}

function changeMonth(delta) {
  const date = new Date(state.viewYear, state.viewMonth + delta, 1);
  state.viewYear = date.getFullYear(); // год меняется сам при переходе через декабрь/январь
  state.viewMonth = date.getMonth();
  renderCalendar();
}

// Обработчики вешаем на контейнеры один раз: после перерисовки
daysEl.addEventListener("click", onDayClick);
slotsEl.addEventListener("click", onSlotClick);
prevBtn.addEventListener("click", () => changeMonth(-1));
nextBtn.addEventListener("click", () => changeMonth(1));


// Иницилизация

state.slots = getSlotsForDate(state.selectedDate);
renderCalendar();
renderSlots();
renderSummary();