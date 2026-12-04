// Event photo gallery (Community & Foundation › Lions Tailgate section): a
// large Swiper photo with prev/next arrows, a "01 / 08" counter and a row
// of thumbnails that jump to their photo. Both lists are Collection Lists of
// the "Event Gallery Photos" collection with the same filter and sort, so
// thumbnail N is slide N. The active thumbnail gets the Designer combo class
// `is-active` (Event Gallery | Thumb › is-active).
// Markup (Webflow):
//   [data-event-gallery]
//     .swiper > .swiper-wrapper > .swiper-slide      (main list)
//     [data-event-gallery-prev] [data-event-gallery-next]
//     [data-event-gallery-counter]
//     [data-event-gallery-thumb]                      (thumbnail items)
// Without this script (the Designer canvas, or the live site before the
// parity release) the first photo shows and the controls do nothing.
// The arrows are wired here, not with Swiper's Navigation module:
// smart-swiper registers that module globally (Swiper.use), and passing it
// again attached a second click handler, so one click moved two photos.
import Swiper from 'swiper';

const pad = (n: number) => String(n).padStart(2, '0');

function onActivate(el: HTMLElement, fn: () => void) {
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  });
}

function initOne(root: HTMLElement) {
  if (root.dataset.eventGalleryInit) return;
  const el = root.querySelector<HTMLElement>('.swiper');
  if (!el) return;
  root.dataset.eventGalleryInit = '1';

  const prev = root.querySelector<HTMLElement>('[data-event-gallery-prev]');
  const next = root.querySelector<HTMLElement>('[data-event-gallery-next]');
  const counter = root.querySelector<HTMLElement>('[data-event-gallery-counter]');
  const thumbs = Array.from(root.querySelectorAll<HTMLElement>('[data-event-gallery-thumb]'));
  const total = el.querySelectorAll('.swiper-slide').length;

  const sync = (index: number) => {
    if (counter) counter.textContent = `${pad(index + 1)} / ${pad(total)}`;
    thumbs.forEach((thumb, i) => {
      const active = i === index;
      thumb.classList.toggle('is-active', active);
      if (active) thumb.setAttribute('aria-current', 'true');
      else thumb.removeAttribute('aria-current');
    });
  };

  // One photo (or none): nothing to navigate.
  if (total < 2) {
    // style.display, not `hidden`: Swiper Nav sets display, which beats it.
    [prev, next].forEach((btn) => btn && (btn.style.display = 'none'));
    sync(0);
    return;
  }

  const swiper = new Swiper(el, {
    slidesPerView: 1,
    spaceBetween: 0,
    speed: 500,
    rewind: true,
    watchOverflow: true,
    navigation: false,
    on: { slideChange: (s) => sync(s.realIndex) },
  });

  for (const [btn, go] of [
    [prev, () => swiper.slidePrev()],
    [next, () => swiper.slideNext()],
  ] as const) {
    if (!btn) continue;
    btn.addEventListener('click', go);
    onActivate(btn, go);
  }

  thumbs.forEach((thumb, i) => {
    thumb.setAttribute('role', 'button');
    thumb.tabIndex = 0;
    thumb.setAttribute('aria-label', `Show photo ${i + 1} of ${total}`);
    thumb.addEventListener('click', () => swiper.slideTo(i));
    onActivate(thumb, () => swiper.slideTo(i));
  });

  sync(swiper.realIndex);
}

export function initEventGallery() {
  document.querySelectorAll<HTMLElement>('[data-event-gallery]').forEach(initOne);
}
