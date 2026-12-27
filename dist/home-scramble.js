// Match the reference's character range and reveal cadence.
const activeScrambles = new Map();

function scrambleText(roots) {
  return new Promise((resolve) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    resolve();
    return;
  }

  const runs = [];
  const random = (low, high) => Math.floor(Math.random() * (high - low + 1)) + low;
  for (const root of roots) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.data.trim()) continue;
      const original = node.data;
      const shell = document.createElement('span');
      shell.className = 'home-scramble';
      const reserved = document.createElement('span');
      reserved.className = 'home-scramble-original';
      reserved.textContent = original;
      const animated = document.createElement('span');
      animated.className = 'home-scramble-letters';
      animated.setAttribute('aria-hidden', 'true');
      shell.append(reserved, animated);
      node.replaceWith(shell);
      runs.push({ node, shell, animated, original, cells: [], cursor: 0, done: false });
    }
  }

  let finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    for (const root of roots) {
      if (activeScrambles.get(root) === finish) activeScrambles.delete(root);
    }
    clearTimeout(fallback);
    cancelAnimationFrame(frame);
    window.removeEventListener('pagehide', finish);
    for (const run of runs) {
      if (run.shell.isConnected) run.shell.replaceWith(run.node);
    }
    resolve();
  }

  if (!runs.length) {
    resolve();
    return;
  }
  let fallback;
  const start = performance.now();
  let last = 0;
  let frame;
  function tick(now) {
    if (now - start > 2600) {
      finish();
      return;
    }
    if (now - last >= 1000 / (60 * .8)) {
      last = now;
      for (const run of runs) {
        if (run.done) continue;
        const { original, cells } = run;
        // step 2.3 in the reference's integer loop reveals three positions per tick.
        for (let step = 0; step < 3 && run.cursor < original.length; step += 1) {
          const index = run.cursor++;
          cells[index] = original[index] === ' ' ? ' ' : random(0, 10) >= 2 ? 10 + random(0, 5) : 0;
        }
        while (cells.length < Math.min(original.length, run.cursor + 3)) cells.push(null);
        let text = '';
        for (let index = 0; index < cells.length; index += 1) {
          if (original[index] === ' ') {
            text += ' ';
          } else if (typeof cells[index] === 'number' && cells[index] > 0) {
            text += String.fromCharCode(random(65, 125));
            cells[index] -= 1;
          } else if (index < run.cursor) {
            text += original[index];
          }
        }
        run.animated.textContent = text;
        run.done = text === original;
        if (run.done) run.shell.replaceWith(run.node);
      }
      if (runs.every((run) => run.done)) {
        finish();
        return;
      }
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  // Complete even if a background browser pauses animation frames.
  fallback = setTimeout(() => {
    cancelAnimationFrame(frame);
    finish();
  }, 2700);
  for (const root of roots) activeScrambles.set(root, finish);
  window.addEventListener('pagehide', finish, { once: true });
  });
}

window.homeRevealDone = scrambleText(
  [...document.querySelectorAll('.home-nav a, .home-section p')]
);

window.homeRevealDone.then(() => {
  function replay(event) {
    const link = event.target.closest('a');
    if (!link || link.closest('dialog') || !link.closest('header, main, footer')) return;
    if (event.relatedTarget instanceof Node && link.contains(event.relatedTarget)) return;
    if (activeScrambles.has(link)) return;
    scrambleText([link]);
  }
  document.addEventListener('pointerover', replay);
  document.addEventListener('focusin', replay);
});

// Restore React-owned text nodes before navigation or editor interaction.
document.addEventListener('click', () => {
  for (const finish of new Set(activeScrambles.values())) finish();
}, true);
