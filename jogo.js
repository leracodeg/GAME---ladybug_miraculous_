(() => {
  'use strict';

  const arena = document.getElementById('arena');
  if (!arena) return;

  const scoreEl = document.getElementById('pontuacao');
  const timeEl = document.getElementById('cronometro');
  const livesEl = document.getElementById('vidas');
  const layer = document.getElementById('alvo-layer');

  const difficulty = new URLSearchParams(location.search).toString().replace(/^.*=/, '') || 'normal';
  const settings = {
    normal: { interval: 1250, lifeTime: 1900 },
    dificil: { interval: 900, lifeTime: 1450 },
    heroico: { interval: 650, lifeTime: 1050 }
  }[decodeURIComponent(difficulty)] || { interval: 1250, lifeTime: 1900 };

  let score = 0;
  let lives = 3;
  let seconds = 60;
  let activeTarget = null;
  let spawnTimer = null;
  let clockTimer = null;
  let targetTimer = null;
  let ended = false;

  const villains = [
    { face: '🦹', name: 'Vilão', points: 10, special: false },
    { face: '👿', name: 'Akumatizado', points: 10, special: false },
    { face: '🧙', name: 'Mestre do mal', points: 10, special: false },
    { face: '🦇', name: 'Vilão sombrio', points: 10, special: false },
    { face: '🦋', name: 'Akuma especial', points: 20, special: true }
  ];

  function updateHud() {
    scoreEl.textContent = score;
    timeEl.textContent = seconds;
    livesEl.textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
  }

  function removeTarget(missed = false) {
    if (!activeTarget) return;
    clearTimeout(targetTimer);
    activeTarget.remove();
    activeTarget = null;
    if (missed && !ended) loseLife();
  }

  function loseLife() {
    lives -= 1;
    updateHud();
    if (lives <= 0) finish(false);
  }

  function spawnVillain() {
    if (ended) return;
    if (activeTarget) removeTarget(true);
    if (ended) return;

    const villain = villains[Math.floor(Math.random() * villains.length)];
    const target = document.createElement('button');
    target.type = 'button';
    target.className = 'villain-target' + (villain.special ? ' special-target' : '');
    target.setAttribute('aria-label', `Capturar ${villain.name}, vale ${villain.points} pontos`);
    target.innerHTML = `<span class="villain-face">${villain.face}</span>${villain.special ? '<span class="special-tag">AKUMA!</span>' : ''}`;

    const bounds = arena.getBoundingClientRect();
    const margin = 65;
    const maxX = Math.max(margin, bounds.width - 105);
    const maxY = Math.max(135, bounds.height - 125);
    target.style.left = `${margin + Math.random() * (maxX - margin)}px`;
    target.style.top = `${135 + Math.random() * Math.max(1, maxY - 135)}px`;

    target.addEventListener('click', () => {
      if (ended || target !== activeTarget) return;
      score += villain.points;
      target.classList.add('captured');
      scoreEl.textContent = score;
      clearTimeout(targetTimer);
      activeTarget = null;
      setTimeout(() => target.remove(), 130);
      const burst = document.createElement('div');
      burst.className = 'points-burst';
      burst.textContent = `+${villain.points} ✨`;
      burst.style.left = target.style.left;
      burst.style.top = target.style.top;
      layer.appendChild(burst);
      setTimeout(() => burst.remove(), 650);
    });

    activeTarget = target;
    layer.appendChild(target);
    targetTimer = setTimeout(() => {
      if (activeTarget === target) removeTarget(true);
    }, settings.lifeTime);
  }

  function finish(won) {
    if (ended) return;
    ended = true;
    clearInterval(spawnTimer);
    clearInterval(clockTimer);
    clearTimeout(targetTimer);
    if (activeTarget) activeTarget.remove();
    sessionStorage.setItem('ladybugScore', String(score));
    location.href = won ? 'vitoria.html' : 'fim_de_jogo.html';
  }

  spawnVillain();
  spawnTimer = setInterval(spawnVillain, settings.interval);
  clockTimer = setInterval(() => {
    seconds -= 1;
    updateHud();
    if (seconds <= 0) finish(true);
  }, 1000);
  updateHud();
})();