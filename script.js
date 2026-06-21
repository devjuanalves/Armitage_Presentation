const shell = document.querySelector(".timeline-shell");
const track = document.getElementById("track");
const progress = document.getElementById("progress");
const items = [...document.querySelectorAll(".item")];
const reveals = [...document.querySelectorAll(".reveal")];
const opening = document.querySelector(".signature-intro");
const intro = document.querySelector(".intro");
const sideProjects = document.querySelector(".side-projects");
const sideProjectCards = [...document.querySelectorAll(".side-project")];
const sideProjectsProgress = document.getElementById("side-projects-progress-fill");
const signaturePath = document.getElementById("signature-path");
const signaturePen = document.getElementById("signature-pen");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const clamp = (number, min = 0, max = 1) => Math.min(Math.max(number, min), max);
const easeOutCubic = (value) => 1 - Math.pow(1 - value, 3);

let targetScroll = window.scrollY;
let renderedScroll = targetScroll;
let signatureLength = 0;

const storyIllustrations = [
  `<rect pathLength="1" x="24" y="18" width="112" height="72" rx="8"/><path pathLength="1" d="M58 104h44M80 90v14M38 34h46M38 47h70"/>`,
  `<circle pathLength="1" cx="48" cy="46" r="26"/><rect pathLength="1" x="76" y="22" width="48" height="48" rx="6"/><path pathLength="1" d="M42 96l30-43 30 43z"/>`,
  `<circle pathLength="1" cx="32" cy="60" r="10"/><circle pathLength="1" cx="80" cy="30" r="10"/><circle pathLength="1" cx="128" cy="60" r="10"/><circle pathLength="1" cx="80" cy="94" r="10"/><path pathLength="1" d="M41 54l30-18M89 36l30 18M119 67L89 88M71 88L41 67"/>`,
  `<path pathLength="1" d="M31 91l31-61 22 39 18-26 28 48z"/><circle pathLength="1" cx="112" cy="31" r="13"/><path pathLength="1" d="M26 104h108"/>`,
  `<rect pathLength="1" x="24" y="22" width="112" height="78" rx="8"/><path pathLength="1" d="M24 44h112M43 32h1M55 32h1M67 32h1M45 62h70M45 75h48M45 88h60"/>`,
  `<path pathLength="1" d="M58 28L25 60l33 32M102 28l33 32-33 32M91 18L69 102"/>`,
];

function prepareTimelineIllustrations() {
  const sticky = shell.querySelector(".sticky");
  sticky.insertAdjacentHTML("afterbegin", `<div class="timeline-scanner" aria-hidden="true"><span></span><i></i></div>`);

  items.forEach((item, index) => {
    item.insertAdjacentHTML(
      "beforeend",
      `<span class="story-index">${String(index + 1).padStart(2, "0")}</span><div class="story-visual" aria-hidden="true"><svg viewBox="0 0 160 120">${storyIllustrations[index]}</svg></div>`,
    );
  });
}

function prepareSignature() {
  signatureLength = signaturePath.getTotalLength();
  signaturePath.style.strokeDasharray = `${signatureLength}`;
  signaturePath.style.strokeDashoffset = reduceMotion.matches ? "0" : `${signatureLength}`;
  signaturePen.style.opacity = "0";
}

function updateOpening(scroll) {
  const range = Math.max(opening.offsetHeight - window.innerHeight, 1);
  const openingProgress = clamp(scroll / range);
  const signatureProgress = reduceMotion.matches ? 1 : openingProgress;
  signaturePath.style.strokeDashoffset = `${signatureLength * (1 - signatureProgress)}`;

  if (!reduceMotion.matches && signatureProgress > .002) {
    const point = signaturePath.getPointAtLength(signatureLength * signatureProgress);
    signaturePen.setAttribute("cx", point.x);
    signaturePen.setAttribute("cy", point.y);
  }

  const showPen = !reduceMotion.matches
    && signatureProgress > .002
    && signatureProgress < .998;
  signaturePen.style.opacity = showPen ? "1" : "0";

  document.documentElement.style.setProperty("--signature-glow", signatureProgress.toFixed(4));
  document.documentElement.style.setProperty("--signature-aura-opacity", (.15 + signatureProgress * .7).toFixed(4));
  document.documentElement.style.setProperty("--signature-aura-scale", (.78 + signatureProgress * .22).toFixed(4));

  const copyProgress = clamp((openingProgress - .7) / .22);
  document.documentElement.style.setProperty("--signature-copy", copyProgress.toFixed(4));
  document.documentElement.style.setProperty("--signature-caption-y", `${16 - copyProgress * 16}px`);
  document.documentElement.style.setProperty("--opening-exit", "0");
  document.documentElement.style.setProperty("--opening-exit-y", "0");
  document.documentElement.style.setProperty("--opening-exit-scale", "1");

  const navOpacity = clamp((openingProgress - .82) / .16);
  document.documentElement.style.setProperty("--nav-opacity", navOpacity.toFixed(4));
  document.documentElement.style.setProperty("--nav-y", `${(1 - navOpacity) * -18}px`);
}

