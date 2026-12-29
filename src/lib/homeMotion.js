import { useLayoutEffect } from 'preact/hooks';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export function useHomeMotion(isHome) {
  useLayoutEffect(() => {
    if (!isHome) return;
    const root = document.querySelector('.memorial-page');
    if (!root) return;
    const media = gsap.matchMedia();
    media.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        mobile: '(max-width: 700px)',
        desktop: '(min-width: 701px)',
      },
      (match) => {
        if (!match.conditions.motion) return;
        const splits = [];
        const context = gsap.context(() => {
          const mobile = match.conditions.mobile;
          if (mobile) {
            const title = SplitText.create('#memorial-title', { type: 'chars', aria: 'auto' });
            splits.push(title);
            gsap.from(title.chars, { opacity: 0, duration: 0.01, stagger: 0.035, ease: 'none' });
            const reveal = (targets, trigger, side = -1) => {
              gsap
                .timeline({
                  scrollTrigger: {
                    trigger,
                    start: 'top 96%',
                    end: 'bottom 3%',
                    scrub: 0.25,
                  },
                })
                .fromTo(
                  targets,
                  { opacity: 0, x: side * 24, y: 8 },
                  {
                    opacity: 1,
                    x: 0,
                    y: 0,
                    stagger: 0.025,
                    duration: 0.16,
                    ease: 'power2.out',
                  },
                  0,
                )
                .to(
                  targets,
                  {
                    opacity: 0,
                    x: side * 24,
                    y: 8,
                    stagger: 0.015,
                    duration: 0.1,
                    ease: 'power1.in',
                  },
                  0.9,
                );
            };
            root.querySelectorAll('.hero-panel__copy').forEach((copy) => {
              gsap.from(
                copy.querySelectorAll(
                  '.overline, .hero-panel__intro, .hero-panel__nee, .hero-panel__lead, .hero-panel__actions',
                ),
                {
                  opacity: 0,
                  x: -18,
                  stagger: 0.06,
                  duration: 0.5,
                  ease: 'power2.out',
                },
              );
            });
            const portrait = root.querySelector('.hero-portrait');
            if (portrait) {
              gsap
                .timeline({
                  scrollTrigger: {
                    trigger: portrait,
                    start: 'top 92%',
                    end: 'bottom top',
                    scrub: 0.6,
                  },
                })
                .fromTo(
                  portrait,
                  {
                    opacity: 0.35,
                    x: 80,
                    y: 12,
                    rotation: 4,
                    rotationY: -12,
                    transformPerspective: 1000,
                    transformOrigin: '50% 60%',
                    scale: 0.92,
                  },
                  {
                    opacity: 1,
                    x: 0,
                    y: 0,
                    rotation: 0,
                    rotationY: 0,
                    scale: 1,
                    duration: 0.4,
                    ease: 'power1.out',
                  },
                )
                .to(
                  portrait,
                  {
                    opacity: 0.15,
                    x: 80,
                    y: 12,
                    rotation: 6,
                    rotationY: 12,
                    duration: 0.25,
                    ease: 'power1.in',
                  },
                  0.75,
                );
            }
            root
              .querySelectorAll('.story-section, .programme-section, .candle-section, .tributes')
              .forEach((section) => {
                const heading = section.querySelector('h2');
                if (heading) reveal(heading, heading);
                section
                  .querySelectorAll(
                    '.section-index, .chapter-label, .programme-section__note, .story-section__body > *, .candle-copy > p, .candle-copy > a, .tribute-card',
                  )
                  .forEach((item) => reveal(item, item, item.matches('.tribute-card') ? 1 : -1));
              });
            root.querySelectorAll('.programme-item').forEach((row) => {
              reveal(row.children, row);
              gsap.fromTo(
                row,
                { '--rule-scale': 0 },
                {
                  '--rule-scale': 1,
                  ease: 'none',
                  scrollTrigger: { trigger: row, start: 'top 96%', end: 'top 80%', scrub: 0.25 },
                },
              );
            });
            return;
          }
          const travel = mobile ? 65 : 200;
          const hero = root.querySelector('.hero-panel');
          const sideOf = (element) => {
            const bounds = element.getBoundingClientRect();
            return bounds.left + bounds.width / 2 > window.innerWidth / 2 + 20 ? 1 : -1;
          };
          const title = SplitText.create('#memorial-title', { type: 'chars', aria: 'auto' });
          splits.push(title);
          const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
          intro.from('.hero-panel__intro, .hero-panel__copy > .overline', {
            opacity: 0,
            x: -35,
            stagger: 0.06,
            duration: 0.5,
          });
          // Reveal glyphs in place: a deliberate typing rhythm without bouncing letters.
          intro.from(title.chars, { opacity: 0, duration: 0.01, stagger: 0.035, ease: 'none' }, 0);
          gsap.set('.hero-portrait__image', {
            transformPerspective: 1200,
            transformOrigin: '50% 60%',
            force3D: true,
          });
          intro.fromTo(
            '.hero-portrait__image',
            { opacity: 0, x: 100, y: 25, rotation: 5, rotationY: -14, scale: 0.94 },
            {
              opacity: 1,
              x: 0,
              y: 0,
              rotation: 0,
              rotationY: 0,
              scale: 1,
              duration: 1.8,
              ease: 'power2.out',
              force3D: true,
            },
            0.2,
          );
          intro.from(
            '.hero-panel__nee, .hero-panel__lead, .hero-panel__actions, .hero-panel__date',
            {
              opacity: 0,
              x: -35,
              stagger: 0.06,
              duration: 0.5,
            },
            0,
          );
          gsap
            .timeline({
              scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1.2 },
            })
            .to('.hero-panel__copy', { x: -travel * 0.5, y: -60, opacity: 0, ease: 'none' }, 0.2)
            .to(
              '.hero-portrait',
              {
                x: travel * 0.45,
                y: 45,
                rotation: 5,
                rotationY: 10,
                transformPerspective: 1200,
                opacity: 0.15,
                ease: 'power1.inOut',
              },
              0.2,
            );

          const exit = (targets, trigger, values) =>
            gsap.to(targets, {
              ...values,
              opacity: 0,
              ease: 'power2.inOut',
              immediateRender: false,
              scrollTrigger: { trigger, start: 'bottom 24%', end: 'bottom top', scrub: 1.1 },
            });
          const assemble = (section, selector) => {
            section.querySelectorAll(selector).forEach((item, index) => {
              const side = sideOf(item);
              gsap
                .timeline({
                  scrollTrigger: {
                    trigger: item,
                    start: 'top 100%',
                    end: 'bottom top',
                    scrub: 1.1,
                  },
                })
                .fromTo(
                  item,
                  { x: side * travel * 0.6, y: 35, opacity: 0 },
                  { x: 0, y: 0, opacity: 1, duration: 0.25, ease: 'power3.out' },
                  Math.min(index * 0.035, 0.12),
                )
                .to(
                  item,
                  {
                    x: side * travel * 0.6,
                    y: 35,
                    opacity: 0,
                    duration: 0.18,
                    ease: 'power2.inOut',
                  },
                  0.82,
                );
            });
          };
          root
            .querySelectorAll('.story-section, .programme-section, .candle-section, .tributes')
            .forEach((section) => {
              const heading = section.querySelector('h2');
              if (heading) {
                const split = SplitText.create(heading, { type: 'words', aria: 'auto' });
                splits.push(split);
                exit(split.words, heading, { x: sideOf(heading) * 55, stagger: 0.04 });
                gsap.from(split.words, {
                  x: sideOf(heading) * 55,
                  opacity: 0,
                  stagger: 0.16,
                  ease: 'power3.out',
                  scrollTrigger: { trigger: heading, start: 'top 94%', end: 'top 42%', scrub: 1 },
                });
              }
              const index = section.querySelector('.section-index, .chapter-label');
              if (index) {
                exit(index, index, { x: sideOf(index) * travel * 0.5 });
                gsap.from(index, {
                  x: sideOf(index) * travel * 0.5,
                  opacity: 0,
                  ease: 'power3.out',
                  scrollTrigger: { trigger: section, start: 'top 95%', end: 'top 50%', scrub: 1 },
                });
              }
            });
          const story = root.querySelector('.story-section');
          if (story) {
            assemble(story, '.story-section__body > *');
          }
          root.querySelectorAll('.programme-item').forEach((row) => {
            exit(row.querySelector('.programme-item__number'), row, { x: -travel * 0.5 });
            exit(row.querySelector('.programme-item__date'), row, { x: -travel });
            exit(row.querySelector('.programme-item__detail'), row, {
              x: sideOf(row.querySelector('.programme-item__detail')) * travel,
              y: 25,
            });
            gsap.to(row, {
              '--rule-scale': 0,
              ease: 'power2.inOut',
              scrollTrigger: { trigger: row, start: 'bottom 24%', end: 'bottom top', scrub: 1.1 },
            });
            const timeline = gsap.timeline({
              scrollTrigger: { trigger: row, start: 'top 96%', end: 'top 42%', scrub: 1 },
              defaults: { ease: 'power3.out' },
            });
            timeline
              .fromTo(row, { '--rule-scale': 0 }, { '--rule-scale': 1, duration: 1 }, 0)
              .from(
                row.querySelector('.programme-item__number'),
                { x: -travel * 0.5, opacity: 0, duration: 0.6 },
                0,
              )
              .from(
                row.querySelector('.programme-item__date'),
                {
                  x: -travel,
                  opacity: 0,
                  duration: 1,
                },
                0.15,
              )
              .from(
                row.querySelector('.programme-item__detail'),
                {
                  x: sideOf(row.querySelector('.programme-item__detail')) * travel,
                  opacity: 0,
                  y: 25,

                  duration: 1,
                },
                0.3,
              );
          });
          const note = root.querySelector('.programme-section__note');
          if (note) {
            exit(note, note, { x: travel });
            gsap.from(note, {
              x: travel,
              opacity: 0,
              scrollTrigger: { trigger: note, start: 'top 95%', end: 'top 42%', scrub: 1.2 },
            });
          }
          // Only animate the copy; transformed ancestors would constrain the full-screen form.
          const candle = root.querySelector('.candle-section');
          if (candle) assemble(candle, '.candle-copy > p, .candle-copy > a');
          const tributeGrid = root.querySelector('.tribute-grid');
          if (tributeGrid) assemble(tributeGrid, '.tribute-card');
        }, root);
        let active = true;
        document.fonts?.ready.then(() => {
          if (active) ScrollTrigger.refresh();
        });
        return () => {
          active = false;
          context.revert();
          splits.forEach((split) => split.revert());
        };
      },
    );
    return () => media.revert();
  }, [isHome]);
}
