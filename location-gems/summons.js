const thread = document.getElementById('thread');
const reply = document.getElementById('reply');
const sheet = document.getElementById('publishSheet');
const phone = document.getElementById('phone');
const titleInput = document.getElementById('publishTitle');
const noteInput = document.getElementById('publishNote');
const titleCount = document.getElementById('publishTitleCount');
const noteCount = document.getElementById('publishNoteCount');

function them(text) {
  const row = document.createElement('div');
  row.className = 'row them';
  row.innerHTML = '<div class="av letter">U</div><div class="col"><p class="from">Unknown number</p><div class="bub"></div></div>';
  row.querySelector('.bub').textContent = text;
  thread.appendChild(row);
  thread.scrollTop = thread.scrollHeight;
}

function mine(text) {
  const row = document.createElement('div');
  row.className = 'row mine';
  row.innerHTML = '<div class="bub"></div>';
  row.querySelector('.bub').textContent = text;
  thread.appendChild(row);
  thread.scrollTop = thread.scrollHeight;
}

function photo() {
  const pic = document.createElement('div');
  pic.className = 'pic';
  pic.innerHTML = '<img src="assets/find-a.jpg" alt="">';
  thread.appendChild(pic);
}

function pill(text) {
  const el = document.createElement('div');
  el.className = 'pill';
  el.textContent = text;
  thread.appendChild(el);
  thread.scrollTop = thread.scrollHeight;
}

function counts() {
  titleCount.textContent = `${titleInput.value.length}/40`;
  noteCount.textContent = `${noteInput.value.length}/160`;
}

function openSheet() {
  reply.innerHTML = '';
  phone.classList.add('is-publishing');
  sheet.hidden = false;
  sheet.setAttribute('aria-hidden', 'false');
  titleInput.value = '';
  noteInput.value = '';
  counts();
  titleInput.focus();
}

function closeSheet() {
  sheet.hidden = true;
  sheet.setAttribute('aria-hidden', 'true');
  phone.classList.remove('is-publishing');
}

them('Nice spot. Your ingenuity is exactly why I want you on this team.');
them("Let's save this spot as a gem on your map, in case we need it again.");

const save = document.createElement('button');
save.type = 'button';
save.className = 'opt';
save.textContent = 'Save it';
save.addEventListener('click', () => {
  mine('Save it');
  openSheet();
});
reply.appendChild(save);

titleInput.addEventListener('input', counts);
noteInput.addEventListener('input', counts);

document.getElementById('publishSheetScrim').addEventListener('click', () => {
  closeSheet();
  if (!reply.contains(save)) reply.appendChild(save);
});

document.getElementById('publishNext').addEventListener('click', () => {
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.focus();
    return;
  }
  closeSheet();
  pill('Gem saved to your map: ' + title);
  them('A word of caution: if you close this app, your gem vanishes.');
  them("But if you register with my organization it'll be saved for future missions.");
});
