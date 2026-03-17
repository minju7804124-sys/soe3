const config = window.SOE_CONFIG || { globalYoutube: "https://www.youtube.com/", links: {} };

const sections = Array.from(document.querySelectorAll('.portfolio-page'));
const videos = Array.from(document.querySelectorAll('.managed-video'));
const navLinks = Array.from(document.querySelectorAll('.main-nav a'));

function updateHotspots(){
  document.querySelectorAll('.hotspot-link').forEach((link) => {
    const key = link.dataset.linkKey;
    link.href = (config.links && config.links[key]) || config.globalYoutube || 'https://www.youtube.com/';
  });
}

updateHotspots();

const seen = new WeakSet();

function activateNav(id){
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
}

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    activateNav(entry.target.id);
  });
}, { threshold: 0.55 });

sections.forEach(section => sectionObserver.observe(section));

const videoObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const video = entry.target;
    const shell = video.closest('.page-shell');
    if (!shell) return;

    if (entry.isIntersecting) {
      if (!seen.has(video) && !shell.classList.contains('ended')) {
        try { video.currentTime = 0; } catch(e) {}
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        seen.add(video);
      }
    } else {
      video.pause();
    }
  });
}, { threshold: 0.65 });

videos.forEach((video) => {
  const shell = video.closest('.page-shell');
  if (!shell) return;
  video.addEventListener('ended', () => {
    shell.classList.add('ended');
    video.pause();
  });
  videoObserver.observe(video);
});