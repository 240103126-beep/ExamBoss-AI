window.addEventListener('load', () => {
  const todayBtn = document.querySelector('#plan-today');
  if (todayBtn && !document.querySelector('#plan-tomorrow')) {
    const btn = document.createElement('button');
    btn.id = 'plan-tomorrow';
    const lang = localStorage.getItem('lang') || 'en';
    const labels = { 'ru': 'Завтра', 'en': 'Tomorrow', 'kk': 'Ертең' };
    btn.innerText = labels[lang] || labels['en'];
    btn.onclick = () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      plannerDay = tomorrow.toISOString().split('T')[0];
      render();
    };
    todayBtn.parentNode.insertBefore(btn, todayBtn.nextSibling);
  }
});