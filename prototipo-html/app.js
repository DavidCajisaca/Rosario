const servicios = [
  { id: 'misa', nombre: 'Misa', min: 30 },
  { id: 'bautizo', nombre: 'Bautizo', min: 60 },
];
const atencion = { inicio: 7 * 60, fin: 18 * 60 };
const ocupadas = [{ servicio: 'misa', desde: 600, hasta: 630 }];

const $ = id => document.getElementById(id);
const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

let elegido = null;

$('lista-servicios').innerHTML = servicios
  .map(s => `<li><h3>${s.nombre}</h3><p>${s.min} min</p></li>`)
  .join('');

servicios.forEach(s => $('servicio').add(new Option(s.nombre, s.id)));
$('fecha').min = new Date().toISOString().slice(0, 10);

function mostrarHorarios() {
  elegido = null;
  const s = servicios.find(x => x.id === $('servicio').value);
  if (!s || !$('fecha').value) {
    return ($('horarios').innerHTML = '<p>Elige servicio y día.</p>');
  }

  const botones = [];
  for (let m = atencion.inicio; m + s.min <= atencion.fin; m += 30) {
    const libre = !ocupadas.some(o => m < o.hasta && m + s.min > o.desde);
    if (libre) {
      botones.push(`<button type="button" class="hora" aria-pressed="false" data-m="${m}">${hm(m)}</button>`);
    }
  }

  $('horarios').innerHTML = botones.join('') || '<p>No hay horarios libres ese día.</p>';
}

[$('servicio'), $('fecha')].forEach(el => el.addEventListener('change', mostrarHorarios));

$('horarios').addEventListener('click', e => {
  const b = e.target.closest('.hora');
  if (!b) return;
  document.querySelectorAll('.hora').forEach(x => x.setAttribute('aria-pressed', 'false'));
  b.setAttribute('aria-pressed', 'true');
  elegido = Number(b.dataset.m);
});

$('form-reserva').addEventListener('submit', e => {
  e.preventDefault();
  const s = $('servicio').value;
  const f = $('fecha').value;

  $('err-servicio').textContent = s ? '' : 'Elige un servicio.';
  $('err-fecha').textContent = f ? '' : 'Elige un día.';
  if (!s || !f) return;

  $('mensaje').textContent = elegido === null
    ? 'Elige un horario.'
    : `Reserva confirmada a las ${hm(elegido)} (prototipo).`;
});