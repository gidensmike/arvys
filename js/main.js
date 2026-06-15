// ── STATE ──
    let p1Mark = 'X';
    let mode = 'cpu'; // 'cpu' | 'player'
    let board = Array(9).fill(null);
    let currentTurn = 'X';
    let gameOver = false;
    let scores = { X: 0, O: 0, T: 0 };

    const WIN_COMBOS = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];

    // ── HELPERS ──
    function showScreen(id) {
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      document.getElementById(id).classList.add('active');
    }

    function markChar(m) { return m === 'X' ? '✕' : '◯'; }

    function selectMark(m) {
      p1Mark = m;
      document.querySelectorAll('.mark-toggle button').forEach(b => b.classList.remove('active'));
      document.querySelector(m === 'X' ? '.x-btn' : '.o-btn').classList.add('active');
    }

    function updateTurnBadge(turn) {
      const sym = markChar(turn);
      const color = turn === 'X' ? '#00c9b1' : '#f5c518';
      document.getElementById('turn-symbol').textContent = sym;
      document.getElementById('turn-symbol').style.color = color;
      document.getElementById('result-turn-symbol').textContent = sym;
      document.getElementById('result-turn-symbol').style.color = color;
    }

    function updateScoreboards() {
      ['x-score','o-score','ties-score'].forEach(id => {
        document.getElementById(id).textContent =
          id === 'x-score' ? scores.X : id === 'o-score' ? scores.O : scores.T;
        document.getElementById('result-' + id).textContent =
          id === 'x-score' ? scores.X : id === 'o-score' ? scores.O : scores.T;
      });

      const p2 = mode === 'cpu' ? 'TINUBU' : 'ARVY';
      const p1IsX = p1Mark === 'X';

      document.getElementById('x-label').textContent = p1IsX ? 'X ( GIDENS )' : `X (${p2})`;
      document.getElementById('o-label').textContent = p1IsX ? `O (${p2})` : 'O ( GIDENS )';
      document.getElementById('result-x-label').textContent = p1IsX ? 'X ( GIDENS )' : `X (${p2})`;
      document.getElementById('result-o-label').textContent = p1IsX ? `O (${p2})` : 'O ( GIDENS )';
    }

    function renderBoard(targetId, sourceBoard, winCombo) {
      const cells = document.getElementById(targetId).querySelectorAll('.cell');
      cells.forEach((cell, i) => {
        cell.className = 'cell';
        cell.textContent = '';
        if (sourceBoard[i]) {
          cell.classList.add('taken', sourceBoard[i].toLowerCase());
          cell.textContent = markChar(sourceBoard[i]);
          if (winCombo && winCombo.includes(i)) {
            cell.classList.add('win-cell');
            if (sourceBoard[i] === 'O') cell.classList.add('o-win');
          }
        }
      });
    }

    // ── GAME LOGIC ──
    function checkWinner(b) {
      for (const combo of WIN_COMBOS) {
        const [a, c, d] = combo;
        if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], combo };
      }
      if (b.every(cell => cell !== null)) return { winner: 'T', combo: null };
      return null;
    }

    function startGame(m) {
      mode = m;
      board = Array(9).fill(null);
      currentTurn = 'X';
      gameOver = false;
      updateTurnBadge('X');
      updateScoreboards();
      renderBoard('board', board, null);
      showScreen('screen-game');

      if (mode === 'cpu' && currentTurn !== p1Mark) {
        setTimeout(cpuMove, 500);
      }
    }

    function cellClick(i) {
      if (gameOver || board[i]) return;
      if (mode === 'cpu' && currentTurn !== p1Mark) return;

      board[i] = currentTurn;
      renderBoard('board', board, null);

      const result = checkWinner(board);
      if (result) { endGame(result); return; }

      currentTurn = currentTurn === 'X' ? 'O' : 'X';
      updateTurnBadge(currentTurn);

      if (mode === 'cpu' && currentTurn !== p1Mark) {
        setTimeout(cpuMove, 450);
      }
    }

    function cpuMove() {
      if (gameOver) return;
      const cpuMark = p1Mark === 'X' ? 'O' : 'X';

      // Try to win
      let move = findBest(board, cpuMark);
      if (move === -1) move = findBest(board, p1Mark); // Block
      if (move === -1) move = [4,0,2,6,8,1,3,5,7].find(i => board[i] === null); // Prefer center

      board[move] = currentTurn;
      renderBoard('board', board, null);

      const result = checkWinner(board);
      if (result) { endGame(result); return; }

      currentTurn = currentTurn === 'X' ? 'O' : 'X';
      updateTurnBadge(currentTurn);
    }

    function findBest(b, mark) {
      for (const combo of WIN_COMBOS) {
        const [a, c, d] = combo;
        const vals = [b[a], b[c], b[d]];
        if (vals.filter(v => v === mark).length === 2 && vals.includes(null)) {
          return combo[vals.indexOf(null)];
        }
      }
      return -1;
    }

    function endGame({ winner, combo }) {
      gameOver = true;
      if (winner === 'T') scores.T++;
      else scores[winner]++;

      updateScoreboards();

      // Copy board to result screen
      renderBoard('result-board', board, combo);

      const resultLine = document.getElementById('result-line');
      const resultSym = document.getElementById('result-sym');
      const resultText = document.getElementById('result-text');
      const resultSubtitle = document.getElementById('result-subtitle');

      resultLine.className = 'result-line';

      if (winner === 'T') {
        resultSubtitle.textContent = 'ROUND OVER';
        resultLine.classList.add('tie');
        resultSym.textContent = '';
        resultSym.style.color = '';
        resultText.textContent = "IT'S A TIE!";
      } else {
        const isP1 = winner === p1Mark;
        resultSubtitle.textContent = isP1 ? 'GIDENS WON!' : (mode === 'cpu' ? 'TINUBU WON!' : 'ARVY WINS!');
        resultLine.classList.add(winner === 'X' ? 'x-wins' : 'o-wins');
        resultSym.textContent = markChar(winner);
        resultSym.style.color = winner === 'X' ? '#00c9b1' : '#f5c518';
        resultText.textContent = 'TAKES THE ROUND';
      }

      updateTurnBadge(currentTurn);

      setTimeout(() => showScreen('screen-result'), 300);
    }

    function nextRound() {
      board = Array(9).fill(null);
      currentTurn = 'X';
      gameOver = false;
      updateTurnBadge('X');
      renderBoard('board', board, null);
      showScreen('screen-game');

      if (mode === 'cpu' && currentTurn !== p1Mark) {
        setTimeout(cpuMove, 500);
      }
    }

    function resetToMenu() {
      scores = { X: 0, O: 0, T: 0 };
      updateScoreboards();
      showScreen('screen-pick');
    }

    // ── LOADING SCREEN ──
    (function () {
      const bar = document.getElementById('load-bar');
      const pct = document.getElementById('load-pct');
      const loader = document.getElementById('screen-loading');
      // Hide main screens until done
      document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');

      let progress = 0;
      const steps = [
        { target: 30, delay: 60 },
        { target: 65, delay: 40 },
        { target: 85, delay: 55 },
        { target: 95, delay: 80 },
        { target: 100, delay: 50 },
      ];

      let stepIndex = 0;

      function runStep() {
        if (stepIndex >= steps.length) {
          // Done — fade out loader, show game
          setTimeout(() => {
            loader.classList.add('fade-out');
            setTimeout(() => {
              loader.style.display = 'none';
              document.querySelectorAll('.screen').forEach(s => s.style.display = '');
              document.getElementById('screen-pick').classList.add('active');
            }, 650);
          }, 300);
          return;
        }

        const step = steps[stepIndex++];
        const increment = () => {
          if (progress >= step.target) { runStep(); return; }
          progress++;
          bar.style.width = progress + '%';
          pct.textContent = progress + '%';
          setTimeout(increment, step.delay);
        };
        increment();
      }

      // Small boot delay for visual flair
      setTimeout(runStep, 400);
    })();