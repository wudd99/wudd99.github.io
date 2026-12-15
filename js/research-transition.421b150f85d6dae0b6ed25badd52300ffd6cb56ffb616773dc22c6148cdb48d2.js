(() => {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger || typeof isingDegreeGeometry === 'undefined') return;

  const section = document.querySelector('#connectivity');
  const runway = section.querySelector('.story-runway');
  const screen = runway.querySelector('.story-screen');
  const canvas = runway.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const header = document.querySelector('.site-header');
  const count = runway.querySelector('.story-number');
  const beats = [...runway.querySelectorAll('.story-beat')];
  const meter = runway.querySelector('.story-track-line i');
  const media = gsap.matchMedia();
  let photos;
  let initialHash = location.hash;
  const cobiChapter = document.querySelector('#cobi');

  function loadPhotos() {
    return Promise.all(['#m-zephyr .die img', '#cobi .die img'].map(async (selector) => {
      const image = new Image();
      image.src = document.querySelector(selector).src;
      await image.decode();
      return image;
    }));
  }

  media.add('(min-width: 340px) and (min-height: 590px) and (prefers-reduced-motion: no-preference)', (context) => {
    let cancelled = false;
    let tween;
    photos ??= loadPhotos();
    photos.then(context.add(null, (images) => {
      if (cancelled) return;
      const render = createScene(images);
      const state = { progress: 0 };
      const setHeader = () => runway.style.setProperty('--story-header', `${header.offsetHeight}px`);
      const previousChapterTop = cobiChapter.getBoundingClientRect().top;
      const target = document.getElementById(initialHash.slice(1));
      const openAfterScene = target && initialHash === location.hash &&
        (section.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING);
      initialHash = '';
      setHeader();
      runway.hidden = false;
      section.classList.add('has-story');
      render(0);
      tween = gsap.to(state, {
        progress: 1,
        ease: 'none',
        onUpdate: () => render(state.progress),
        scrollTrigger: {
          trigger: runway,
          start: () => `top top+=${header.offsetHeight}`,
          end: () => `bottom top+=${header.offsetHeight + screen.offsetHeight}`,
          onRefreshInit: setHeader,
          onRefresh: () => render(state.progress),
          scrub: .22,
        },
      });
      ScrollTrigger.refresh();
      // Loading the scene adds scroll distance before COBI. Keep following anchors in view.
      if (openAfterScene) {
        target.scrollIntoView({ behavior: 'instant' });
      } else if (previousChapterTop < innerHeight) {
        scrollBy({ top: cobiChapter.getBoundingClientRect().top - previousChapterTop, behavior: 'instant' });
      }
    })).catch(() => {
      if (!cancelled) {
        photos = null;
        reset();
      }
    });

    function reset() {
      tween?.scrollTrigger?.kill();
      tween?.kill();
      runway.hidden = true;
      section.classList.remove('has-story');
      runway.style.removeProperty('--story-header');
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
    return () => {
      cancelled = true;
      reset();
    };
  });

  function createScene(images) {
    const width = 760;
    const height = 520;
    const xCenter = width / 2;
    const yCenter = height / 2;
    const pixelScale = Math.min(devicePixelRatio || 1, 2);
    const phone = window.matchMedia('(max-width: 740px)');
    let phoneLayout;
    let field;
    const { center, zephyrGroups, cobi } = isingDegreeGeometry;
    const zephyr = zephyrGroups.flatMap((group) => group.points);
    const newLinks = cobi.slice(zephyr.length);
    const colorAt = gsap.utils.interpolate('#ff6938', '#eaf53d');
    const dots = new Path2D();
    let displayedCount;
    const captionStarts = [0, .285, .49, .785];
    for (let y = 28; y < height; y += 17) {
      for (let x = 23; x < width; x += 17) {
        if (Math.hypot((x - xCenter) * .75, y - yCenter) < 265) dots.rect(x, y, 1.05, 1.05);
      }
    }
    function sizeArt() {
      phoneLayout = phone.matches;
      const crop = phoneLayout ? 60 : 0;
      canvas.width = (width - 2 * crop) * pixelScale;
      canvas.height = height * pixelScale;
      ctx.setTransform(pixelScale, 0, 0, pixelScale, -crop * pixelScale, 0);
      field = ctx.createRadialGradient(xCenter, yCenter, 25, xCenter, yCenter, 353);
      field.addColorStop(0, '#29291eb3');
      field.addColorStop(.67, '#1c1d17a6');
      field.addColorStop(1, '#14151300');
    }

    function between(from, to, value) {
      return from + (to - from) * value;
    }

    function ramp(value, start, end) {
      const fraction = gsap.utils.clamp(0, 1, (value - start) / (end - start));
      return fraction * fraction * (3 - 2 * fraction);
    }

    function polyline(points) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points.slice(1)) ctx.lineTo(...point);
    }

    function outline(w, h, corner) {
      polyline([[-w, -h + corner], [-w + corner, -h], [w - corner, -h], [w, -h + corner],
        [w, h - corner], [w - corner, h], [-w + corner, h], [-w, h - corner]]);
      ctx.closePath();
    }

    function board(accent, progress, diagram) {
      ctx.fillStyle = field;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#c6c2a9';
      ctx.globalAlpha = .16;
      ctx.fill(dots);

      for (const side of [-1, 1]) {
        for (let i = 0; i < 15; i += 1) {
          const y = 62 + i * 28;
          const lean = i < 7 ? -1 : 1;
          const shift = Math.sin(progress * 2.5 + i * .16) * (8 + 15 * diagram);
          const outer = xCenter + side * (347 - (i % 4) * 15);
          const inner = xCenter + side * (148 + (i % 3) * 13 + 93 * diagram);
          const turn = outer - side * (36 + (i % 5) * 12);
          const points = [[outer, y + shift], [turn, y + shift], [turn - side * 34, y + shift - lean * 34],
            [inner, y + shift - lean * 34]];
          ctx.strokeStyle = accent;
          ctx.lineWidth = i % 5 === 0 ? 1.3 : .72;
          ctx.globalAlpha = (i % 5 === 0 ? .42 : .19) * (1 - .68 * diagram);
          polyline(points);
          ctx.stroke();
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(outer, y + shift, i % 5 === 0 ? 2.2 : 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    function die(image, accent, reveal, opacity, direction) {
      if (opacity <= .002) return;
      const w = 117;
      const h = 187;
      const inset = 12;
      const imageHeight = (h - inset) * 2;
      const imageWidth = imageHeight * image.naturalWidth / image.naturalHeight;
      const scan = between(-h - 5, h + 5, reveal);

      ctx.save();
      ctx.translate(xCenter, yCenter + 5);
      ctx.rotate(direction * (.116 - .085 * (1 - opacity)));
      ctx.transform(1, 0, direction * .13 * opacity, 1, 0, 0);
      const zoom = (phoneLayout ? 1.1 : 1) * (.92 + opacity * .08);
      ctx.scale(zoom, zoom);
      ctx.globalAlpha = opacity;

      ctx.save();
      ctx.translate(13, 18);
      ctx.shadowColor = '#080905';
      ctx.shadowBlur = 27;
      outline(w + 3, h + 3, 17);
      ctx.fillStyle = '#0b0c08';
      ctx.fill();
      ctx.restore();

      const metal = ctx.createLinearGradient(-w, -h, w, h);
      metal.addColorStop(0, '#535143');
      metal.addColorStop(.37, '#22231a');
      metal.addColorStop(.78, '#373729');
      metal.addColorStop(1, '#12130c');
      outline(w, h, 17);
      ctx.fillStyle = metal;
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.45;
      ctx.stroke();
      outline(w - 7, h - 7, 11);
      ctx.strokeStyle = '#a7a284';
      ctx.lineWidth = .62;
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.rect(-imageWidth / 2, -imageHeight / 2, imageWidth, imageHeight);
      ctx.clip();
      ctx.fillStyle = '#27281d';
      ctx.fillRect(-w, -h, w * 2, h * 2);
      ctx.strokeStyle = accent;
      ctx.globalAlpha = .26 * opacity;
      ctx.lineWidth = .8;
      for (let y = -h; y < h; y += 9) {
        polyline([[-w, y], [w, y]]);
        ctx.stroke();
      }
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      ctx.rect(-w, -h, 2 * w, scan + h);
      ctx.clip();
      ctx.drawImage(image, -imageWidth / 2, -imageHeight / 2, imageWidth, imageHeight);
      ctx.restore();

      ctx.fillStyle = accent;
      ctx.globalAlpha = opacity * .72;
      for (const side of [-1, 1]) {
        for (let i = -4; i <= 4; i += 1) ctx.fillRect(side * (w - 9) - 1.5, i * 13 - 2, 3, 5);
        for (let i = -4; i <= 4; i += 1) ctx.fillRect(i * 13 - 2, side * (h - 9) - 1.5, 5, 3);
      }
      if (reveal > 0 && reveal < 1) {
        const light = ctx.createLinearGradient(0, scan - 42, 0, scan);
        light.addColorStop(0, '#fff0db00');
        light.addColorStop(1, '#fff0db61');
        ctx.globalAlpha = opacity * .66;
        ctx.fillStyle = light;
        ctx.fillRect(-w + 7, scan - 42, 2 * w - 14, 42);
        ctx.globalAlpha = opacity;
        ctx.fillStyle = accent;
        ctx.fillRect(-w - 13, scan, 2 * w + 26, 1.6);
      }
      ctx.restore();
    }

    function diagram(accent, opacity, progress, morph) {
      if (opacity <= .002) return zephyr.length;
      ctx.save();
      ctx.translate(xCenter, yCenter);
      ctx.scale(1.05, 1.05);
      ctx.translate(-center[0], -center[1]);
      ctx.strokeStyle = accent;
      ctx.fillStyle = accent;
      ctx.lineWidth = 1.35;

      function link(point, length, intensity) {
        const end = [between(center[0], point[0], length), between(center[1], point[1], length)];
        ctx.globalAlpha = opacity * .62 * intensity;
        polyline([center, end]);
        ctx.stroke();
        ctx.globalAlpha = opacity * intensity;
        ctx.beginPath();
        ctx.arc(...end, 3.45, 0, Math.PI * 2);
        ctx.fill();
      }

      const growth = ramp(progress, .17, .31);
      zephyr.forEach(([x, y], i) => {
        const [targetX, targetY] = cobi[i];
        link([between(x, targetX, morph), between(y, targetY, morph)], growth, 1);
      });
      let total = zephyr.length;
      newLinks.forEach((point, i) => {
        const delay = .015 * i;
        const length = ramp(morph, delay, delay + .46);
        if (length > 0) link(point, length, Math.min(1, length * 3));
        if (length >= .82) total += 1;
      });

      ctx.globalAlpha = opacity;
      ctx.fillStyle = '#141513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(...center, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(...center, 4.5, 0, Math.PI * 2);
      ctx.fill();

      const labelOpacity = ramp(progress, .26, .32) * (1 - ramp(progress, .405, .47));
      if (labelOpacity > .005) {
        ctx.globalAlpha = opacity * labelOpacity;
        ctx.fillStyle = '#f4f0e7';
        ctx.font = '700 21px Lato, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const group of zephyrGroups) {
          const [x, y] = group.labelPosition;
          ctx.fillText(group.label, x, y);
        }
      }

      ctx.restore();
      return total;
    }

    return (progress) => {
      if (phoneLayout !== phone.matches) sizeArt();
      const extract = ramp(progress, .105, .34);
      const morph = ramp(progress, .405, .71);
      const collapse = ramp(progress, .77, .975);
      const opacity = ramp(progress, .165, .31) * (1 - ramp(progress, .79, .92));
      const accent = colorAt(morph);

      ctx.clearRect(0, 0, width, height);
      board(accent, progress, opacity);
      die(images[0], '#ff6938', 1 - extract, 1 - ramp(progress, .17, .325), 1);
      const linked = diagram(accent, opacity, progress, morph);
      die(images[1], '#eaf53d', ramp(progress, .825, .985), collapse, -1);

      const value = progress >= .71 ? cobi.length : linked;
      if (value !== displayedCount) {
        count.textContent = value;
        displayedCount = value;
      }
      // Swap captions at a visual milestone and keep a full reading state throughout the scrub.
      const activeBeat = captionStarts.findLastIndex((start) => progress >= start);
      const beatStart = captionStarts[activeBeat];
      const offset = activeBeat === 0 ? 0 : 7 * (1 - ramp(progress, beatStart, beatStart + .035));
      beats.forEach((beat, index) => {
        beat.style.opacity = index === activeBeat ? '1' : '0';
      });
      beats[activeBeat].style.transform = `translateY(${offset}px)`;
      meter.style.transform = `scaleX(${progress})`;
      screen.style.setProperty('--scene', accent);
    };
  }
})();
