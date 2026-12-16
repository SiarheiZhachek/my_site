/* ============================================================
   KavaМайстар — script.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. Плавный скролл по якорям ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const headerH = document.querySelector('.header')?.offsetHeight || 0;
      const top = target.getBoundingClientRect().top + window.pageYOffset - headerH - 10;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------- 2. Мобильное меню (бургер) ---------- */
  const header = document.querySelector('.header');
  const nav = document.querySelector('.nav');

  if (header && nav) {
    const burger = document.createElement('button');
    burger.className = 'burger';
    burger.setAttribute('aria-label', 'Открыть меню');
    burger.innerHTML = '<span></span><span></span><span></span>';
    header.querySelector('.header__inner').appendChild(burger);

    burger.addEventListener('click', () => {
      nav.classList.toggle('nav--open');
      burger.classList.toggle('burger--active');
    });

    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        nav.classList.remove('nav--open');
        burger.classList.remove('burger--active');
      });
    });
  }

    /* ============================================================
     МАСКА ТЕЛЕФОНА: только 9 цифр после фиксированного +375
     ============================================================ */
  const phoneInput = document.querySelector('input[name="phone"]');

  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      let digits = phoneInput.value.replace(/\D/g, '').slice(0, 9);

      let formatted = '';
      if (digits.length > 0) formatted += '(' + digits.slice(0, 2);
      if (digits.length >= 2) formatted += ') ';
      if (digits.length > 2) formatted += digits.slice(2, 5);
      if (digits.length >= 5) formatted += '-' + digits.slice(5, 7);
      if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);

      phoneInput.value = formatted;
    });

    phoneInput.addEventListener('keydown', (e) => {
      const allowedKeys = [
        'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
        'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'
      ];
      if (allowedKeys.includes(e.key)) return;
      if (e.ctrlKey || e.metaKey) return;
      if (!/^\d$/.test(e.key)) e.preventDefault();
    });

    phoneInput.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData('text');
      const digits = pasted.replace(/\D/g, '');

      // Если вставили номер с 375/80 в начале — отбрасываем код страны
      let clean = digits;
      if (clean.startsWith('375')) clean = clean.slice(3);
      else if (clean.startsWith('80')) clean = clean.slice(2);

      phoneInput.value = clean.slice(0, 9);
      phoneInput.dispatchEvent(new Event('input'));
    });
  }

  /* ---------- 4. Валидация и отправка формы ---------- */
  const form = document.getElementById('form');
  const status = document.getElementById('formStatus');

  if (form) {
    const setStatus = (text, type = '') => {
      if (!status) return;
      status.textContent = text;
      status.className = 'form__status' + (type ? ' form__status--' + type : '');
    };

    const validate = () => {
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const phoneDigits = phone.replace(/\D/g, '');

      if (name.length < 2) {
        setStatus('Пожалуйста, укажите имя.', 'error');
        form.name.focus();
        return false;
      }
      // ... проверка имени ...
      if (phoneDigits.length !== 9) {
        setStatus('Укажите телефон в формате +375 (XX) XXX-XX-XX.', 'error');
        form.phone.focus();
        return false;
      }
      return true;
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validate()) return;

      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Отправляю…';
      setStatus('');

      const data = {
        name: form.name.value.trim(),
        phone: '+375 ' + form.phone.value.trim(),
        model: form.model.value.trim(),
        message: form.message.value.trim(),
      };

      try {
        const BOT_TOKEN = '9281279847:AAG5AX9l335FvKdKvPYJlhwy0tp--j6jm74';
        const CHAT_ID   = '8598186002';

        const text =
          '📥 <b>Новая заявка с сайта</b>\n\n' +
          '👤 <b>Имя:</b> ' + escapeHtml(data.name) + '\n' +
          '📞 <b>Телефон:</b> ' + escapeHtml(data.phone) + '\n' +
          '☕ <b>Модель:</b> ' + (data.model ? escapeHtml(data.model) : '—') + '\n' +
          '📝 <b>Проблема:</b> ' + (data.message ? escapeHtml(data.message) : '—') + '\n\n' +
          '🕒 ' + new Date().toLocaleString('ru-RU');

        const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: CHAT_ID,
            text: text,
            parse_mode: 'HTML',
          }),
        });

        if (!res.ok) throw new Error('Telegram API error');

        setStatus('Спасибо! Заявка отправлена. Свяжусь с вами в течение 15 минут.', 'success');
        form.reset();
      } catch (err) {
        console.error(err);
        setStatus('Не удалось отправить. Позвоните: +375 (29) 606-13-94', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    });

    /* Сброс ошибки при вводе */
    form.querySelectorAll('input, textarea').forEach(el => {
      el.addEventListener('input', () => {
        if (status?.classList.contains('form__status--error')) setStatus('');
      });
    });
  }

  /* ---------- 5. Появление блоков при скролле ---------- */
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.service, .step, .review, .about__features li, .gallery__item')
    .forEach(el => {
      el.classList.add('reveal');
      observer.observe(el);
    });

});

/* ============================================================
   ПЕРЕКЛЮЧАТЕЛЬ ТЕМЫ (авто + ручной выбор)
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('themeToggle');
  const root = document.documentElement;

  const applyTheme = (dark, save = false) => {
    root.classList.toggle('dark', dark);
    root.classList.toggle('light', !dark);
    if (save) {
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    }
    if (toggle) {
      toggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
      toggle.title = dark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему';
    }
  };

  let isDark;
  try {
    const saved = localStorage.getItem('theme');
    if (saved) {
      isDark = saved === 'dark';
    } else {
      isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
  } catch (e) {
    isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  applyTheme(isDark);

  if (toggle) {
    toggle.addEventListener('click', () => {
      applyTheme(!root.classList.contains('dark'), true);
    });
  }

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (!saved) applyTheme(e.matches);
  });
});

/* ============================================================
   Экранирование HTML для Telegram (parse_mode: HTML)
   ============================================================ */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

