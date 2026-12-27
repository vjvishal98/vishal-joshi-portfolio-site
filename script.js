const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));
document.getElementById('year').textContent=new Date().getFullYear();

// Preserve the original profile image when available; otherwise use a local fallback.
const portrait = document.querySelector('.portrait');
if (portrait) {
  const recoverPortrait = () => {
    if (!portrait.dataset.retried) {
      portrait.dataset.retried = 'true';
      portrait.src = portrait.dataset.remote;
    } else if (!portrait.src.endsWith('profile-fallback.svg')) {
      portrait.src = 'assets/profile-fallback.svg';
      portrait.alt = 'Vishal Joshi initials';
    }
  };
  portrait.addEventListener('error', recoverPortrait);
  if (portrait.complete && portrait.naturalWidth === 0) recoverPortrait();
}

if (navigator.pdfViewerEnabled && window.matchMedia('(min-width: 701px)').matches) {
  const pdf = document.getElementById('resume-embed');
  document.querySelector('.resume-snapshot').replaceWith(pdf.content);
  pdf.remove();
}
