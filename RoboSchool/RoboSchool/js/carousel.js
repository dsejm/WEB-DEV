// carousel.js - Карусель тренеров

document.addEventListener('DOMContentLoaded', function () {
   const carousel = {
      // Элементы карусели
      container: document.querySelector('.carousel-container'),
      grid: document.querySelector('.trainers-grid'),
      cards: document.querySelectorAll('.trainer-card'),
      prevBtn: document.querySelector('.prev-btn'),
      nextBtn: document.querySelector('.next-btn'),
      progressFill: document.querySelector('.progress-fill'),
      indicatorsContainer: null,

      // Настройки
      config: {
         currentIndex: 0,
         itemsPerView: 4,
         totalItems: 0,
         totalSlides: 0,
         isTransitioning: false,
         autoPlay: true,
         autoPlayInterval: 5000,
         autoPlayTimer: null
      },

      // Инициализация карусели
      init: function () {
         this.config.totalItems = this.cards.length;
         this.updateItemsPerView();
         this.createClones();
         this.toggleControls();
         this.createIndicators();
         this.setupEventListeners();
         this.updateCarousel();

         if (this.config.autoPlay) {
            this.startAutoPlay();
         }

         // Обновление при изменении размера окна
         window.addEventListener('resize', () => {
            this.updateItemsPerView();
            this.toggleControls();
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
            this.config.itemsPerView = 3;
         }

         this.config.totalSlides = Math.max(1, this.config.totalItems - (this.config.itemsPerView - 1));
      },

      // Создание клонов для плавной прокрутки
      createClones: function () {
         if (this.config.totalItems <= this.config.itemsPerView) return;

         for (let i = 0; i < this.config.itemsPerView; i++) {
            const clone = this.cards[i].cloneNode(true);
            clone.classList.add('clone');
            this.grid.appendChild(clone);
         }
      },

      // Показ/скрытие элементов управления
      toggleControls: function () {
         const controls = document.querySelector('.carousel-controls');
         if (controls) {
            if (this.config.totalSlides <= 1) {
               controls.style.display = 'none';
            } else {
               controls.style.display = 'flex';
            }
         }
      },

      // Создание индикаторов для мобильных
      createIndicators: function () {
         this.indicatorsContainer = document.createElement('div');
         this.indicatorsContainer.className = 'carousel-indicators';

         for (let i = 0; i < this.config.totalSlides; i++) {
            const indicator = document.createElement('button');
            indicator.className = 'carousel-indicator';
            indicator.setAttribute('aria-label', `Перейти к слайду ${i + 1}`);
            indicator.dataset.index = i;

            indicator.addEventListener('click', () => {
               this.goToSlide(i);
            });

            this.indicatorsContainer.appendChild(indicator);
         }

         this.container.parentNode.insertBefore(this.indicatorsContainer, this.container.nextSibling);
      },

      // Настройка обработчиков событий
      setupEventListeners: function () {
         // Кнопки навигации
         this.prevBtn.addEventListener('click', () => {
            this.prevSlide();
         });

         this.nextBtn.addEventListener('click', () => {
            this.nextSlide();
         });

         // Клавиатурная навигация
         document.addEventListener('keydown', (e) => {
            if (document.activeElement.closest('.trainers-section')) {
               if (e.key === 'ArrowLeft') {
                  this.prevSlide();
               } else if (e.key === 'ArrowRight') {
                  this.nextSlide();
               }
            }
         });

         // Остановка автоплея при наведении
         this.container.addEventListener('mouseenter', () => {
            this.stopAutoPlay();
         });

         this.container.addEventListener('mouseleave', () => {
            if (this.config.autoPlay) {
               this.startAutoPlay();
            }
         });

         // Swipe для мобильных
         this.setupTouchEvents();
      },

      // Обработка свайпов на мобильных
      setupTouchEvents: function () {
         let startX = 0;
         let endX = 0;
         const minSwipeDistance = 50;

         this.grid.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
         }, { passive: true });

         this.grid.addEventListener('touchmove', (e) => {
            endX = e.touches[0].clientX;
         }, { passive: true });

         this.grid.addEventListener('touchend', () => {
            const distance = startX - endX;

            if (Math.abs(distance) > minSwipeDistance) {
               if (distance > 0) {
                  this.nextSlide();
               } else {
                  this.prevSlide();
               }
            }
         });
      },

      // Переход к предыдущему слайду
      prevSlide: function () {
         if (this.config.isTransitioning) return;

         this.config.currentIndex = (this.config.currentIndex - 1 + this.config.totalSlides) % this.config.totalSlides;
         this.updateCarousel();
         this.resetAutoPlay();
      },

      // Переход к следующему слайду
      nextSlide: function () {
         if (this.config.isTransitioning) return;

         this.config.currentIndex = (this.config.currentIndex + 1) % this.config.totalSlides;
         this.updateCarousel();
         this.resetAutoPlay();
      },

      // Переход к конкретному слайду
      goToSlide: function (index) {
         if (this.config.isTransitioning || index < 0 || index >= this.config.totalSlides) return;

         this.config.currentIndex = index;
         this.updateCarousel();
         this.resetAutoPlay();
      },

      // Обновление визуального состояния карусели
      updateCarousel: function () {
         // Блокировка во время анимации
         this.config.isTransitioning = true;

         // Расчет смещения
         const cardWidth = this.cards[0].offsetWidth + 20; // + gap
         const translateX = -(this.config.currentIndex * cardWidth);

         // Применение трансформации
         this.grid.style.transform = `translateX(${translateX}px)`;

         // Обновление прогресс-бара
         if (this.progressFill) {
            const progressPercentage = ((this.config.currentIndex + 1) / this.config.totalSlides) * 100;
            this.progressFill.style.width = `${progressPercentage}%`;
            this.progressFill.parentElement.setAttribute('aria-valuenow', Math.round(progressPercentage));
         }

         // Обновление индикаторов
         this.updateIndicators();

         // Обновление ARIA-атрибутов
         this.updateAriaAttributes();

         // Разблокировка после анимации
         setTimeout(() => {
            this.config.isTransitioning = false;
         }, 500);
      },

      // Обновление индикаторов
      updateIndicators: function () {
         const indicators = document.querySelectorAll('.carousel-indicator');
         indicators.forEach((indicator, index) => {
            if (index === this.config.currentIndex) {
               indicator.classList.add('active');
               indicator.setAttribute('aria-current', 'true');
            } else {
               indicator.classList.remove('active');
               indicator.removeAttribute('aria-current');
            }
         });
      },

      // Обновление ARIA-атрибутов для доступности
      updateAriaAttributes: function () {
         this.cards.forEach((card, index) => {
            const startItem = this.config.currentIndex;
            const endItem = startItem + this.config.itemsPerView - 1;

            if (index >= startItem && index <= endItem) {
               card.setAttribute('aria-hidden', 'false');
               card.tabIndex = 0;
            } else {
               card.setAttribute('aria-hidden', 'true');
               card.tabIndex = -1;
            }
         });
      },

      // Автоплей
      startAutoPlay: function () {
         this.config.autoPlayTimer = setInterval(() => {
            this.nextSlide();
         }, this.config.autoPlayInterval);
      },

      stopAutoPlay: function () {
         if (this.config.autoPlayTimer) {
            clearInterval(this.config.autoPlayTimer);
            this.config.autoPlayTimer = null;
         }
      },

      resetAutoPlay: function () {
         this.stopAutoPlay();
         if (this.config.autoPlay) {
            this.startAutoPlay();
         }
      },

      // Деструктор (на случай динамического обновления контента)
      destroy: function () {
         this.stopAutoPlay();
         window.removeEventListener('resize', this.updateItemsPerView);

         if (this.indicatorsContainer) {
            this.indicatorsContainer.remove();
         }
      }
   };

   // Запуск карусели
   if (document.querySelector('.trainers-grid')) {
      carousel.init();
   }

   // Экспорт для глобального доступа (если понадобится)
   window.roboCarousel = carousel;
});