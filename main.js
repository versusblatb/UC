// main.js
// -----------------------------
// Логика интерактивных элементов:
// - наполнение и фильтрация расписания
// - аккордеон FAQ
// - валидация и отправка формы пробного занятия
// - мобильное меню

// ДАННЫЕ РАСПИСАНИЯ
// В реальном проекте эти данные могут приходить с сервера через API.
const lessons = [
  {
    id: 1,
    day: 'Пн',
    time: '17:00 – 18:00',
    age: '6-9',
    direction: 'Основы программирования в Scratch',
    format: 'offline',
    status: 'open',
  },
  {
    id: 2,
    day: 'Вт',
    time: '18:30 – 20:00',
    age: '10-13',
    direction: 'Программирование игр на Roblox',
    format: 'online',
    status: 'few',
  },
  {
    id: 3,
    day: 'Ср',
    time: '17:30 – 19:00',
    age: '14-16',
    direction: 'Основы веб‑разработки (HTML/CSS/JS)',
    format: 'offline',
    status: 'open',
  },
  {
    id: 4,
    day: 'Чт',
    time: '18:00 – 19:30',
    age: '10-13',
    direction: 'Робототехника и электроника',
    format: 'offline',
    status: 'few',
  },
  {
    id: 5,
    day: 'Сб',
    time: '11:00 – 12:30',
    age: '6-9',
    direction: 'Мультфильмы в ScratchJr',
    format: 'online',
    status: 'open',
  },
  {
    id: 6,
    day: 'Сб',
    time: '13:00 – 14:30',
    age: '14-16',
    direction: 'Python для начинающих',
    format: 'online',
    status: 'waiting',
  },
  {
    id: 7,
    day: 'Вс',
    time: '12:00 – 13:30',
    age: '10-13',
    direction: 'Геймдизайн и создание уровней',
    format: 'offline',
    status: 'open',
  },
];

// ТЕКУЩИЕ ЗНАЧЕНИЯ ФИЛЬТРОВ
const filters = {
  format: 'all', // all | online | offline
  age: 'all', // all | 6-9 | 10-13 | 14-16
};

// ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ
document.addEventListener('DOMContentLoaded', () => {
  initYearBadge();
  initSchedule();
  initFilters();
  initFaq();
  initForm();
  initMobileNav();
  initScrollReveal();
});

// Установка текущего года в подвале
function initYearBadge() {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear().toString();
  }
}

// -----------------------------
// РАСПИСАНИЕ
// -----------------------------

/**
 * Инициализируем расписание: первичная отрисовка карточек
 */
function initSchedule() {
  renderSchedule();
}

/**
 * Применяем фильтры и перерисовываем список занятий.
 */
function renderSchedule() {
  const scheduleContainer = document.querySelector('.schedule');
  if (!scheduleContainer) return;

  // Фильтрация по формату и возрасту
  const filtered = lessons.filter((lesson) => {
    const formatOk =
      filters.format === 'all' || lesson.format === filters.format;
    const ageOk = filters.age === 'all' || lesson.age === filters.age;
    return formatOk && ageOk;
  });

  // Очищаем контейнер
  scheduleContainer.innerHTML = '';

  if (filtered.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'По заданным фильтрам пока нет занятий. Попробуйте изменить параметры.';
    empty.style.color = '#6b7280';
    empty.style.fontSize = '14px';
    scheduleContainer.appendChild(empty);
    return;
  }

  // Рисуем карточки
  filtered.forEach((lesson) => {
    const card = document.createElement('article');
    card.className = 'lesson-card';
    card.dataset.format = lesson.format;
    card.dataset.age = lesson.age;

    card.innerHTML = `
      <div class="lesson-card__row">
        <div>
          <div class="lesson-card__day">${lesson.day}</div>
          <div class="lesson-card__time">${lesson.time}</div>
        </div>
        <div class="lesson-card__tagline">
          ${lesson.format === 'online' ? 'Онлайн‑занятие' : 'Офлайн‑группа'}
        </div>
      </div>
      <div class="lesson-card__direction">${lesson.direction}</div>
      <div class="lesson-card__meta">
        <span class="badge badge--age">Возраст: ${lesson.age} лет</span>
        <span class="badge ${
          lesson.format === 'online'
            ? 'badge--format-online'
            : 'badge--format-offline'
        }">
          ${lesson.format === 'online' ? 'Онлайн' : 'Офлайн'}
        </span>
        <span class="badge ${statusBadgeClass(lesson.status)}">
          ${statusLabel(lesson.status)}
        </span>
      </div>
    `;

    scheduleContainer.appendChild(card);
  });
}

// -----------------------------
// АНИМАЦИЯ ПОЯВЛЕНИЯ ПРИ СКРОЛЛЕ
// -----------------------------

function initScrollReveal() {
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (!revealEls.length) return;

  // Если IntersectionObserver недоступен (очень старые браузеры) — просто показываем всё сразу
  if (typeof IntersectionObserver === 'undefined') {
    revealEls.forEach((el) => el.classList.add('reveal--visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = entry.target;
          if (target instanceof HTMLElement) {
            const delay = target.getAttribute('data-reveal-delay');
            if (delay) {
              target.style.transitionDelay = `${parseInt(delay, 10)}ms`;
            }
            target.classList.add('reveal--visible');
            obs.unobserve(target);
          }
        }
      });
    },
    {
      threshold: 0.18,
      rootMargin: '0px 0px -10% 0px',
    }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/**
 * Возвращает CSS‑класс для бейджа статуса.
 */
function statusBadgeClass(status) {
  switch (status) {
    case 'open':
      return 'badge--status-open';
    case 'few':
      return 'badge--status-few';
    case 'waiting':
      return 'badge--status-waiting';
    default:
      return '';
  }
}

