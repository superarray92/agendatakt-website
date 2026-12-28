/*
 * Fragen und Antworten: macht aus jeder Frage eine Schaltfläche, die ihre Antwort öffnet und schliesst.
 *
 * Aufbau nach dem Muster des W3C für Akkordeons (https://www.w3.org/WAI/ARIA/apg/patterns/accordion/): Die Schaltfläche steht in
 * der Überschrift und ist dort allein. Nie umgekehrt: Steht eine Überschrift in einer Schaltfläche oder in summary, kann der
 * Screenreader sie verlieren, und die Fragen fehlen unter den Überschriften.
 *
 * Führt die Adresse zu einer Frage, etwa von der Seite Download, steht ihre Antwort offen da. Führt sie zu einem Thema, stehen
 * alle seine Antworten offen da: So kann man einen Link weiterschicken, und wer ihn bekommt, liest gleich weiter.
 *
 * Ohne dieses Skript sind die Fragen gewöhnliche Überschriften, und alle Antworten stehen offen da. Es lädt nichts nach, merkt
 * sich nichts und schickt nichts.
 */
'use strict';

{
  const all = document.querySelector('.all button');
  const said = document.querySelector('.all [role="status"]');
  const isOpen = ({ button }) => button.getAttribute('aria-expanded') === 'true';

  let topic = null;
  const questions = [...document.querySelectorAll('main > h2, main > .answer')].flatMap((element) => {
    if (element.matches('h2')) {
      topic = element.id;
      return [];
    }
    const heading = element.previousElementSibling;
    const button = document.createElement('button');
    button.type = 'button';
    button.append(...heading.childNodes);
    // Ein Link auf eine Frage führt zu ihrer Schaltfläche statt zur Überschrift.
    if (heading.id) button.id = heading.id;
    heading.removeAttribute('id');
    heading.removeAttribute('tabindex');
    heading.className = 'question';
    heading.append(button);
    return [{ button, answer: element, topic }];
  });
  questions.forEach(({ button, answer }, index) => {
    answer.id = `antwort${index + 1}`;
    button.setAttribute('aria-controls', answer.id);
  });

  const show = (question, open) => {
    question.button.setAttribute('aria-expanded', String(open));
    // "until-found": Die Suche des Browsers findet auch, was in einer geschlossenen Antwort steht, und öffnet sie.
    if (open) question.answer.removeAttribute('hidden');
    else question.answer.setAttribute('hidden', 'until-found');
    all.textContent = questions.every(isOpen) ? 'Alle Antworten schliessen' : 'Alle Antworten öffnen';
  };

  const openLinked = () => {
    const id = location.hash.slice(1);
    const linked = id ? questions.filter((question) => question.button.id === id || question.topic === id) : [];
    if (linked.length === 0) return;
    for (const question of linked) show(question, true);
    const target = document.getElementById(id);
    target.focus();
    target.scrollIntoView();
  };

  for (const question of questions) {
    show(question, false);
    question.button.addEventListener('click', () => show(question, !isOpen(question)));
    question.answer.addEventListener('beforematch', () => show(question, true));
  }

  let clearing = 0;
  all.addEventListener('click', () => {
    const open = !questions.every(isOpen);
    for (const question of questions) show(question, open);
    // Sagt, was geschehen ist: Dass die Schaltfläche jetzt anders heisst, meldet nicht jeder Screenreader.
    said.textContent = open ? 'Alle Antworten sind offen.' : 'Alle Antworten sind geschlossen.';
    clearTimeout(clearing);
    clearing = setTimeout(() => { said.textContent = ''; }, 6000);
  });
  all.parentElement.hidden = false;

  openLinked();
  addEventListener('hashchange', openLinked);
  // Zum zweiten Mal auf denselben Link gedrückt, ändert sich die Adresse nicht mehr.
  addEventListener('click', ({ target }) => {
    if (target.closest?.('a[href^="#"]')?.hash === location.hash) openLinked();
  });
}
