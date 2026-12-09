/* =========================================================
   GAME STATE
   The score is restored from localStorage so it survives a refresh.
========================================================= */
const SCORE_KEY = 'portfolio-rps-score-v1';
const emptyScore = () => ({ wins: 0, ties: 0, losses: 0 });
let score = loadScore();
let autoplayTimer = null;

const resultLabel = document.querySelector('#result-label');
const resultHeading = document.querySelector('#result');
const roundSummary = document.querySelector('#round-summary');
const autoplayButton = document.querySelector('#autoplay');

/* Read saved score defensively; ignore malformed values. */
function loadScore() {
  try {
    const saved = JSON.parse(localStorage.getItem(SCORE_KEY));
    if (saved && ['wins', 'ties', 'losses'].every((key) => Number.isInteger(saved[key]) && saved[key] >= 0)) return saved;
  } catch (error) { console.warn('Saved score was unavailable; starting a new game.', error); }
  return emptyScore();
}

/* Persist the three counters after each round. */
function saveScore() { localStorage.setItem(SCORE_KEY, JSON.stringify(score)); }

/* Keep the scoreboard DOM in sync with the score object. */
function renderScore() {
  document.querySelector('#wins').textContent = score.wins;
  document.querySelector('#ties').textContent = score.ties;
  document.querySelector('#losses').textContent = score.losses;
}

/* Randomly select one of the three legal computer moves. */
function getComputerMove() {
  const moves = ['rock', 'paper', 'scissors'];
  return moves[Math.floor(Math.random() * moves.length)];
}

/* Return a result string using the game's cyclic win rules. */
function decideWinner(player, computer) {
  if (player === computer) return 'tie';
  const playerWins = (player === 'rock' && computer === 'scissors') ||
    (player === 'paper' && computer === 'rock') ||
    (player === 'scissors' && computer === 'paper');
  return playerWins ? 'win' : 'loss';
}

/* Play one round, update the correct counter, and announce the outcome. */
function playRound(playerMove) {
  const computerMove = getComputerMove();
  const outcome = decideWinner(playerMove, computerMove);
  if (outcome === 'win') score.wins += 1;
  else if (outcome === 'loss') score.losses += 1;
  else score.ties += 1;

  const messages = { win: 'You win this round!', tie: 'It is a tie.', loss: 'The computer wins this round.' };
  resultLabel.textContent = outcome === 'win' ? 'NICE MOVE' : outcome === 'tie' ? 'EVEN MATCH' : 'NEXT ROUND';
  resultHeading.textContent = messages[outcome];
  roundSummary.textContent = `You chose ${playerMove}. Computer chose ${computerMove}.`;
  saveScore(); renderScore();
}

/* Autoplay uses a single interval and always clears it before restarting. */
function stopAutoplay() {
  if (autoplayTimer !== null) window.clearInterval(autoplayTimer);
  autoplayTimer = null; autoplayButton.textContent = 'Start autoplay';
}

function toggleAutoplay() {
  if (autoplayTimer !== null) { stopAutoplay(); return; }
  autoplayTimer = window.setInterval(() => playRound(getComputerMove()), 1100);
  autoplayButton.textContent = 'Stop autoplay';
}

/* Reset asks for browser confirmation before clearing the saved score. */
function resetScore() {
  if (!window.confirm('Reset your score to zero?')) return;
  stopAutoplay(); score = emptyScore(); localStorage.removeItem(SCORE_KEY);
  resultLabel.textContent = 'FRESH START'; resultHeading.textContent = 'Choose a move to begin.';
  roundSummary.textContent = 'You — Computer'; renderScore();
}

/* Event delegation handles all three move buttons with one listener. */
document.querySelector('.moves').addEventListener('click', (event) => {
  const button = event.target.closest('[data-move]');
  if (button) playRound(button.dataset.move);
});
autoplayButton.addEventListener('click', toggleAutoplay);
document.querySelector('#reset').addEventListener('click', resetScore);

/* Keyboard shortcuts mirror the visible controls. */
document.addEventListener('keydown', (event) => {
  if (event.target.matches('input, textarea, select')) return;
  const key = event.key.toLowerCase();
  const shortcuts = { r: 'rock', p: 'paper', s: 'scissors' };
  if (shortcuts[key]) playRound(shortcuts[key]);
  else if (key === 'a') toggleAutoplay();
  else if (event.key === 'Escape') stopAutoplay();
});

// Avoid leaving a repeating timer running if the page is being hidden.
document.addEventListener('visibilitychange', () => { if (document.hidden) stopAutoplay(); });
renderScore();
