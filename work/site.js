const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('#navigation');
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.toggleAttribute('data-open', open);
});
navigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  menuButton?.setAttribute('aria-expanded', 'false');
  navigation.removeAttribute('data-open');
}));

const gallery = document.querySelector('#gallery');
const galleryPhoto = document.querySelector('#gallery-photo');
const galleryCaption = document.querySelector('#gallery-caption');
const galleryCount = document.querySelector('#gallery-count');
// The public page exposes three image files; the fourth gallery position reuses
// the available stage photo because no fourth public asset was observed.
const photos = [
  {src:'assets/plenaria.webp',alt:'Plenária principal com painéis de LED e telas suspensas.'},
  {src:'assets/palco.webp',alt:'Palco de shows do Festival Parental.'},
  {src:'assets/techbase.webp',alt:'Registro da produção técnica do Festival Parental.'},
  {src:'assets/palco.webp',alt:'Outro ângulo do palco de shows do Festival Parental.'}
];
let photoIndex = 0;
function showPhoto(index) {
  photoIndex = (index + photos.length) % photos.length;
  galleryPhoto.src = photos[photoIndex].src;
  galleryPhoto.alt = photos[photoIndex].alt;
  galleryCaption.textContent = photos[photoIndex].alt;
  galleryCount.textContent = `${photoIndex + 1} / ${photos.length}`;
}
document.querySelector('#show-gallery').addEventListener('click', () => {
  showPhoto(0);
  gallery.showModal();
});
document.querySelector('#close-gallery').addEventListener('click', () => gallery.close());
document.querySelector('#previous').addEventListener('click', () => showPhoto(photoIndex - 1));
document.querySelector('#next').addEventListener('click', () => showPhoto(photoIndex + 1));
gallery.addEventListener('click', event => {
  if (event.target === gallery) gallery.close();
});

document.querySelector('#briefing').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const labels = {nome:'Nome', empresa:'Empresa', data:'Data prevista', cidade:'Cidade', tipo:'Tipo de contratação', publico:'Público estimado', detalhes:'Sobre o evento'};
  const lines = ['Olá! Gostaria de conversar sobre a produção técnica de um evento.'];
  for (const [key, label] of Object.entries(labels)) {
    const value = form.elements[key].value.trim();
    if (value) lines.push(`${label}: ${value}`);
  }
  const url = `https://wa.me/5511961627242?text=${encodeURIComponent(lines.join('\n'))}`;
  window.open(url, '_blank', 'noopener,noreferrer');
});
