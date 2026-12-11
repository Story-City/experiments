const phone = document.getElementById('phone');
const camera = document.getElementById('camera');
const confirm = document.getElementById('cameraConfirm');
const takeBar = document.getElementById('cameraTakeBar');
const sheet = document.getElementById('publishSheet');
const cats = document.getElementById('publishStepCats');
const words = document.getElementById('publishStepWords');
const grid = document.getElementById('publishCatGrid');
const saveTip = document.getElementById('saveTip');
const titleInput = document.getElementById('publishTitle');
const noteInput = document.getElementById('publishNote');
const titleCount = document.getElementById('publishTitleCount');
const noteCount = document.getElementById('publishNoteCount');
const savedPill = document.getElementById('savedPill');

const CATS = [
  { id: 'nature', label: 'Nature', colour: '#00CD9D', art: 'assets/gems/nature.svg' },
  { id: 'eat', label: 'Eat & Drink', colour: '#FF4F79', art: 'assets/gems/eat-drink.svg' },
  { id: 'culture', label: 'Culture', colour: '#41C7D8', art: 'assets/gems/art.svg' },
  { id: 'play', label: 'Play', colour: '#F7C85C', art: 'assets/gems/play.svg' },
  { id: 'landmark', label: 'Landmarks', colour: '#F1A638', art: 'assets/gems/landmarks.svg' },
  { id: 'curio', label: 'Curiosities', colour: '#B36BFF', art: 'assets/gems/curiosities.svg' },
];

function counts() {
  titleCount.textContent = `${titleInput.value.length}/40`;
  noteCount.textContent = `${noteInput.value.length}/160`;
}

function openCamera() {
  camera.hidden = false;
  confirm.hidden = true;
  takeBar.hidden = false;
}

function closeCamera() {
  camera.hidden = true;
  confirm.hidden = true;
}

function showConfirm() {
  confirm.hidden = false;
  takeBar.hidden = true;
}

function openPublish() {
  closeCamera();
  phone.classList.add('is-publishing');
  sheet.hidden = false;
  sheet.setAttribute('aria-hidden', 'false');
  sheet.classList.remove('is-words');
  cats.hidden = false;
  words.hidden = true;
  titleInput.value = '';
  noteInput.value = '';
  counts();
  saveTip.hidden = false;
  savedPill.hidden = true;
}

function closePublish() {
  sheet.hidden = true;
  sheet.setAttribute('aria-hidden', 'true');
  phone.classList.remove('is-publishing');
  saveTip.hidden = true;
}

grid.replaceChildren();
CATS.forEach((cat) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'publish-cat-btn';
  btn.dataset.catId = cat.id;
  btn.style.setProperty('--cat-fill', cat.colour);
  btn.setAttribute('aria-label', cat.label);
  btn.innerHTML = `<span class="publish-cat-gem" aria-hidden="true"><img class="cat-gem-art" src="${cat.art}" alt=""></span><span class="publish-cat-label">${cat.label}</span>`;
  btn.addEventListener('click', () => {
    cats.hidden = true;
    words.hidden = false;
    sheet.classList.add('is-words');
    titleInput.focus();
  });
  grid.appendChild(btn);
});

document.getElementById('takePhoto').addEventListener('click', openCamera);
document.getElementById('cameraClose').addEventListener('click', closeCamera);
document.getElementById('shutter').addEventListener('click', showConfirm);
document.getElementById('cameraRetake').addEventListener('click', () => {
  confirm.hidden = true;
  takeBar.hidden = false;
});
document.getElementById('cameraUse').addEventListener('click', openPublish);
document.getElementById('publishSheetScrim').addEventListener('click', closePublish);
titleInput.addEventListener('input', counts);
noteInput.addEventListener('input', counts);
document.getElementById('publishNext').addEventListener('click', () => {
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.focus();
    return;
  }
  closePublish();
  savedPill.hidden = false;
  savedPill.textContent = 'Gem saved to your map: ' + title;
});
counts();
