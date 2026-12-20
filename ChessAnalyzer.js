
// ==UserScript==
// @name         Chess Analyzer PRO
// @namespace    chess-analyzer-pro
// @version      2.0
// @description  Analizator szachowy do treningu
// @match        https://www.chess.com/*
// @grant        none
// ==/UserScript==

(() => {
    'use strict';

    const ENGINE =
      'https://stockfish.online/api/s/v2.php';

    const style = document.createElement('style');
    style.textContent = `
      #chess-pro {
        position:fixed;
        right:12px;
        bottom:15px;
        width:290px;
        z-index:999999;
        background:#080d18;
        color:#e8f2ff;
        border:1px solid #244c79;
        border-radius:15px;
        padding:15px;
        font:14px Arial;
        box-shadow:0 0 25px #087cff55;
      }
      #chess-pro button {
        width:100%;
        border:0;
        padding:11px;
        margin-top:9px;
        border-radius:8px;
        background:#1479dc;
        color:white;
        font-weight:bold;
      }
      #chess-pro .muted {
        color:#8da7c5;
        font-size:12px;
      }
    `;
    document.head.appendChild(style);

    const panel = document.createElement('div');
    panel.id = 'chess-pro';

    panel.innerHTML = `
      <div style="font-size:19px;font-weight:bold">
        ♟ CHESS ANALYZER
      </div>
      <div class="muted">TRAINING SYSTEM · STOCKFISH</div>

      <hr style="border-color:#26364b">

      <div id="ca-status">System gotowy</div>

      <button id="ca-start">ANALIZUJ POZYCJĘ</button>

      <div style="margin-top:13px">
        <div class="muted">OCENA POZYCJI</div>
        <div id="ca-score" style="font-size:25px">
          ---
        </div>
      </div>

      <div style="margin-top:12px">
        <div class="muted">NAJLEPSZY RUCH</div>
        <div id="ca-move" style="font-size:21px">
          ---
        </div>
      </div>

      <div class="muted" style="margin-top:12px">
        Analizator treningowy. Nie działa jako podpowiadacz
        podczas aktywnej partii.
      </div>
    `;

    document.body.appendChild(panel);

    const $ = id => document.getElementById(id);

    function getBoard() {
      const board = document.querySelector('wc-chess-board');
      if (!board) throw Error('Nie znaleziono planszy.');

      const pieces = board.querySelectorAll('.piece');
      const squares = Array(64).fill('');

      pieces.forEach(piece => {
        const color = piece.className.match(/\b(w|b)(p|n|b|r|q|k)\b/);
        const pos = piece.className.match(/square-(\d)(\d)/);

        if (!color || !pos) return;

        const file = Number(pos[1]);
        const rank = Number(pos[2]);

        squares[(8-rank)*8+file-1] =
          color[1] === 'w'
            ? color[2].toUpperCase()
            : color[2];
      });

      let fen = '';

      for (let r=0; r<8; r++) {
        let empty=0;

        for (let c=0; c<8; c++) {
          const p=squares[r*8+c];

          if (!p) empty++;
          else {
            if (empty) fen+=empty;
            empty=0;
            fen+=p;
          }
        }

        if (empty) fen+=empty;
        if (r!==7) fen+='/';
      }

      return fen+' w - - 0 1';
    }

    async function analyze() {
      $('ca-status').textContent='Analizowanie...';
      $('ca-score').textContent='...';
      $('ca-move').textContent='...';

      try {
        const fen=getBoard();

        const url =
          ENGINE +
          '?fen='+encodeURIComponent(fen)+
          '&depth=15';

        const response=await fetch(url);

        if (!response.ok)
          throw Error('Silnik chwilowo niedostępny.');

        const data=await response.json();

        if (!data.success)
          throw Error('Nie udało się przeanalizować pozycji.');

        $('ca-score').textContent =
          (data.evaluation>0?'+':'')+
          Number(data.evaluation).toFixed(2);

        $('ca-move').textContent =
          data.bestmove || 'Brak danych';

        $('ca-status').textContent='Analiza zakończona';

      } catch(error) {
        $('ca-status').textContent=error.message;
        $('ca-score').textContent='---';
        $('ca-move').textContent='---';
      }
    }

    $('ca-start').addEventListener('click',analyze);

})();
