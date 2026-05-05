document.addEventListener('DOMContentLoaded', () => {
  // === DOM-элементы ===
  const grid = document.getElementById('galleryGrid');
  const formOverlay = document.getElementById('formOverlay');
  const addForm = document.getElementById('addForm');
  const btnShowForm = document.getElementById('btnShowForm');
  const btnCancel = document.getElementById('btnCancel');
  const filterCategory = document.getElementById('filterCategory');
  const sortField = document.getElementById('sortField');
  const sortOrder = document.getElementById('sortOrder');
  const lightbox = document.getElementById('lightbox');

  // === Работа с LocalStorage ===
  const STORAGE_KEY = 'galleryData';

  function loadData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  // === Экранирование ===
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  // === Рендеринг галереи ===
  function renderGallery(items) {
    grid.innerHTML = '';
    if (items.length === 0) {
      grid.innerHTML = '<p class="empty-message">Изображений не найдено.</p>';
      return;
    }
    items.forEach(item => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <img src="${escapeHTML(item.imageUrl)}" alt="${escapeHTML(item.title)}" class="card-img" loading="lazy"
             onerror="this.src='https://via.placeholder.com/300x200?text=Ошибка+загрузки'">
        <div class="card-body">
          <h3>${escapeHTML(item.title)}</h3>
          <p>Автор: ${escapeHTML(item.author) || 'неизвестен'}</p>
          <span class="badge">${escapeHTML(item.category)}</span>
          <button class="btn-delete" data-id="${item.id}">Удалить</button>
        </div>
      `;
      // Открытие лайтбокса по клику на изображение
      card.querySelector('.card-img').addEventListener('click', () => {
        openLightbox(item.imageUrl, item.title);
      });
      grid.appendChild(card);
    });
  }

  // === Применение фильтров и сортировки + рендер ===
  function applyFiltersAndRender() {
    let data = loadData();
    const cat = filterCategory.value;
    if (cat !== 'all') {
      data = data.filter(item => item.category === cat);
    }
    data = sortItems(data, sortField.value, sortOrder.value);
    renderGallery(data);
  }

  // === Сортировка ===
  function sortItems(items, field, order) {
    return [...items].sort((a, b) => {
      let valA, valB;
      if (field === 'date') {
        valA = new Date(a.date);
        valB = new Date(b.date);
      } else {
        valA = a.title.toLowerCase();
        valB = b.title.toLowerCase();
      }
      if (valA < valB) return order === 'asc' ? -1 : 1;
      if (valA > valB) return order === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // === Управление формой добавления ===
  btnShowForm.addEventListener('click', () => {
    formOverlay.classList.add('active');
  });

  btnCancel.addEventListener('click', closeForm);
  formOverlay.addEventListener('click', (e) => {
    if (e.target === formOverlay) closeForm();
  });

  function closeForm() {
    formOverlay.classList.remove('active');
    addForm.reset();
  }

  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('inputTitle').value.trim();
    const author = document.getElementById('inputAuthor').value.trim();
    const category = document.getElementById('inputCategory').value;
    const imageUrl = document.getElementById('inputImageUrl').value.trim();

    if (!title || !imageUrl) {
      alert('Заполните обязательные поля: Название и URL изображения.');
      return;
    }

    const newItem = {
      id: Date.now(),
      title,
      author,
      category,
      imageUrl,
      date: new Date().toISOString()
    };

    const data = loadData();
    data.push(newItem);
    saveData(data);
    applyFiltersAndRender();
    closeForm();
  });

  // === Удаление элемента (делегирование) ===
  grid.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-delete')) {
      const id = Number(e.target.getAttribute('data-id'));
      const data = loadData().filter(item => item.id !== id);
      saveData(data);
      applyFiltersAndRender();
    }
  });

  // === Лайтбокс ===
  function openLightbox(url, title) {
    lightbox.querySelector('.lightbox-img').src = url;
    lightbox.querySelector('.lightbox-caption').textContent = title;
    lightbox.classList.add('active');
  }

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-close')) {
      lightbox.classList.remove('active');
    }
  });

  // === Подписка на фильтры и сортировку ===
  filterCategory.addEventListener('change', applyFiltersAndRender);
  sortField.addEventListener('change', applyFiltersAndRender);
  sortOrder.addEventListener('change', applyFiltersAndRender);

  // === Первичный рендер ===
  applyFiltersAndRender();
});