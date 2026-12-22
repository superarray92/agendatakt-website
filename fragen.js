/*
 * Fragen und Antworten: macht aus jeder Frage eine Schaltfläche, die ihre Antwort öffnet und schliesst.
 *
 * Aufbau nach dem Muster des W3C für Akkordeons (https://www.w3.org/WAI/ARIA/apg/patterns/accordion/): Die Schaltfläche steht in
 * der Überschrift und ist dort allein. Nie umgekehrt: Steht eine Überschrift in einer Schaltfläche oder in summary, kann der
 * Screenreader sie verlieren, und die Fragen fehlen unter den Überschriften.
 *
 * Ohne dieses Skript sind die Fragen gewöhnliche Überschriften, und alle Antworten stehen offen da. Es lädt nichts nach, merkt
 * sich nichts und schickt nichts.
 */
'use strict';

{
  const all = document.querySelector('.all button');
  const isOpen = ({ button }) => button.getAttribute('aria-expanded') === 'true';

  const questions = [...document.querySelectorAll('.answer')].map((answer, index) => {
    const heading = answer.previousElementSibling;
    const button = document.createElement('button');
    button.type = 'button';
    button.append(...heading.childNodes);
    // Ein Link auf eine Frage führt zu ihrer Schaltfläche statt zur Überschrift.
    if (heading.id) button.id = heading.id;
    heading.removeAttribute('id');
    heading.removeAttribute('tabindex');
    heading.className = 'question';
    heading.append(button);
    answer.id = `antwort${index + 1}`;
    button.setAttribute('aria-controls', answer.id);
    return { button, answer };
  });

  const show = (question, open) => {
    question.button.setAttribute('aria-expanded', String(open));
    // "until-found": Die Suche des Browsers findet auch, was in einer geschlossenen Antwort steht, und öffnet sie.
    if (open) question.answer.removeAttribute('hidden');
    else question.answer.setAttribute('hidden', 'until-found');
    all.setAttribute('aria-expanded', String(questions.every(isOpen)));
  };

  /** Führt die Adresse zu einer Frage, etwa von der Seite Download, steht ihre Antwort offen da. */
  const openLinked = () => {
    const question = questions.find(({ button }) => button.id && location.hash === `#${button.id}`);
    if (!question) return;
    show(question, true);
    question.button.focus();
    question.button.scrollIntoView();
  };

  for (const question of questions) {
    show(question, false);
    question.button.addEventListener('click', () => show(question, !isOpen(question)));
    question.answer.addEventListener('beforematch', () => show(question, true));
  }
  all.addEventListener('click', () => {
    const open = !questions.every(isOpen);
    for (const question of questions) show(question, open);
  });
  all.parentElement.hidden = false;
  openLinked();
  addEventListener('hashchange', openLinked);
}
