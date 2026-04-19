const btnMenu = document.querySelector('.btn__menu');
const menu = document.querySelector('.nav__list');

btnMenu.addEventListener('click', () => {
   menu.classList.toggle('active')
});