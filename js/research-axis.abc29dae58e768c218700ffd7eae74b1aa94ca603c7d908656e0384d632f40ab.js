function animateResearchAxis() {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  const axis = document.querySelector('.research-axis');
  const spine = axis.querySelector('.axis-spine');
  const cobiYear = document.querySelector('#cobi .axis-node');
  const nowMarker = document.querySelector('#now .now-marker');
  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const updateRail = () => {
      const rail = spine.getBoundingClientRect();
      const marker = nowMarker.getBoundingClientRect();
      const end = marker.top + marker.height / 2;
      const cobiStart = cobiYear.getBoundingClientRect().top - rail.top;
      axis.style.setProperty('--axis-tail', `${rail.bottom - end}px`);
      axis.style.setProperty('--cobi-stop', `${cobiStart / (end - rail.top) * 100}%`);
    };
    const updateMarker = ({ progress }) => axis.classList.toggle('now-reached', progress === 1);
    axis.classList.add('has-motion');
    updateRail();

    gsap.to('.axis-fill', {
      clipPath: 'inset(0 0 0%)',
      ease: 'none',
      scrollTrigger: {
        trigger: spine,
        start: 'top 54%',
        endTrigger: nowMarker,
        end: 'clamp(center 64%)',
        scrub: true,
        onRefreshInit: updateRail,
        onRefresh: updateMarker,
        onUpdate: updateMarker,
      },
    });

    return () => {
      axis.classList.remove('has-motion', 'now-reached');
      axis.style.removeProperty('--axis-tail');
      axis.style.removeProperty('--cobi-stop');
    };
  });
}

animateResearchAxis();
