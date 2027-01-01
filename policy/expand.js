// Each native disclosure also works when JavaScript is disabled.
const control = document.querySelector('.expand button');
const questions = Array.from(document.querySelectorAll('article details'));
function syncLabel() {
  const allOpen = questions.every(question => question.open);
  control.querySelector('span').textContent = allOpen ? control.dataset.collapse : control.dataset.expand;
  control.classList.toggle('collapse', allOpen);
}
for (const question of questions) question.addEventListener('toggle', syncLabel);
control.addEventListener('click', () => {
  const open = questions.some(question => !question.open);
  for (const question of questions) question.open = open;
  syncLabel();
});
syncLabel();
control.hidden = false;
