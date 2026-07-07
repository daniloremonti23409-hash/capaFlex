const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');

function updateCursorPosition(event) {
  const x = event.clientX;
  const y = event.clientY;

  cursor.style.transform = `translate(${x - 5}px, ${y - 5}px)`;
  ring.style.transform = `translate(${x - 18}px, ${y - 18}px)`;
}

document.addEventListener('mousemove', updateCursorPosition);

function animateCursor() {
  requestAnimationFrame(animateCursor);
}

animateCursor();

// Efeito de expansão do cursor ao passar por botões e links
document.querySelectorAll('a, button').forEach((element) => {
  element.addEventListener('mouseenter', () => {
    ring.style.width = '56px';
    ring.style.height = '56px';
    ring.style.borderColor = 'rgba(56, 189, 248, 0.9)'; // Azul CapaFlex Brilhante
  });

  element.addEventListener('mouseleave', () => {
    ring.style.width = '36px';
    ring.style.height = '36px';
    ring.style.borderColor = 'rgba(56, 189, 248, 0.5)'; // Azul CapaFlex Base
  });
});

// Lógica de Scroll Reveal
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), index * 80);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));