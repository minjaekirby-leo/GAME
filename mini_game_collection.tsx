import React, { useState, useEffect, useCallback } from 'react';
import { RotateCcw } from 'lucide-react';

const MiniGamesCollection = () => {
  const [selectedGame, setSelectedGame] = useState(null);

  const GameMenu = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center p-4">
      <div className="text-center max-w-6xl mx-auto">
        <h1 className="text-5xl font-bold text-white mb-12">클래식 미니 게임</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <button
            onClick={() => setSelectedGame('2048')}
            className="bg-white rounded-lg p-8 shadow-xl hover:shadow-2xl transform hover:scale-105 transition"
          >
            <div className="text-6xl mb-4">🎯</div>
            <h2 className="text-2xl font-bold text-gray-800">2048</h2>
            <p className="text-gray-600 mt-2">숫자를 합쳐 2048을 만드세요</p>
          </button>
          <button
            onClick={() => setSelectedGame('snake')}
            className="bg-white rounded-lg p-8 shadow-xl hover:shadow-2xl transform hover:scale-105 transition"
          >
            <div className="text-6xl mb-4">🐍</div>
            <h2 className="text-2xl font-bold text-gray-800">뱀 게임</h2>
            <p className="text-gray-600 mt-2">뱀을 조종해 먹이를 먹으세요</p>
          </button>
          <button
            onClick={() => setSelectedGame('memory')}
            className="bg-white rounded-lg p-8 shadow-xl hover:shadow-2xl transform hover:scale-105 transition"
          >
            <div className="text-6xl mb-4">🎴</div>
            <h2 className="text-2xl font-bold text-gray-800">기억력 게임</h2>
            <p className="text-gray-600 mt-2">같은 카드를 찾으세요</p>
          </button>
          <button
            onClick={() => setSelectedGame('tetris')}
            className="bg-white rounded-lg p-8 shadow-xl hover:shadow-2xl transform hover:scale-105 transition"
          >
            <div className="text-6xl mb-4">🧱</div>
            <h2 className="text-2xl font-bold text-gray-800">테트리스</h2>
            <p className="text-gray-600 mt-2">블록을 쌓아 줄을 완성하세요</p>
          </button>
          <button
            onClick={() => setSelectedGame('pong')}
            className="bg-white rounded-lg p-8 shadow-xl hover:shadow-2xl transform hover:scale-105 transition"
          >
            <div className="text-6xl mb-4">🏓</div>
            <h2 className="text-2xl font-bold text-gray-800">퐁</h2>
            <p className="text-gray-600 mt-2">공을 놓치지 마세요</p>
          </button>
          <button
            onClick={() => setSelectedGame('flappy')}
            className="bg-white rounded-lg p-8 shadow-xl hover:shadow-2xl transform hover:scale-105 transition"
          >
            <div className="text-6xl mb-4">🐦</div>
            <h2 className="text-2xl font-bold text-gray-800">플래피 버드</h2>
            <p className="text-gray-600 mt-2">장애물을 피하세요</p>
          </button>
        </div>
      </div>
    </div>
  );

  const Game2048 = () => {
    const [board, setBoard] = useState([]);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);

    const initBoard = useCallback(() => {
      const newBoard = Array(4).fill(null).map(() => Array(4).fill(0));
      addNewTile(newBoard);
      addNewTile(newBoard);
      return newBoard;
    }, []);

    useEffect(() => {
      setBoard(initBoard());
    }, [initBoard]);

    const addNewTile = (board) => {
      const empty = [];
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          if (board[i][j] === 0) empty.push([i, j]);
        }
      }
      if (empty.length > 0) {
        const [i, j] = empty[Math.floor(Math.random() * empty.length)];
        board[i][j] = Math.random() < 0.9 ? 2 : 4;
      }
    };

    const move = useCallback((dir) => {
      if (gameOver) return;
      let newBoard = board.map(row => [...row]);
      let moved = false;
      let newScore = score;

      const moveLeft = (row) => {
        const filtered = row.filter(x => x !== 0);
        const merged = [];
        let skip = false;
        for (let i = 0; i < filtered.length; i++) {
          if (skip) {
            skip = false;
            continue;
          }
          if (filtered[i] === filtered[i + 1]) {
            merged.push(filtered[i] * 2);
            newScore += filtered[i] * 2;
            skip = true;
            moved = true;
          } else {
            merged.push(filtered[i]);
          }
        }
        while (merged.length < 4) merged.push(0);
        return merged;
      };

      if (dir === 'left') {
        newBoard = newBoard.map(row => {
          const newRow = moveLeft(row);
          if (JSON.stringify(row) !== JSON.stringify(newRow)) moved = true;
          return newRow;
        });
      } else if (dir === 'right') {
        newBoard = newBoard.map(row => {
          const newRow = moveLeft([...row].reverse()).reverse();
          if (JSON.stringify(row) !== JSON.stringify(newRow)) moved = true;
          return newRow;
        });
      } else if (dir === 'up') {
        for (let j = 0; j < 4; j++) {
          const col = [newBoard[0][j], newBoard[1][j], newBoard[2][j], newBoard[3][j]];
          const newCol = moveLeft(col);
          if (JSON.stringify(col) !== JSON.stringify(newCol)) moved = true;
          for (let i = 0; i < 4; i++) newBoard[i][j] = newCol[i];
        }
      } else if (dir === 'down') {
        for (let j = 0; j < 4; j++) {
          const col = [newBoard[0][j], newBoard[1][j], newBoard[2][j], newBoard[3][j]];
          const newCol = moveLeft([...col].reverse()).reverse();
          if (JSON.stringify(col) !== JSON.stringify(newCol)) moved = true;
          for (let i = 0; i < 4; i++) newBoard[i][j] = newCol[i];
        }
      }

      if (moved) {
        addNewTile(newBoard);
        setBoard(newBoard);
        setScore(newScore);
      }
    }, [board, score, gameOver]);

    useEffect(() => {
      const handle = (e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
          e.preventDefault();
          const map = { 'ArrowLeft': 'left', 'ArrowRight': 'right', 'ArrowUp': 'up', 'ArrowDown': 'down' };
          move(map[e.key]);
        }
      };
      window.addEventListener('keydown', handle);
      return () => window.removeEventListener('keydown', handle);
    }, [move]);

    const colors = {
      0: 'bg-gray-200', 2: 'bg-yellow-100', 4: 'bg-yellow-200', 8: 'bg-orange-300',
      16: 'bg-orange-400', 32: 'bg-red-400', 64: 'bg-red-500', 128: 'bg-yellow-400',
      256: 'bg-yellow-500', 512: 'bg-yellow-600', 1024: 'bg-orange-500', 2048: 'bg-orange-600'
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-400 to-pink-600 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="flex justify-between items-center mb-6 w-96">
            <button onClick={() => setSelectedGame(null)} className="bg-white px-4 py-2 rounded-lg shadow">← 메뉴</button>
            <div className="text-white text-3xl font-bold">점수: {score}</div>
            <button onClick={() => { setBoard(initBoard()); setScore(0); setGameOver(false); }} className="bg-white p-2 rounded-lg shadow">
              <RotateCcw size={24} />
            </button>
          </div>
          <div className="bg-gray-400 p-4 rounded-lg inline-block">
            {board.map((row, i) => (
              <div key={i} className="flex gap-2 mb-2">
                {row.map((cell, j) => (
                  <div key={j} className={`w-20 h-20 ${colors[cell] || 'bg-purple-600'} rounded-lg flex items-center justify-center text-2xl font-bold`}>
                    {cell !== 0 && cell}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-6 text-white text-lg">방향키로 이동하세요</div>
        </div>
      </div>
    );
  };

  const SnakeGame = () => {
    const [snake, setSnake] = useState([[10, 10]]);
    const [food, setFood] = useState([15, 15]);
    const [dir, setDir] = useState('RIGHT');
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState(0);
    const [started, setStarted] = useState(false);
    const size = 20;

    const reset = () => {
      setSnake([[10, 10]]);
      setFood([15, 15]);
      setDir('RIGHT');
      setGameOver(false);
      setScore(0);
      setStarted(false);
    };

    useEffect(() => {
      if (!started || gameOver) return;
      const move = () => {
        setSnake(prev => {
          const ns = [...prev];
          const h = [...ns[0]];
          if (dir === 'UP') h[1]--;
          if (dir === 'DOWN') h[1]++;
          if (dir === 'LEFT') h[0]--;
          if (dir === 'RIGHT') h[0]++;
          if (h[0] < 0 || h[0] >= size || h[1] < 0 || h[1] >= size) {
            setGameOver(true);
            return prev;
          }
          if (ns.some(s => s[0] === h[0] && s[1] === h[1])) {
            setGameOver(true);
            return prev;
          }
          ns.unshift(h);
          if (h[0] === food[0] && h[1] === food[1]) {
            setScore(s => s + 10);
            setFood([Math.floor(Math.random() * size), Math.floor(Math.random() * size)]);
          } else {
            ns.pop();
          }
          return ns;
        });
      };
      const t = setInterval(move, 150);
      return () => clearInterval(t);
    }, [dir, food, gameOver, started]);

    useEffect(() => {
      const handle = (e) => {
        if (!started && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) setStarted(true);
        if (e.key === 'ArrowUp' && dir !== 'DOWN') setDir('UP');
        if (e.key === 'ArrowDown' && dir !== 'UP') setDir('DOWN');
        if (e.key === 'ArrowLeft' && dir !== 'RIGHT') setDir('LEFT');
        if (e.key === 'ArrowRight' && dir !== 'LEFT') setDir('RIGHT');
      };
      window.addEventListener('keydown', handle);
      return () => window.removeEventListener('keydown', handle);
    }, [started, dir]);

    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="flex justify-between items-center mb-6 w-96">
            <button onClick={() => setSelectedGame(null)} className="bg-white px-4 py-2 rounded-lg shadow">← 메뉴</button>
            <div className="text-white text-3xl font-bold">점수: {score}</div>
            <button onClick={reset} className="bg-white p-2 rounded-lg shadow"><RotateCcw size={24} /></button>
          </div>
          <div className="bg-gray-800 p-2 rounded-lg inline-block">
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${size}, 20px)`, gap: '1px' }}>
              {Array.from({ length: size * size }).map((_, i) => {
                const x = i % size, y = Math.floor(i / size);
                const isSnake = snake.some(s => s[0] === x && s[1] === y);
                const isHead = snake[0][0] === x && snake[0][1] === y;
                const isFood = food[0] === x && food[1] === y;
                return <div key={i} className={`w-5 h-5 ${isHead ? 'bg-yellow-400' : isSnake ? 'bg-green-400' : isFood ? 'bg-red-500 rounded-full' : 'bg-gray-700'}`} />;
              })}
            </div>
          </div>
          <div className="mt-6 text-white text-lg">{gameOver ? '게임 오버!' : !started ? '방향키를 눌러 시작' : '방향키로 이동'}</div>
        </div>
      </div>
    );
  };

  const MemoryGame = () => {
    const [cards, setCards] = useState([]);
    const [flipped, setFlipped] = useState([]);
    const [matched, setMatched] = useState([]);
    const [score, setScore] = useState(0);

    const emojis = ['🎮', '🎯', '🎲', '🎨', '🎭', '🎪', '🎸', '🎹'];

    const init = useCallback(() => {
      const deck = [...emojis, ...emojis].sort(() => Math.random() - 0.5).map((e, i) => ({ id: i, emoji: e }));
      setCards(deck);
      setFlipped([]);
      setMatched([]);
      setScore(0);
    }, []);

    useEffect(() => {
      init();
    }, [init]);

    const flip = (id) => {
      if (flipped.length === 2 || flipped.includes(id) || matched.includes(id)) return;
      const newFlipped = [...flipped, id];
      setFlipped(newFlipped);
      if (newFlipped.length === 2) {
        const [first, second] = newFlipped;
        if (cards[first].emoji === cards[second].emoji) {
          setMatched([...matched, first, second]);
          setScore(score + 10);
          setFlipped([]);
        } else {
          setTimeout(() => setFlipped([]), 1000);
        }
      }
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="flex justify-between items-center mb-6 w-96">
            <button onClick={() => setSelectedGame(null)} className="bg-white px-4 py-2 rounded-lg shadow">← 메뉴</button>
            <div className="text-white text-3xl font-bold">점수: {score}</div>
            <button onClick={init} className="bg-white p-2 rounded-lg shadow"><RotateCcw size={24} /></button>
          </div>
          <div className="grid grid-cols-4 gap-4 max-w-md">
            {cards.map((card) => (
              <button
                key={card.id}
                onClick={() => flip(card.id)}
                className={`w-20 h-20 rounded-lg text-4xl flex items-center justify-center transition ${
                  flipped.includes(card.id) || matched.includes(card.id)
                    ? 'bg-white'
                    : 'bg-blue-300 hover:bg-blue-200'
                }`}
              >
                {(flipped.includes(card.id) || matched.includes(card.id)) ? card.emoji : '?'}
              </button>
            ))}
          </div>
          {matched.length === 16 && <div className="mt-6 text-white text-2xl font-bold">축하합니다! 🎉</div>}
        </div>
      </div>
    );
  };

  const TetrisGame = () => {
    const [board, setBoard] = useState(Array(20).fill(null).map(() => Array(10).fill(0)));
    const [piece, setPiece] = useState(null);
    const [pos, setPos] = useState({ x: 4, y: 0 });
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [started, setStarted] = useState(false);

    const shapes = {
      I: [[1,1,1,1]], O: [[1,1],[1,1]], T: [[0,1,0],[1,1,1]],
      S: [[0,1,1],[1,1,0]], Z: [[1,1,0],[0,1,1]], J: [[1,0,0],[1,1,1]], L: [[0,0,1],[1,1,1]]
    };
    const colors = { I: 'bg-cyan-400', O: 'bg-yellow-400', T: 'bg-purple-500', S: 'bg-green-500', Z: 'bg-red-500', J: 'bg-blue-500', L: 'bg-orange-500' };

    const newPiece = useCallback(() => {
      const types = Object.keys(shapes);
      const t = types[Math.floor(Math.random() * types.length)];
      return { type: t, shape: shapes[t] };
    }, []);

    const reset = useCallback(() => {
      setBoard(Array(20).fill(null).map(() => Array(10).fill(0)));
      setPiece(newPiece());
      setPos({ x: 4, y: 0 });
      setScore(0);
      setGameOver(false);
      setStarted(false);
    }, [newPiece]);

    useEffect(() => { if (!piece) setPiece(newPiece()); }, [piece, newPiece]);

    const collides = useCallback((p, po, b) => {
      if (!p) return true;
      for (let y = 0; y < p.shape.length; y++) {
        for (let x = 0; x < p.shape[y].length; x++) {
          if (p.shape[y][x]) {
            const ny = po.y + y, nx = po.x + x;
            if (ny >= 20 || nx < 0 || nx >= 10 || (ny >= 0 && b[ny][nx])) return true;
          }
        }
      }
      return false;
    }, []);

    const merge = useCallback(() => {
      if (!piece) return;
      const nb = board.map(r => [...r]);
      piece.shape.forEach((row, y) => {
        row.forEach((cell, x) => {
          if (cell && pos.y + y >= 0) nb[pos.y + y][pos.x + x] = colors[piece.type];
        });
      });
      let lines = 0;
      for (let y = 19; y >= 0; y--) {
        if (nb[y].every(c => c !== 0)) { nb.splice(y, 1); nb.unshift(Array(10).fill(0)); lines++; y++; }
      }
      setScore(s => s + lines * 100);
      setBoard(nb);
      const np = newPiece(), npo = { x: 4, y: 0 };
      if (collides(np, npo, nb)) setGameOver(true);
      else { setPiece(np); setPos(npo); }
    }, [board, piece, pos, newPiece, collides, colors]);

    useEffect(() => {
      if (!started || gameOver || !piece) return;
      const t = setInterval(() => {
        const npo = { ...pos, y: pos.y + 1 };
        if (collides(piece, npo, board)) merge();
        else setPos(npo);
      }, 500);
      return () => clearInterval(t);
    }, [pos, piece, board, gameOver, started, collides, merge]);

    const rotate = useCallback(() => {
      if (!piece) return;
      const rot = piece.shape[0].map((_, i) => piece.shape.map(r => r[i]).reverse());
      const rp = { ...piece, shape: rot };
      if (!collides(rp, pos, board)) setPiece(rp);
    }, [piece, pos, board, collides]);

    const moveX = useCallback((dx) => {
      if (!piece) return;
      const npo = { ...pos, x: pos.x + dx };
      if (!collides(piece, npo, board)) setPos(npo);
    }, [piece, pos, board, collides]);

    useEffect(() => {
      const handle = (e) => {
        if (!started && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) setStarted(true);
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
          e.preventDefault();
          if (e.key === 'ArrowLeft') moveX(-1);
          if (e.key === 'ArrowRight') moveX(1);
          if (e.key === 'ArrowUp') rotate();
          if (e.key === 'ArrowDown') { const npo = { ...pos, y: pos.y + 1 }; if (!collides(piece, npo, board)) setPos(npo); }
        }
      };
      window.addEventListener('keydown', handle);
      return () => window.removeEventListener('keydown', handle);
    }, [moveX, rotate, pos, piece, board, collides, started]);

    const render = () => {
      const disp = board.map(r => [...r]);
      if (piece && pos.y >= 0) {
        piece.shape.forEach((row, y) => {
          row.forEach((cell, x) => {
            if (cell && pos.y + y >= 0 && pos.y + y < 20) disp[pos.y + y][pos.x + x] = colors[piece.type];
          });
        });
      }
      return disp;
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="flex justify-between items-center mb-6 w-80">
            <button onClick={() => setSelectedGame(null)} className="bg-white px-4 py-2 rounded-lg shadow">← 메뉴</button>
            <div className="text-white text-3xl font-bold">점수: {score}</div>
            <button onClick={reset} className="bg-white p-2 rounded-lg shadow"><RotateCcw size={24} /></button>
          </div>
          <div className="bg-gray-900 p-2 rounded-lg inline-block">
            <div className="grid grid-cols-10 gap-px">
              {render().map((row, y) => row.map((cell, x) => (
                <div key={`${y}-${x}`} className={`w-6 h-6 ${cell || 'bg-gray-800'} border border-gray-700`} />
              )))}
            </div>
          </div>
          <div className="mt-6 text-white text-lg">{gameOver ? '게임 오버!' : !started ? '방향키를 눌러 시작' : '← → 이동, ↑ 회전'}</div>
        </div>
      </div>
    );
  };

  const PongGame = () => {
    const [paddle, setPaddle] = useState(200);
    const [ball, setBall] = useState({ x: 250, y: 200, dx: 3, dy: 3 });
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [started, setStarted] = useState(false);

    const reset = () => {
      setPaddle(200);
      setBall({ x: 250, y: 200, dx: 3, dy: 3 });
      setScore(0);
      setGameOver(false);
      setStarted(false);
    };

    useEffect(() => {
      if (!started || gameOver) return;
      const t = setInterval(() => {
        setBall(prev => {
          let nx = prev.x + prev.dx, ny = prev.y + prev.dy;
          let ndx = prev.dx, ndy = prev.dy;
          if (nx < 0 || nx > 490) ndx = -ndx;
          if (ny < 0) ndy = -ndy;
          if (ny > 370 && nx > paddle && nx < paddle + 100) { ndy = -Math.abs(ndy); setScore(s => s + 1); }
          if (ny > 400) { setGameOver(true); return prev; }
          return { x: nx, y: ny, dx: ndx, dy: ndy };
        });
      }, 16);
      return () => clearInterval(t);
    }, [paddle, started, gameOver]);

    useEffect(() => {
      const handle = (e) => {
        if (!started && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) setStarted(true);
        if (e.key === 'ArrowLeft') setPaddle(p => Math.max(0, p - 20));
        if (e.key === 'ArrowRight') setPaddle(p => Math.min(400, p + 20));
      };
      window.addEventListener('keydown', handle);
      return () => window.removeEventListener('keydown', handle);
    }, [started]);

    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-500 to-red-600 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="flex justify-between items-center mb-6 w-96">
            <button onClick={() => setSelectedGame(null)} className="bg-white px-4 py-2 rounded-lg shadow">← 메뉴</button>
            <div className="text-white text-3xl font-bold">점수: {score}</div>
            <button onClick={reset} className="bg-white p-2 rounded-lg shadow"><RotateCcw size={24} /></button>
          </div>
          <div className="relative bg-gray-900 w-full max-w-md mx-auto" style={{ height: '400px' }}>
            <div className="absolute bg-white rounded-full" style={{ left: ball.x, top: ball.y, width: '10px', height: '10px' }} />
            <div className="absolute bg-blue-500" style={{ left: paddle, bottom: '10px', width: '100px', height: '10px' }} />
          </div>
          <div className="mt-6 text-white text-lg">{gameOver ? '게임 오버!' : !started ? '방향키를 눌러 시작' : '← → 이동'}</div>
        </div>
      </div>
    );
  };

  const FlappyGame = () => {
    const [bird, setBird] = useState(200);
    const [pipes, setPipes] = useState([{ x: 400, gap: 150, top: 100 }]);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [started, setStarted] = useState(false);

    const reset = () => {
      setBird(200);
      setPipes([{ x: 400, gap: 150, top: 100 }]);
      setScore(0);
      setGameOver(false);
      setStarted(false);
    };

    useEffect(() => {
      if (!started || gameOver) return;
      const t = setInterval(() => {
        setBird(b => Math.min(380, b + 3));
        setPipes(ps => {
          const np = ps.map(p => ({ ...p, x: p.x - 3 })).filter(p => p.x > -60);
          if (np.length === 0 || np[np.length - 1].x < 200) {
            np.push({ x: 400, gap: 150, top: Math.random() * 150 + 50 });
          }
          np.forEach(p => {
            if (p.x === 100) setScore(s => s + 1);
            if (p.x < 130 && p.x > 70) {
              if (bird < p.top || bird > p.top + p.gap) setGameOver(true);
            }
          });
          return np;
        });
        if (bird >= 380 || bird <= 0) setGameOver(true);
      }, 16);
      return () => clearInterval(t);
    }, [bird, started, gameOver]);

    useEffect(() => {
      const handle = (e) => {
        if (e.key === ' ') {
          e.preventDefault();
          if (!started) setStarted(true);
          if (!gameOver) setBird(b => Math.max(0, b - 50));
        }
      };
      window.addEventListener('keydown', handle);
      return () => window.removeEventListener('keydown', handle);
    }, [started, gameOver]);

    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="flex justify-between items-center mb-6 w-96">
            <button onClick={() => setSelectedGame(null)} className="bg-white px-4 py-2 rounded-lg shadow">← 메뉴</button>
            <div className="text-white text-3xl font-bold">점수: {score}</div>
            <button onClick={reset} className="bg-white p-2 rounded-lg shadow"><RotateCcw size={24} /></button>
          </div>
          <div className="relative bg-gradient-to-b from-cyan-200 to-green-300 w-full max-w-md mx-auto overflow-hidden" style={{ height: '400px' }}>
            <div className="absolute bg-yellow-400 rounded-full" style={{ left: '100px', top: bird, width: '30px', height: '30px' }} />
            {pipes.map((p, i) => (
              <div key={i}>
                <div className="absolute bg-green-600" style={{ left: p.x, top: 0, width: '60px', height: p.top }} />
                <div className="absolute bg-green-600" style={{ left: p.x, top: p.top + p.gap, width: '60px', height: 400 - p.top - p.gap }} />
              </div>
            ))}
          </div>
          <div className="mt-6 text-white text-lg">{gameOver ? '게임 오버!' : !started ? '스페이스바를 눌러 시작' : '스페이스바로 점프'}</div>
        </div>
      </div>
    );
  };

  if (selectedGame === '2048') return <Game2048 />;
  if (selectedGame === 'snake') return <SnakeGame />;
  if (selectedGame === 'memory') return <MemoryGame />;
  if (selectedGame === 'tetris') return <TetrisGame />;
  if (selectedGame === 'pong') return <PongGame />;
  if (selectedGame === 'flappy') return <FlappyGame />;
  return <GameMenu />;
};

export default MiniGamesCollection;
