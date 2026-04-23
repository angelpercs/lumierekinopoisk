
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  document.querySelectorAll('nav a[data-page]').forEach(a => {
    a.classList.toggle('active', a.dataset.page === id);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


function showToast(icon, msg) {
  const t = document.getElementById('toast');
  document.getElementById('toastIcon').textContent = icon;
  document.getElementById('toastMsg').textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}


function setFilter(btn) {
  document.querySelectorAll('.filters .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function setDateBtn(btn, val) {
  btn.closest('div').querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('sum-date').textContent = val + ' мар';
}


function toggleFaq(el) {
  const item = el.parentElement;
  const ans  = item.querySelector('.faq-a');
  const wasOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(i => {
    i.classList.remove('open');
    i.querySelector('.faq-a').classList.remove('open');
  });
  if (!wasOpen) { item.classList.add('open'); ans.classList.add('open'); }
}


function setSupTab(el, tab) {
  document.querySelectorAll('.support-nav a').forEach(a => a.classList.remove('active'));
  el.classList.add('active');
  ['faq', 'contact', 'return', 'info'].forEach(t => {
    const el2 = document.getElementById('sup-' + t);
    if (el2) el2.style.display = t === tab ? 'block' : 'none';
  });
}

function sendSupport() {
  showToast('✉️', 'Обращение отправлено! Ответим в течение 24 часов.');
}



const booking = {
  movie: 'Межзвёздный Рубеж',
  date: 'Пт 19 мар',
  time: '10:30',
  hall: 'Зал 1 · IMAX',
  pricePerSeat: 1800,
  seats: [],
  currentStep: 1
};

const movieNames = ['Межзвёздный Рубеж', 'Пепел и Сталь', 'Глубина Синевы', 'Лесные Духи'];

function selectMovie(n) {
  document.querySelectorAll('.movie-select-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('ms' + n).classList.add('selected');
  booking.movie = movieNames[n - 1];
  document.getElementById('sum-movie').textContent = booking.movie;
}

function selectSession(el, time, hall, price) {
  document.querySelectorAll('.session-btn').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
  booking.time = time; booking.hall = hall; booking.pricePerSeat = price;
  document.getElementById('sum-time').textContent  = time;
  document.getElementById('sum-hall').textContent  = hall;
  document.getElementById('sum-price').textContent = price.toLocaleString('ru') + ' ₸';
  updateTotal();
}


function goStep(n) {
  if (n > booking.currentStep + 1) return; 
  booking.currentStep = n;
  document.querySelectorAll('.booking-step-content').forEach((el, i) => {
    el.classList.toggle('active', i + 1 === n);
  });
  [1, 2, 3, 4].forEach(i => {
    const s = document.getElementById('step' + i);
    s.classList.remove('active', 'done');
    if (i === n)      s.classList.add('active');
    else if (i < n)   s.classList.add('done');
  });
}

const takenSeats = [
  'A2','A3','B5','B6','C1','C8',
  'D3','D4','D5','E2','E7',
  'F4','F5','F6','G3','G8','H1','H2'
];

function buildSeatMap() {
  const map  = document.getElementById('seatMap');
  map.innerHTML = '';
  const rows = ['A','B','C','D','E','F','G','H'];
  const cols = [1,2,3,4,null,5,6,7,8]; // null = проход

  rows.forEach(row => {
    const rowEl = document.createElement('div');
    rowEl.className = 'seat-row';

    const lblL = document.createElement('div');
    lblL.className = 'row-label'; lblL.textContent = row;
    rowEl.appendChild(lblL);

    cols.forEach(col => {
      if (col === null) {
        const gap = document.createElement('div');
        gap.className = 'seat-gap';
        rowEl.appendChild(gap);
        return;
      }
      const seat = document.createElement('div');
      const id   = row + col;
      seat.className = 'seat';
      if (['G','H'].includes(row))  seat.classList.add('vip');
      if (takenSeats.includes(id))  seat.classList.add('taken');
      seat.dataset.id = id;
      seat.addEventListener('click', () => toggleSeat(seat));
      rowEl.appendChild(seat);
    });

    const lblR = document.createElement('div');
    lblR.className = 'row-label'; lblR.textContent = row;
    rowEl.appendChild(lblR);
    map.appendChild(rowEl);
  });
}

function toggleSeat(seat) {
  if (seat.classList.contains('taken')) return;
  const id = seat.dataset.id;
  if (seat.classList.contains('selected')) {
    seat.classList.remove('selected');
    booking.seats = booking.seats.filter(s => s !== id);
  } else {
    seat.classList.add('selected');
    booking.seats.push(id);
  }
  updateSummary();
}

function updateSummary() {
  const n = booking.seats.length;
  document.getElementById('sum-seats').textContent = n;
  updateTotal();
  const btn = document.getElementById('toPayBtn');
  btn.disabled       = n === 0;
  btn.style.opacity  = n === 0 ? '0.5' : '1';
  btn.style.cursor   = n === 0 ? 'not-allowed' : 'pointer';
}

function updateTotal() {
  const total = booking.seats.length * booking.pricePerSeat + 200;
  document.getElementById('sum-total').textContent = total.toLocaleString('ru') + ' ₸';
}

function setPayMethod(btn, method) {
  document.querySelectorAll('#page-booking .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('cardForm').style.display  = method === 'card'  ? 'block' : 'none';
  document.getElementById('kaspiForm').style.display = method === 'kaspi' ? 'block' : 'none';
  document.getElementById('cashForm').style.display  = method === 'cash'  ? 'block' : 'none';
}

function fmtCard(input) {
  let v = input.value.replace(/\D/g,'').substring(0,16);
  input.value = v.replace(/(.{4})/g,'$1 ').trim();
}

function completePurchase() {
  if (booking.seats.length === 0) {
    showToast('⚠️', 'Выберите хотя бы одно место');
    goStep(3); return;
  }
  const total = booking.seats.length * booking.pricePerSeat + 200;
  document.getElementById('t-movie').textContent = booking.movie;
  document.getElementById('t-date').textContent  = booking.date + ' 2026';
  document.getElementById('t-time').textContent  = booking.time;
  document.getElementById('t-hall').textContent  = booking.hall;
  document.getElementById('t-total').textContent = total.toLocaleString('ru') + ' ₸';
  document.getElementById('t-seats').innerHTML   = booking.seats.sort()
    .map(s => `<span class="ticket-seat">${s}</span>`).join('');

  [1,2,3,4].forEach(i => document.getElementById('step'+i).classList.remove('active','done'));
  document.querySelectorAll('.booking-step-content').forEach(el => el.classList.remove('active'));
  document.getElementById('bstep5').classList.add('active');
  showToast('🎉', 'Оплата прошла успешно! Приятного просмотра!');
}

function resetBooking() {
  booking.seats = [];
  document.querySelectorAll('.seat.selected').forEach(s => s.classList.remove('selected'));
  booking.currentStep = 1;
  goStep(1);
  updateSummary();
}


function applyPromo() {
  const v = document.getElementById('promoInput').value.trim().toUpperCase();
  if      (v === 'LUMIERE20') showToast('🎁', 'Промокод применён! Скидка 20%');
  else if (v === '')          showToast('⚠️', 'Введите промокод');
  else                        showToast('✗',  'Промокод не найден');
}


function toggleMenu() {
  showToast('📱', 'Полное меню доступно в настольной версии');
}

document.addEventListener('DOMContentLoaded', () => {
  buildSeatMap();
  updateSummary();
});
function filterMovies(btn, genre) {
  document.querySelectorAll('.filters .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.movie-card-full').forEach(card => {
    if (genre === 'all') {
      card.style.display = 'flex';
    } else if (genre === 'now') {
      card.style.display = card.dataset.status === 'now' ? 'flex' : 'none';
    } else if (genre === 'soon') {
      card.style.display = card.dataset.status === 'soon' ? 'flex' : 'none';
    } else {
      card.style.display = card.dataset.genre === genre ? 'flex' : 'none';
    }
  });
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  menu.classList.toggle('open');
}