function updateReveals(scroll) {
  const viewportBottom = scroll + window.innerHeight;

  reveals.forEach((element) => {
    const start = element.offsetTop + Math.min(element.offsetHeight * .1, 80);
    const revealProgress = easeOutCubic(clamp((viewportBottom - start) / (window.innerHeight * .56)));
    element.style.setProperty("--reveal-progress", revealProgress.toFixed(4));
    element.style.setProperty("--reveal-y", `${(1 - revealProgress) * 54}px`);
    element.style.setProperty("--reveal-scale", (.985 + revealProgress * .015).toFixed(4));
  });

  const hero = document.querySelector(".hero-inner");
  if (hero) {
    const heroStart = opening.offsetHeight - window.innerHeight * .72;
    const heroProgress = easeOutCubic(clamp((scroll - heroStart) / (window.innerHeight * .72)));
    hero.style.setProperty("--hero-opacity", heroProgress.toFixed(4));
    hero.style.setProperty("--hero-y", `${(1 - heroProgress) * 56}px`);
    hero.style.setProperty("--hero-scale", (.96 + heroProgress * .04).toFixed(4));
  }
}

function updateIntro(scroll) {
  if (!intro || window.innerWidth <= 860) return;

  const range = Math.max(intro.offsetHeight - window.innerHeight, 1);
  const introProgress = clamp((scroll - intro.offsetTop) / range);
  intro.style.setProperty("--portrait-y", `${18 - introProgress * 36}px`);
  intro.style.setProperty("--intro-copy-y", `${-12 + introProgress * 24}px`);
}

function updateTimeline(scroll) {
  const start = shell.offsetTop;
  const end = shell.offsetTop + shell.offsetHeight - window.innerHeight;
  const timelineProgress = clamp((scroll - start) / Math.max(end - start, 1));
  const maxX = Math.max(track.scrollWidth - window.innerWidth, 0);

  track.style.transform = `translate3d(${-maxX * timelineProgress}px, 0, 0)`;
  progress.style.width = `${timelineProgress * 100}%`;

  const center = window.innerWidth / 2;
  items.forEach((item) => {
    const rect = item.getBoundingClientRect();
    const distance = Math.abs(center - (rect.left + rect.width / 2));
    const focus = clamp(1 - distance / (rect.width * 1.2));
    item.style.setProperty("--focus", focus.toFixed(4));
    item.style.setProperty("--draw-offset", (1 - focus).toFixed(4));
    item.style.setProperty("--visual-opacity", (.1 + focus * .9).toFixed(4));
    item.style.setProperty("--visual-scale", (.86 + focus * .14).toFixed(4));
    item.style.setProperty("--visual-rotate", `${(1 - focus) * -3}deg`);
    item.style.opacity = `${.22 + focus * .78}`;
    item.style.transform = `translateY(${(1 - focus) * 18}px)`;
    item.classList.toggle("active", focus > .58);
  });
}

function updateSideProjects(scroll) {
  if (!sideProjects || !sideProjectCards.length) return;

  const start = sideProjects.offsetTop;
  const range = Math.max(sideProjects.offsetHeight - window.innerHeight, 1);
  const sectionProgress = clamp((scroll - start) / range);
  const cardPosition = sectionProgress * (sideProjectCards.length - 1);

  sideProjectCards.forEach((card, index) => {
    const distance = Math.abs(cardPosition - index);
    const transitionRadius = .50;
    const focus = easeOutCubic(clamp(1 - distance / transitionRadius));
    const direction = index - cardPosition;
    const translateX = direction * Math.min(window.innerWidth * .12, 130);
    const translateY = (1 - focus) * 24;
    const scale = .94 + focus * .06;

    card.style.opacity = focus.toFixed(4);
    card.style.transform = `translate(calc(-50% + ${translateX}px), calc(-50% + ${translateY}px)) scale(${scale})`;
    card.style.setProperty("--side-draw", (1 - focus).toFixed(4));
  });

  sideProjectsProgress.style.width = `${sectionProgress * 100}%`;
}

function render() {
  targetScroll = window.scrollY;
  renderedScroll = reduceMotion.matches
    ? targetScroll
    : renderedScroll + (targetScroll - renderedScroll) * .095;

  updateOpening(renderedScroll);
  updateReveals(renderedScroll);
  updateIntro(renderedScroll);
  updateTimeline(renderedScroll);
  updateSideProjects(renderedScroll);
  requestAnimationFrame(render);
}

reduceMotion.addEventListener("change", () => window.location.reload());
window.addEventListener("load", () => {
  prepareSignature();
  prepareTimelineIllustrations();
  document.body.classList.add("is-ready");
  requestAnimationFrame(render);
});
