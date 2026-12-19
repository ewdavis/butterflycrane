const dialog = document.querySelector('dialog');
const about = document.querySelector('[data-about]');

if (about) about.addEventListener('click', () => dialog.showModal());
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});

const shots = [...document.querySelectorAll('.shot')];
if (shots.length) {
  const original = dialog.querySelector('.original');
  const title = dialog.querySelector('#shot-title');
  let index;
  function showShot(i) {
    index = (i + shots.length) % shots.length;
    const shot = shots[index];
    original.href = shot.href;
    original.querySelector('img').src = shot.href;
    original.querySelector('img').alt = shot.querySelector('img').alt;
    title.textContent = shot.dataset.title;
  }

  shots.forEach((shot, i) => shot.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showShot(i);
    dialog.showModal();
  }));
  dialog.querySelector('.prev').onclick = () => showShot(index - 1);
  dialog.querySelector('.next').onclick = () => showShot(index + 1);
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showShot(index - 1);
    if (event.key === 'ArrowRight') showShot(index + 1);
  });
}

// Keep native controls as the fallback on browsers without inline playback.
for (const video of document.querySelectorAll('.study video')) {
  if (!video.canPlayType('video/mp4')) continue;
  const player = document.querySelector('#player').content.firstElementChild.cloneNode(true);
  const toggle = player.querySelector('.toggle');
  const seek = player.querySelector('input');
  const time = player.querySelector('.time');
  const expand = player.querySelector('.expand');
  const name = document.getElementById(video.getAttribute('aria-labelledby')).textContent;
  video.replaceWith(player);
  player.prepend(video);
  video.controls = false;

  function updateButton() {
    toggle.setAttribute('aria-label', (video.paused ? 'Play ' : 'Pause ') + name);
    toggle.querySelector('path').setAttribute('d', video.paused
      ? 'M7 5l11 7-11 7Z' : 'M6 5h4v14H6ZM14 5h4v14h-4Z');
  }
  function playOrPause() {
    if (video.paused) video.play().catch(() => { video.controls = true; });
    else video.pause();
  }
  toggle.onclick = video.onclick = playOrPause;
  video.onplay = video.onpause = updateButton;
  video.onloadedmetadata = () => { seek.max = video.duration; };
  video.ontimeupdate = () => {
    seek.value = video.currentTime;
    time.textContent = '0:' + String(Math.floor(video.currentTime)).padStart(2, '0');
    seek.setAttribute('aria-valuetext', time.textContent);
  };
  seek.oninput = () => { video.currentTime = Number(seek.value); };
  if (document.fullscreenEnabled) {
    expand.onclick = () => document.fullscreenElement ? document.exitFullscreen() : player.requestFullscreen();
    player.onfullscreenchange = () => {
      expand.setAttribute('aria-label', document.fullscreenElement ? 'Exit full screen' : 'Full screen');
    };
  } else if (video.webkitEnterFullscreen) {
    expand.onclick = () => video.webkitEnterFullscreen();
  } else {
    expand.hidden = true;
  }
  updateButton();
}

// Ko-fi refused the embedded form in local previews. Use the direct link
// there and as the fallback if the hosted overlay script is unavailable.
function loadSupportWidget() {
  const kofi = document.createElement('script');
  kofi.src = 'https://storage.ko-fi.com/cdn/scripts/overlay-widget.js';
  kofi.onload = () => {
    if (!window.kofiWidgetOverlay) return;
    const colors = getComputedStyle(document.documentElement);
    window.kofiWidgetOverlay.draw('symbioticarc', {
      'type': 'floating-chat',
      'floating-chat.donateButton.text': 'Support me',
      'floating-chat.donateButton.background-color': colors.getPropertyValue('--ivory').trim(),
      'floating-chat.donateButton.text-color': colors.getPropertyValue('--midnight').trim()
    }, 'kofi');
    document.querySelectorAll('#kofi a').forEach(link => {
      link.textContent = 'Open Ko-fi in a new tab';
      link.rel = 'noopener';
    });
    document.querySelectorAll('#kofi iframe').forEach(frame => { frame.title = 'Support me on Ko-fi'; });
  };
  document.head.append(kofi);
}

if (location.protocol !== 'file:' && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
  loadSupportWidget();
}
