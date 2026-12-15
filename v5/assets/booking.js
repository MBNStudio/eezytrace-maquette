{
  /* prochains créneaux : mêmes jours et heures que demo.html */
  const BASE = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];
  const HOL = ['2026-12-25', '2027-01-01', '2027-04-05', '2027-05-01', '2027-05-08', '2027-05-13', '2027-05-24'];
  const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const slotsOf = d => { let s = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(); const r = () => (s = s * 16807 % 2147483647) / 2147483647; return BASE.filter(() => r() > .42) };
  const out = [], day = new Date(); day.setHours(0, 0, 0, 0);
  while (out.length < 3) { day.setDate(day.getDate() + 1); if (day.getDay() % 6 && !HOL.includes(key(day)) && slotsOf(day).length) out.push(new Date(day)) }
  const ymd = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  /* un clic ouvre la réservation dans la fenêtre commune (assets/site.js), directement à « Vos informations » */
  document.getElementById('slots').innerHTML = out.map((d, i) => { const ts = slotsOf(d), t = ts[Math.min(i, ts.length - 1)];
    return '<a href="demo.html#' + ymd(d) + 'T' + t + '"><span>' + d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' }) + '</span><b>' + t + '</b></a>' }).join('') +
    '<a class="all" href="demo.html"><b>Tous les créneaux</b></a>';
}
