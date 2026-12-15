{
  const toggle = document.querySelector('#choose-plan');
  const advisor = document.querySelector('#advisor');
  const link = advisor.querySelector('#see-plan');
  const name = advisor.querySelector('#plan-name');
  const reason = advisor.querySelector('#plan-reason');
  const needs = key => advisor.querySelector('[name="' + key + '"]').checked;

  function recommend() {
    const features = [];
    if (needs('manager')) features.push('des accès Manager illimités');
    if (needs('custom')) features.push('des autocontrôles personnalisés');
    if (needs('support')) features.push('une assistance par téléphone');
    const plan = needs('score') ? 'Smart' : features.length ? 'Premium' : 'Essential';
    name.textContent = plan;
    if (plan === 'Smart') {
      reason.textContent = 'Smart inclut Premium et ajoute Eezytrace Score pour évaluer automatiquement les risques de vos sites et générer vos rapports.';
    } else if (plan === 'Premium') {
      reason.textContent = 'Premium vous donne ' + new Intl.ListFormat('fr').format(features) + '.';
    } else {
      reason.textContent = 'Pour démarrer avec les autocontrôles de votre secteur, un seul accès Manager et une assistance par e-mail.';
    }
    link.href = '#' + plan.toLowerCase();
    link.textContent = 'Voir l’offre ' + plan;
  }
  toggle.addEventListener('click', () => {
    advisor.hidden = !advisor.hidden;
    toggle.setAttribute('aria-expanded', String(!advisor.hidden));
    if (!advisor.hidden) advisor.scrollIntoView({block:'nearest'});
  });
  advisor.addEventListener('change', recommend);
  recommend();
}
