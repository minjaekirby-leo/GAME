import React, { useState, useEffect, useRef } from 'react';

const BreakoutGame = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('ready');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const requestRef = useRef();
  const keysRef = useRef({});
  
  const [ball, setBall] = useState({ x: 400, y: 300, dx: 4, dy: -4, radius: 8 });
  const [paddle, setPaddle] = useState({ x: 350, y: 550, width: 100, height: 15 });
  const [bricks, setBricks] = useState([]);

  // 벽돌 초기화
  useEffect(() => {
    const newBricks = [];
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];
    
    for (let c = 0; c < 8; c++) {
      for (let r = 0; r < 5; r++) {
        newBricks.push({
          x: c * 100 + 35,
          y: r * 35 + 50,
          width: 90,
          height: 25,
          active: true,
          color: colors[r]
        });
      }
    }
    setBricks(newBricks);
  }, []);

  // 캔버스에 그리기
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // 배경
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, 800, 600);
    
    // 공
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.closePath();
    
    // 패들
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    
    // 벽돌
    bricks.forEach(brick => {
      if (brick.active) {
        ctx.fillStyle = brick.color;
        ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);
      }
    });
  }, [ball, paddle, bricks]);

  // 게임 시작
  const startGame = () => {
    setBall({ x: 400, y: 300, dx: 4, dy: -4, radius: 8 });
    setPaddle({ x: 350, y: 550, width: 100, height: 15 });
    
    const newBricks = [];
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];
    
    for (let c = 0; c < 8; c++) {
      for (let r = 0; r < 5; r++) {
        newBricks.push({
          x: c * 100 + 35,
          y: r * 35 + 50,
          width: 90,
          height: 25,
          active: true,
          color: colors[r]
        });
      }
    }
    setBricks(newBricks);
    setScore(0);
    setLives(3);
    setGameState('playing');
  };

  // 게임 루프
  useEffect(() => {
    if (gameState !== 'playing') return;

    const animate = () => {
      setBall(prevBall => {
        let newBall = { ...prevBall };
        newBall.x += newBall.dx;
        newBall.y += newBall.dy;

        // 벽 충돌
        if (newBall.x + newBall.radius > 800 || newBall.x - newBall.radius < 0) {
          newBall.dx = -newBall.dx;
        }
        if (newBall.y - newBall.radius < 0) {
          newBall.dy = -newBall.dy;
        }

        // 패들 충돌
        if (
          newBall.y + newBall.radius > paddle.y &&
          newBall.x > paddle.x &&
          newBall.x < paddle.x + paddle.width
        ) {
          const hitPos = (newBall.x - paddle.x) / paddle.width;
          newBall.dx = (hitPos - 0.5) * 10;
          newBall.dy = -Math.abs(newBall.dy);
        }

        // 바닥에 떨어짐
        if (newBall.y + newBall.radius > 600) {
          setLives(prev => {
            const newLives = prev - 1;
            if (newLives <= 0) {
              setGameState('over');
            }
            return newLives;
          });
          return { x: 400, y: 300, dx: 4, dy: -4, radius: 8 };
        }

        return newBall;
      });

      // 벽돌 충돌
      setBricks(prevBricks => {
        const newBricks = [...prevBricks];
        let ballBounced = false;

        newBricks.forEach(brick => {
          if (brick.active && !ballBounced) {
            if (
              ball.x + ball.radius > brick.x &&
              ball.x - ball.radius < brick.x + brick.width &&
              ball.y + ball.radius > brick.y &&
              ball.y - ball.radius < brick.y + brick.height
            ) {
              brick.active = false;
              ballBounced = true;
              setScore(prev => prev + 10);
              setBall(prev => ({ ...prev, dy: -prev.dy }));
            }
          }
        });

        if (newBricks.every(b => !b.active)) {
          setGameState('win');
        }

        return newBricks;
      });

      // 패들 이동
      setPaddle(prev => {
        let newX = prev.x;
        if (keysRef.current['ArrowLeft'] && newX > 0) {
          newX -= 8;
        }
        if (keysRef.current['ArrowRight'] && newX + prev.width < 800) {
          newX += 8;
        }
        return { ...prev, x: newX };
      });

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [gameState, ball, paddle]);

  // 키보드 이벤트
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        keysRef.current[e.key] = true;
      }
      if (e.key === ' ') {
        e.preventDefault();
        if (gameState === 'playing') {
          setGameState('paused');
        } else if (gameState === 'paused') {
          setGameState('playing');
        }
      }
    };
    
    const handleKeyUp = (e) => {
      keysRef.current[e.key] = false;
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      <div className="mb-4 flex gap-8 text-white text-xl">
        <div>점수: <span className="font-bold text-yellow-400">{score}</span></div>
        <div>생명: <span className="font-bold text-red-400">{lives > 0 ? '❤️'.repeat(lives) : '💀'}</span></div>
      </div>
      
      <div className="relative">
        <canvas 
          ref={canvasRef} 
          width={800} 
          height={600}
          className="border-4 border-gray-700 rounded-lg shadow-2xl"
        />
        
        {gameState !== 'playing' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70 rounded-lg">
            <div className="text-center text-white">
              {gameState === 'ready' && (
                <>
                  <h2 className="text-4xl font-bold mb-4">벽돌깨기 게임</h2>
                  <p className="mb-4">← → 방향키로 패들 이동</p>
                  <p className="mb-6">스페이스바로 일시정지</p>
                  <button 
                    onClick={startGame}
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-xl font-bold transition"
                  >
                    게임 시작 🎮
                  </button>
                </>
              )}
              {gameState === 'paused' && (
                <>
                  <h2 className="text-4xl font-bold mb-4">일시정지</h2>
                  <p className="mb-6">스페이스바로 계속하기</p>
                </>
              )}
              {gameState === 'over' && (
                <>
                  <h2 className="text-4xl font-bold mb-4 text-red-500">게임 오버 😢</h2>
                  <p className="mb-4 text-2xl">최종 점수: {score}점</p>
                  <button 
                    onClick={startGame}
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-xl font-bold transition"
                  >
                    다시 시작
                  </button>
                </>
              )}
              {gameState === 'win' && (
                <>
                  <h2 className="text-4xl font-bold mb-4 text-green-500">승리! 🎉</h2>
                  <p className="mb-4 text-2xl">최종 점수: {score}점</p>
                  <button 
                    onClick={startGame}
                    className="px-8 py-3 bg-green-600 hover:bg-green-700 rounded-lg text-xl font-bold transition"
                  >
                    다시 도전
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-4 text-gray-400 text-sm">
        방향키로 패들 이동 | 스페이스바로 일시정지
      </div>
    </div>
  );
};

export default BreakoutGame;