/**
 * Возвращает читаемое название статуса.
 */
function statusLabel(status) {
  switch (status) {
    case 'open':
      return 'Есть места';
    case 'few':
      return 'Осталось мало мест';
    case 'waiting':
      return 'Список ожидания';
    default:
      return '';
  }
}

/**
 * Инициализируем обработчики фильтров по формату и возрасту.
 */
function initFilters() {
  const filterGroups = document.querySelectorAll('.filters__chips');
  if (!filterGroups.length) return;

  filterGroups.forEach((groupEl) => {
    const groupName = groupEl.getAttribute('data-filter-group');
    if (!groupName) return;

    groupEl.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (!target.classList.contains('chip')) return;

      const value = target.getAttribute('data-value');
      if (!value) return;

      // Обновляем состояние фильтра
      if (groupName in filters) {
        filters[groupName] = value;
      }

      // Обновляем состояние активных кнопок
      groupEl.querySelectorAll('.chip').forEach((btn) => {
        btn.classList.toggle(
          'chip--active',
          btn.getAttribute('data-value') === value
        );
      });

      // Перерисовываем расписание
      renderSchedule();
    });
  });
}

// -----------------------------
// FAQ (аккордеон)
// -----------------------------

function initFaq() {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach((item) => {
    const header = item.querySelector('.faq-item__header');
    const body = item.querySelector('.faq-item__body');

    if (!header || !body) return;

    // Устанавливаем начальную высоту, чтобы анимация работала корректно
    body.style.maxHeight = '0px';

    header.addEventListener('click', () => {
      const isOpen = item.classList.contains('faq-item--open');

      // Сворачиваем все остальные
      faqItems.forEach((other) => {
        if (other !== item) {
          other.classList.remove('faq-item--open');
          const otherBody = other.querySelector('.faq-item__body');
          if (otherBody instanceof HTMLElement) {
            otherBody.style.maxHeight = '0px';
          }
        }
      });

      // Переключаем текущий
      if (!isOpen) {
        item.classList.add('faq-item--open');
        body.style.maxHeight = `${body.scrollHeight + 16}px`;
      } else {
        item.classList.remove('faq-item--open');
        body.style.maxHeight = '0px';
      }
    });
  });
}

// -----------------------------
// ФОРМА ПРОБНОГО ЗАНЯТИЯ
// -----------------------------

function initForm() {
  const form = document.getElementById('trial-form');
  if (!(form instanceof HTMLFormElement)) return;

  const successEl = form.querySelector('.form__success');

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    // Очищаем предыдущие ошибки
    clearFormErrors(form);
    if (successEl) {
      successEl.textContent = '';
    }

    const formData = new FormData(form);
    const parentName = (formData.get('parentName') || '').toString().trim();
    const childName = (formData.get('childName') || '').toString().trim();
    const childAge = (formData.get('childAge') || '').toString();
    const format = (formData.get('format') || '').toString();
    const phone = (formData.get('phone') || '').toString().trim();
    const comment = (formData.get('comment') || '').toString().trim();

    // Простая валидация
    let isValid = true;

    if (!parentName) {
      setFieldError(form, 'parentName', 'Пожалуйста, укажите ваше имя');
      isValid = false;
    }

    if (!childName) {
      setFieldError(form, 'childName', 'Пожалуйста, укажите имя ребёнка');
      isValid = false;
    }

    if (!childAge) {
      setFieldError(form, 'childAge', 'Выберите возраст ребёнка');
      isValid = false;
    }

    if (!format) {
      setFieldError(form, 'format', 'Выберите формат обучения');
      isValid = false;
    }

    if (!phone) {
      setFieldError(form, 'phone', 'Укажите номер телефона для связи');
      isValid = false;
    } else if (!isValidPhone(phone)) {
      setFieldError(form, 'phone', 'Проверьте корректность номера телефона');
      isValid = false;
    }

    if (!isValid) {
      return;
    }

    // Имитация отправки формы — в реальном проекте здесь будет запрос на сервер
    console.log('Заявка на пробное занятие:', {
      parentName,
      childName,
      childAge,
      format,
      phone,
      comment,
    });

    if (successEl) {
      successEl.textContent =
        'Спасибо! Мы получили вашу заявку и свяжемся с вами в ближайшее время.';
    }

    form.reset();
  });
}

/**
 * Простая проверка телефона: наличие хотя бы 10 цифр.
 */
function isValidPhone(value) {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10;
}

/**
 * Устанавливаем текст ошибки для конкретного поля.
 */
function setFieldError(form, fieldName, message) {
  const field = form.querySelector(`[name="${CSS.escape(fieldName)}"]`);
  if (!(field instanceof HTMLElement)) return;

  const wrapper = field.closest('.form__field');
  if (wrapper) {
    wrapper.classList.add('form__field--invalid');
    const errorEl = wrapper.querySelector('.form__error');
    if (errorEl) {
      errorEl.textContent = message;
    }
  }
}

/**
 * Очищаем все ошибки формы.
 */
function clearFormErrors(form) {
  const fields = form.querySelectorAll('.form__field');
  fields.forEach((field) => {
    field.classList.remove('form__field--invalid');
    const errorEl = field.querySelector('.form__error');
    if (errorEl) {
      errorEl.textContent = '';
    }
  });
}

// -----------------------------
// Мобильное меню
// -----------------------------

function initMobileNav() {
  const burger = document.querySelector('.header__burger');
  const nav = document.querySelector('.nav');
  if (!burger || !nav) return;

  burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('nav--open');
    burger.classList.toggle('header__burger--open', isOpen);
  });

  // Закрываем меню при нажатии на ссылку
  nav.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.matches('a')) {
      nav.classList.remove('nav--open');
      burger.classList.remove('header__burger--open');
    }
  });
}

