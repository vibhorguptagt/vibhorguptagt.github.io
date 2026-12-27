(() => {
  const versions = [
    {
      label: 'Short & sweet',
      note: 'The essentials.',
      paragraphs: [
        'I’m Vibhor Gupta, a Computer Engineering student at Georgia Tech.',
        'I work on semiconductor devices, firmware, and embedded systems. Currently in device research; previously on the BIOS firmware team at American Megatrends.'
      ]
    },
    {
      label: 'Detailed',
      note: 'What I work on.',
      paragraphs: [
        'I’m Vibhor Gupta, a Computer Engineering student at Georgia Tech interested in the connection between physical hardware and the software that makes it useful.',
        'At the Center for Compound Semiconductors, I characterize ultraviolet avalanche photodiodes and analyze their current–voltage behavior in Python. Previously, I built Python utilities for the BIOS firmware team at American Megatrends, including GUID tools and a Firmware Interface Table decoder.',
        'I also co-build Plantopia, a handheld soil-sensing system, and Tegen, a tool for production test planning. Plantopia won the $10,000 STEMUp Grand Prize.'
      ]
    },
    {
      label: 'Thorough',
      note: 'The work, and the thread connecting it.',
      paragraphs: [
        'I’m Vibhor Gupta, a Computer Engineering student at Georgia Tech. My work spans device measurements, low-level firmware tooling, and embedded prototypes. The common thread is making a system’s behavior easier to inspect, test, and explain.',
        'At Georgia Tech’s Center for Compound Semiconductors, I characterize ultraviolet avalanche photodiodes using a manual probe station and Keithley 4200. I run reverse-bias current–voltage sweeps, analyze leakage current and breakdown behavior in Python, and compare results across devices and test runs.',
        'On the BIOS firmware team at American Megatrends, I built Python tools for GUID conversion and search-and-replacement, and led implementation of a Firmware Interface Table decoder. Testing those tools with firmware engineers gave me experience connecting a software result back to a low-level system.',
        'As a co-founder and product engineer on Plantopia, I helped integrate soil and environmental sensors with a microcontroller and companion interface. I worked on turning raw readings into useful summaries, and our team used field tests and grower feedback to refine the prototype. Plantopia won the $10,000 STEMUp Grand Prize.',
        'I’m also co-building Tegen, a local-first workflow for translating KiCad schematics, BOMs, netlists, and requirements into reviewable test plans and fixture connection maps. Interviews with embedded hardware teams helped shape the project.'
      ]
    },
    {
      label: 'Hard sell',
      note: 'The case for working with me.',
      paragraphs: [
        'I bring hands-on experience across three layers of engineering: semiconductor measurements, BIOS firmware tooling, and embedded product development.',
        'At Georgia Tech, I measure real devices and analyze their behavior. At American Megatrends, I built tools that firmware engineers could inspect and validate. With Plantopia, I helped take sensor readings through hardware, software, and field feedback—and the team won a $10,000 grand prize.',
        'That range is useful when a problem crosses boundaries. I’m comfortable moving between a measurement setup, a Python script, and an embedded design, then documenting what the evidence supports. If your team needs someone who builds, tests, and follows a failure into the details, that’s the work I want to do.'
      ]
    }
  ];

  class AboutProfile extends HTMLElement {
    connectedCallback() {
      if (this.initialized) return;
      this.initialized = true;
      this.innerHTML = `
        <div class="profile-controls">
          <div class="profile-control-heading">
            <label for="profile-depth">Choose the introduction</label>
            <output for="profile-depth" class="profile-mode"></output>
          </div>
          <input id="profile-depth" type="range" min="0" max="3" step="1" value="0"
                 aria-controls="profile-content">
          <div class="profile-stops"></div>
        </div>
        <div class="profile-caption"></div>
        <div id="profile-content" class="profile-content" aria-live="polite" aria-atomic="true"></div>
      `;
      const slider = this.querySelector('input');
      const mode = this.querySelector('output');
      const caption = this.querySelector('.profile-caption');
      const content = this.querySelector('.profile-content');
      const stops = this.querySelector('.profile-stops');
      const buttons = versions.map((version, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = version.label;
        button.addEventListener('click', () => show(index));
        stops.append(button);
        return button;
      });

      function show(index) {
        const version = versions[index];
        slider.value = index;
        slider.setAttribute('aria-valuetext', version.label);
        mode.textContent = version.label;
        caption.textContent = version.note;
        buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
        const paragraphs = version.paragraphs.map((text) => {
          const paragraph = document.createElement('p');
          paragraph.textContent = text;
          return paragraph;
        });
        content.replaceChildren(...paragraphs);
      }

      slider.addEventListener('input', () => show(slider.valueAsNumber));
      show(0);
    }
  }

  customElements.define('about-profile', AboutProfile);
})();
