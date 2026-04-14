// carousel.js - Карусель тренеров

document.addEventListener('DOMContentLoaded', function () {
   // Проверяем, есть ли элементы карусели на странице
   const carouselGrid = document.querySelector('.trainers-grid');
   if (!carouselGrid) return;

   const carousel = {
      // Элементы карусели
      container: document.querySelector('.carousel-container'),
      grid: carouselGrid,
      cards: document.querySelectorAll('.trainer-card'),
      prevBtn: document.querySelector('.prev-btn'),
      nextBtn: document.querySelector('.next-btn'),
      progressFill: document.querySelector('.progress-fill'),

      // Настройки
      config: {
         currentIndex: 0,
         itemsPerView: 4,
         totalItems: 0,
         totalSlides: 0
      },

      // Инициализация карусели
      init: function () {
         console.log('Инициализация карусели...');

         this.config.totalItems = this.cards.length;
         console.log('Всего карточек:', this.config.totalItems);

         // Проверяем кнопки
         console.log('Кнопка "Назад":', this.prevBtn);
         console.log('Кнопка "Вперед":', this.nextBtn);

         this.updateItemsPerView();
         this.setupEventListeners();
         this.updateCarousel();

         // Обновление при изменении размера окна
         window.addEventListener('resize', () => {
            this.updateItemsPerView();
            this.updateCarousel();
         });
      },

      // Определение количества видимых элементов
      updateItemsPerView: function () {
         const width = window.innerWidth;

         if (width <= 768) {
            this.config.itemsPerView = 1;
         } else if (width <= 1200) {
            this.config.itemsPerView = 2;
         } else {
            this.config.itemsPerView = 4;
         }

         this.config.totalSlides = Math.ceil(this.config.totalItems / this.config.itemsPerView);
         console.log('Слайдов всего:', this.config.totalSlides, 'Элементов на слайд:', this.config.itemsPerView);
      },

      // Настройка обработчиков событий
      setupEventListeners: function () {
         // Кнопки навигации
         if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => {
               console.log('Клик по кнопке "Назад"');
               this.prevSlide();
            });
         }

         if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => {
               console.log('Клик по кнопке "Вперед"');
               this.nextSlide();
            });
         }

         // Для отладки
         console.log('Обработчики событий установлены');
      },

      // Переход к предыдущему слайду
      prevSlide: function () {
         this.config.currentIndex = (this.config.currentIndex - 1 + this.config.totalSlides) % this.config.totalSlides;
         console.log('Предыдущий слайд. Индекс:', this.config.currentIndex);
         this.updateCarousel();
      },

      // Переход к следующему слайду
      nextSlide: function () {
         this.config.currentIndex = (this.config.currentIndex + 1) % this.config.totalSlides;
         console.log('Следующий слайд. Индекс:', this.config.currentIndex);
         this.updateCarousel();
      },

      // Обновление визуального состояния карусели
      updateCarousel: function () {
         // Расчет смещения
         if (this.cards.length === 0) return;

         const cardWidth = this.cards[0].offsetWidth + 40; // + gap
         const translateX = -(this.config.currentIndex * cardWidth * this.config.itemsPerView);

         console.log('Смещение карусели:', translateX, 'px');

         // Применение трансформации
         this.grid.style.transform = `translateX(${translateX}px)`;

         // Обновление прогресс-бара
         if (this.progressFill) {
            const progressPercentage = ((this.config.currentIndex + 1) / this.config.totalSlides) * 100;
            this.progressFill.style.width = `${progressPercentage}%`;
            this.progressFill.parentElement.setAttribute('aria-valuenow', Math.round(progressPercentage));
         }

         // Обновление ARIA-атрибутов
         this.updateAriaAttributes();
      },

      // Обновление ARIA-атрибутов для доступности
      updateAriaAttributes: function () {
         this.cards.forEach((card, index) => {
            const startItem = this.config.currentIndex * this.config.itemsPerView;
            const endItem = startItem + this.config.itemsPerView - 1;

            if (index >= startItem && index <= endItem) {
               card.setAttribute('aria-hidden', 'false');
               card.style.opacity = '1';
            } else {
               card.setAttribute('aria-hidden', 'true');
               card.style.opacity = '0.7';
            }
         });
      }
   };

   // Запуск карусели
   carousel.init();

   // Для отладки
   console.log('Карусель инициализирована');
   window.roboCarousel = carousel;
});