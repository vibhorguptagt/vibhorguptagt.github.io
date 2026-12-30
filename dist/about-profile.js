(() => {
  const sentences = [
    'I’m Vibhor Gupta, a Computer Engineering student at Georgia Tech.',
    'I work on semiconductor devices, firmware, and embedded systems.',
    'In the lab, I characterize ultraviolet avalanche photodiodes and analyze I–V sweeps in Python.',
    'Previously, I built GUID tools and led a Firmware Interface Table decoder at American Megatrends.',
    'I co-build Plantopia, a soil-sensing system that won the $10,000 STEMUp Grand Prize.',
    'I’m also building Tegen, a tool for turning hardware designs into production test plans.',
    'I build, test, and follow the evidence to understand what a system is doing.'
  ];
  const base = sentences.slice(0, 2).join(' ');
  const extra = sentences.slice(2).join(' ').split(' ');

  class AboutProfile extends HTMLElement {
    connectedCallback() {
      if (this.initialized) return;
      this.initialized = true;
      this.innerHTML = `
        <div class="profile-stage">
          <div class="profile-reading"></div>
          <div class="profile-measure" aria-hidden="true"></div>
        </div>
        <div class="profile-actions"><a href="/portfolio/">selected work ↗</a><a href="/assets/Gupta_Resume_1100.pdf">cv ↗</a></div>
        <input id="profile-depth" type="range" min="0" max="100" step="0.1" value="0"
          aria-label="About me detail level" aria-controls="profile-reading" aria-valuetext="Brief introduction">
      `;
      const stage = this.querySelector('.profile-stage');
      const reading = this.querySelector('.profile-reading');
      reading.id = 'profile-reading';
      const measure = this.querySelector('.profile-measure');
      measure.textContent = base + ' ' + extra.join(' ');
      const slider = this.querySelector('input');
      let position = 0;
      let target = 0;
      let frame;
      let announcement;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');

      function render() {
        const count = position / 100 * extra.length;
        const words = [document.createTextNode(base)];
        extra.slice(0, Math.ceil(count)).forEach((word, index) => {
          const span = document.createElement('span');
          span.textContent = ' ' + word;
          span.style.opacity = Math.min(1, Math.max(0, count - index));
          words.push(span);
        });
        reading.replaceChildren(...words);
      }

      function tick() {
        position += (target - position) * .24;
        if (Math.abs(target - position) < .04) position = target;
        render();
        frame = position === target ? undefined : requestAnimationFrame(tick);
      }

      function fit() {
        let size = 14;
        stage.style.setProperty('--profile-size', size + 'px');
        while (measure.scrollHeight > stage.clientHeight && size > 9) {
          size -= .25;
          stage.style.setProperty('--profile-size', size + 'px');
        }
      }

      slider.addEventListener('input', () => {
        target = slider.valueAsNumber;
        slider.setAttribute('aria-valuetext', target < 1 ? 'Brief introduction' : target > 99 ? 'Full profile' : Math.round(target) + '% detail');
        clearTimeout(announcement);
        if (reduced.matches) {
          cancelAnimationFrame(frame);
          position = target;
          render();
        } else if (frame === undefined) {
          frame = requestAnimationFrame(tick);
        }
        announcement = setTimeout(() => {
          reading.setAttribute('aria-label', reading.textContent);
        }, 200);
      });
      this.observer = new ResizeObserver(fit);
      this.observer.observe(stage);
      render();
      fit();
      this.cleanup = () => {
        cancelAnimationFrame(frame);
        clearTimeout(announcement);
        this.observer.disconnect();
      };
    }

    disconnectedCallback() {
      this.cleanup?.();
      this.initialized = false;
    }
  }
  customElements.define('about-profile', AboutProfile);
})();
