import React, { useState, useEffect, useRef } from 'react';

const FlappyBird = () => {
  const [birdY, setBirdY] = useState(250);
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState([]);
  const [score, setScore] = useState(0);
  const [stage, setStage] = useState(1);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [stageClear, setStageClear] = useState(false);
  const [highestStage, setHighestStage] = useState(1);
  const [invincible, setInvincible] = useState(false);
  const [cheatInput, setCheatInput] = useState('');
  const [paused, setPaused] = useState(false);
  const [showCheatPanel, setShowCheatPanel] = useState(false);
  const [cheatText, setCheatText] = useState('');
  const [showEnding, setShowEnding] = useState(false);
  const [babyBirdAnimation, setBabyBirdAnimation] = useState([0, 0, 0]);
  
  const gameLoopRef = useRef();
  const inputRef = useRef();
  
  const GRAVITY = 0.5;
  const JUMP_STRENGTH = -10;
  const BIRD_SIZE = 40;
  const PIPE_WIDTH = 60;
  const PIPE_GAP = 180;
  const GAME_WIDTH = 600;
  const GAME_HEIGHT = 600;
  const PIPES_PER_STAGE = 15;
  const PIPE_SPACING = 250;

  // 스테이지별 파이프 생성
  const generateStagePipes = (stageNum) => {
    const newPipes = [];
    const baseGap = PIPE_GAP - (stageNum - 1) * 10; // 스테이지가 올라갈수록 간격 좁아짐
    const actualGap = Math.max(baseGap, 120); // 최소 간격 120
    
    for (let i = 0; i < PIPES_PER_STAGE; i++) {
      const minTop = 50;
      const maxTop = GAME_HEIGHT - actualGap - 50;
      const gapTop = Math.random() * (maxTop - minTop) + minTop;
      
      newPipes.push({
        x: GAME_WIDTH + i * PIPE_SPACING + 200,
        gapTop,
        gap: actualGap,
        scored: false
      });
    }
    return newPipes;
  };

  useEffect(() => {
    if (gameStarted && !gameOver && !stageClear && !paused) {
      gameLoopRef.current = setInterval(() => {
        // 새 위치 업데이트
        setBirdVelocity(v => v + GRAVITY);
        setBirdY(y => {
          const newY = y + birdVelocity;
          
          // 무적 모드일 때는 화면 밖으로 나가지 않도록만 제한
          if (invincible) {
            if (newY > GAME_HEIGHT - BIRD_SIZE) return GAME_HEIGHT - BIRD_SIZE;
            if (newY < 0) return 0;
            return newY;
          }
          
          // 바닥이나 천장 충돌
          if (newY > GAME_HEIGHT - BIRD_SIZE || newY < 0) {
            endGame();
            return y;
          }
          
          return newY;
        });
        
        // 파이프 이동
        setPipes(currentPipes => {
          const newPipes = currentPipes.map(pipe => ({
            ...pipe,
            x: pipe.x - 3
          }));
          
          // 점수 계산
          newPipes.forEach(pipe => {
            if (!pipe.scored && pipe.x + PIPE_WIDTH < 100) {
              pipe.scored = true;
              setScore(s => s + 1);
            }
          });
          
          // 모든 파이프를 통과했는지 확인
          const allPassed = newPipes.every(pipe => pipe.x + PIPE_WIDTH < 100);
          if (allPassed && newPipes.length === PIPES_PER_STAGE) {
            if (stage < 10) {
              setStageClear(true);
              clearInterval(gameLoopRef.current);
            } else {
              // 10스테이지 클리어 - 엔딩 화면
              setShowEnding(true);
              clearInterval(gameLoopRef.current);
            }
          }
          
          return newPipes;
        });
      }, 20);
    }
    
    return () => {
      clearInterval(gameLoopRef.current);
    };
  }, [gameStarted, gameOver, stageClear, birdVelocity, stage, paused]);
  
  // 충돌 감지
  useEffect(() => {
    if (!gameStarted || gameOver || stageClear || invincible || paused) return;
    
    pipes.forEach(pipe => {
      const birdLeft = 80;
      const birdRight = 80 + BIRD_SIZE;
      const birdTop = birdY;
      const birdBottom = birdY + BIRD_SIZE;
      
      const pipeLeft = pipe.x;
      const pipeRight = pipe.x + PIPE_WIDTH;
      
      // 새가 파이프 영역에 있는지 확인
      if (birdRight > pipeLeft && birdLeft < pipeRight) {
        // 위쪽 파이프 또는 아래쪽 파이프와 충돌
        if (birdTop < pipe.gapTop || birdBottom > pipe.gapTop + pipe.gap) {
          endGame();
        }
      }
    });
  }, [birdY, pipes, gameStarted, gameOver, stageClear]);
  
  const jump = () => {
    if (gameOver || stageClear || paused) return;
    
    if (!gameStarted) {
      setGameStarted(true);
      setPipes(generateStagePipes(1));
    }
    
    setBirdVelocity(JUMP_STRENGTH);
  };
  
  const endGame = (allClear = false) => {
    setGameOver(true);
    clearInterval(gameLoopRef.current);
    
    if (allClear || stage > highestStage) {
      setHighestStage(stage);
    }
  };
  
  const nextStage = () => {
    const nextStageNum = stage + 1;
    setStage(nextStageNum);
    setStageClear(false);
    setBirdY(250);
    setBirdVelocity(0);
    setPipes(generateStagePipes(nextStageNum));
  };
  
  const resetGame = () => {
    setBirdY(250);
    setBirdVelocity(0);
    setPipes([]);
    setScore(0);
    setStage(1);
    setGameStarted(false);
    setGameOver(false);
    setStageClear(false);
    setPaused(false);
    setShowCheatPanel(false);
    setCheatText('');
    setShowEnding(false);
  };
  
  // 아기 새들 애니메이션
  useEffect(() => {
    if (showEnding) {
      const interval = setInterval(() => {
        setBabyBirdAnimation(prev => prev.map(() => Math.random()));
      }, 500);
      return () => clearInterval(interval);
    }
  }, [showEnding]);
  
  // 스페이스바로 치트 패널 열기
  const handleKeyDown = (e) => {
    if (e.key === ' ' && gameStarted && !gameOver && !stageClear) {
      e.preventDefault();
      setPaused(true);
      setShowCheatPanel(true);
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 100);
    }
  };
  
  // 치트 코드 제출
  const handleCheatSubmit = () => {
    if (cheatText === '민재') {
      setInvincible(true);
    }
    setCheatText('');
    setShowCheatPanel(false);
    setPaused(false);
  };
  
  // 치트 패널 닫기
  const closeCheatPanel = () => {
    setCheatText('');
    setShowCheatPanel(false);
    setPaused(false);
  };
  
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, gameOver, stageClear]);
  
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-sky-300 to-sky-400 p-4">
      <div className="mb-4 text-center">
        <h1 className="text-4xl font-bold text-white mb-2">플래피 버드</h1>
        <div className="flex gap-6 justify-center text-white text-xl">
          <div>스테이지: <span className="font-bold">{stage}/10</span></div>
          <div>통과: <span className="font-bold">{score}/{PIPES_PER_STAGE}</span></div>
          <div>최고: <span className="font-bold">Stage {highestStage}</span></div>
        </div>
        {invincible && (
          <div className="mt-2 text-yellow-300 font-bold text-xl animate-pulse">
            ⭐ 무적 모드 활성화! ⭐
          </div>
        )}
        {paused && !showCheatPanel && (
          <div className="mt-2 text-white font-bold text-lg">
            ⏸️ 일시정지
          </div>
        )}
      </div>
      
      <div 
        className="relative bg-sky-200 border-4 border-yellow-600 rounded-lg overflow-hidden cursor-pointer shadow-2xl"
        style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
        onClick={jump}
      >
        {/* 배경 구름 */}
        <div className="absolute top-10 left-20 w-16 h-10 bg-white rounded-full opacity-70"></div>
        <div className="absolute top-20 right-32 w-20 h-12 bg-white rounded-full opacity-70"></div>
        <div className="absolute top-40 left-40 w-14 h-8 bg-white rounded-full opacity-70"></div>
        
        {/* 새 */}
        <div 
          className="absolute w-10 h-10 transition-transform"
          style={{ 
            left: 80, 
            top: birdY,
            transform: `rotate(${Math.min(Math.max(birdVelocity * 3, -30), 90)}deg)`
          }}
        >
          <div className={`w-full h-full ${invincible ? 'bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 animate-pulse' : 'bg-yellow-400'} rounded-full border-2 ${invincible ? 'border-yellow-200' : 'border-yellow-600'} relative`}>
            <div className="absolute top-1 right-1 w-3 h-3 bg-white rounded-full">
              <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-black rounded-full"></div>
            </div>
            <div className="absolute -right-1 top-3 w-4 h-2 bg-orange-500 rounded-sm"></div>
            {invincible && (
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-yellow-300 text-xl">⭐</div>
            )}
          </div>
        </div>
        
        {/* 파이프 */}
        {pipes.map((pipe, i) => (
          <React.Fragment key={i}>
            {/* 위쪽 파이프 */}
            <div 
              className="absolute bg-green-600 border-4 border-green-700 rounded-b-lg"
              style={{
                left: pipe.x,
                top: 0,
                width: PIPE_WIDTH,
                height: pipe.gapTop
              }}
            >
              <div className="absolute bottom-0 left-0 right-0 h-6 bg-green-700"></div>
            </div>
            
            {/* 아래쪽 파이프 */}
            <div 
              className="absolute bg-green-600 border-4 border-green-700 rounded-t-lg"
              style={{
                left: pipe.x,
                top: pipe.gapTop + pipe.gap,
                width: PIPE_WIDTH,
                height: GAME_HEIGHT - pipe.gapTop - pipe.gap
              }}
            >
              <div className="absolute top-0 left-0 right-0 h-6 bg-green-700"></div>
            </div>
            
            {/* 파이프 번호 표시 */}
            {pipe.x > 0 && pipe.x < GAME_WIDTH && (
              <div 
                className="absolute text-white font-bold text-sm"
                style={{
                  left: pipe.x + PIPE_WIDTH / 2 - 10,
                  top: pipe.gapTop + pipe.gap / 2 - 10
                }}
              >
                {i + 1}
              </div>
            )}
          </React.Fragment>
        ))}
        
        {/* 시작 화면 */}
        {!gameStarted && !gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40">
            <div className="text-center text-white bg-black bg-opacity-50 p-6 rounded-lg">
              <div className="text-3xl font-bold mb-4">🎮 플래피 버드 챌린지</div>
              <div className="text-lg mb-2">10개의 스테이지를 클리어하세요!</div>
              <div className="text-sm mb-4">각 스테이지마다 15개의 파이프가 있습니다</div>
              <div className="text-xl font-bold">시작하려면 클릭!</div>
            </div>
          </div>
        )}
        
        {/* 스테이지 클리어 화면 */}
        {stageClear && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white p-8 rounded-lg text-center shadow-2xl">
              <div className="text-3xl font-bold text-green-600 mb-4">🎉 스테이지 클리어!</div>
              <div className="text-xl mb-2">Stage {stage} 완료</div>
              <div className="text-lg mb-6">통과한 파이프: {score}/{PIPES_PER_STAGE}</div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  nextStage();
                }}
                className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-lg transition-colors"
              >
                다음 스테이지로 →
              </button>
            </div>
          </div>
        )}
        
        {/* 게임 오버 화면 */}
        {gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white p-8 rounded-lg text-center shadow-2xl">
              <div className="text-3xl font-bold text-red-600 mb-4">게임 오버!</div>
              <div className="text-xl mb-2">도달 스테이지: <span className="font-bold text-blue-600">{stage}</span></div>
              <div className="text-lg mb-6">통과한 파이프: <span className="font-bold text-green-600">{score}/{PIPES_PER_STAGE}</span></div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  resetGame();
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-lg transition-colors"
              >
                처음부터 다시 시작
              </button>
            </div>
          </div>
        )}
        
        {/* 엔딩 화면 - 나무와 아기 새들 */}
        {showEnding && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-sky-300 to-green-200">
            {/* 나무 */}
            <div className="relative">
              {/* 나무 줄기 */}
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-16 h-48 bg-gradient-to-b from-amber-800 to-amber-900 rounded-t-lg">
                <div className="absolute top-4 left-2 w-2 h-8 bg-amber-700 rounded"></div>
                <div className="absolute top-12 right-2 w-2 h-6 bg-amber-700 rounded"></div>
              </div>
              
              {/* 나무 잎 */}
              <div className="absolute bottom-40 left-1/2 transform -translate-x-1/2">
                <div className="w-40 h-40 bg-green-600 rounded-full opacity-80"></div>
                <div className="absolute top-8 -left-8 w-32 h-32 bg-green-700 rounded-full opacity-80"></div>
                <div className="absolute top-8 -right-8 w-32 h-32 bg-green-700 rounded-full opacity-80"></div>
                <div className="absolute -top-4 left-12 w-28 h-28 bg-green-500 rounded-full opacity-80"></div>
              </div>
              
              {/* 둥지 */}
              <div className="absolute bottom-52 left-1/2 transform -translate-x-1/2 w-32 h-12 bg-amber-700 rounded-full border-4 border-amber-800">
                <div className="absolute inset-2 bg-amber-600 rounded-full"></div>
              </div>
              
              {/* 플레이어 새 (엄마/아빠 새) */}
              <div className="absolute bottom-56 left-1/2 transform -translate-x-1/2 -translate-x-16">
                <div className="w-12 h-12 bg-yellow-400 rounded-full border-2 border-yellow-600 relative">
                  <div className="absolute top-2 right-2 w-4 h-4 bg-white rounded-full">
                    <div className="absolute top-1 right-1 w-2 h-2 bg-black rounded-full"></div>
                  </div>
                  <div className="absolute -right-1 top-4 w-5 h-3 bg-orange-500 rounded-sm"></div>
                  <div className="absolute -top-3 left-4 text-2xl">❤️</div>
                </div>
              </div>
              
              {/* 아기 새 1 */}
              <div 
                className="absolute bottom-56 left-1/2 transform -translate-x-1/2 translate-x-2 transition-transform duration-300"
                style={{ transform: `translate(-50%, ${babyBirdAnimation[0] * -8}px) translateX(8px)` }}
              >
                <div className="w-8 h-8 bg-yellow-300 rounded-full border-2 border-yellow-500 relative">
                  <div className="absolute top-1 right-1 w-2 h-2 bg-black rounded-full"></div>
                  <div className="absolute -right-0.5 top-3 w-3 h-2 bg-orange-400 rounded-sm" 
                       style={{ transform: babyBirdAnimation[0] > 0.5 ? 'scaleY(1.2)' : 'scaleY(1)' }}>
                  </div>
                  <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs">삐약!</div>
                </div>
              </div>
              
              {/* 아기 새 2 */}
              <div 
                className="absolute bottom-56 left-1/2 transform -translate-x-1/2 translate-x-8 transition-transform duration-300"
                style={{ transform: `translate(-50%, ${babyBirdAnimation[1] * -8}px) translateX(32px)` }}
              >
                <div className="w-8 h-8 bg-yellow-300 rounded-full border-2 border-yellow-500 relative">
                  <div className="absolute top-1 right-1 w-2 h-2 bg-black rounded-full"></div>
                  <div className="absolute -right-0.5 top-3 w-3 h-2 bg-orange-400 rounded-sm"
                       style={{ transform: babyBirdAnimation[1] > 0.5 ? 'scaleY(1.2)' : 'scaleY(1)' }}>
                  </div>
                  <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs">삐약!</div>
                </div>
              </div>
              
              {/* 아기 새 3 */}
              <div 
                className="absolute bottom-56 left-1/2 transform -translate-x-1/2 -translate-x-4 transition-transform duration-300"
                style={{ transform: `translate(-50%, ${babyBirdAnimation[2] * -8}px) translateX(-16px)` }}
              >
                <div className="w-8 h-8 bg-yellow-300 rounded-full border-2 border-yellow-500 relative">
                  <div className="absolute top-1 right-1 w-2 h-2 bg-black rounded-full"></div>
                  <div className="absolute -right-0.5 top-3 w-3 h-2 bg-orange-400 rounded-sm"
                       style={{ transform: babyBirdAnimation[2] > 0.5 ? 'scaleY(1.2)' : 'scaleY(1)' }}>
                  </div>
                  <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs">삐약!</div>
                </div>
              </div>
              
              {/* 클리어 메시지 */}
              <div className="absolute -top-32 left-1/2 transform -translate-x-1/2 text-center">
                <div className="text-5xl font-bold text-yellow-600 mb-4 animate-bounce">🏆</div>
                <div className="text-3xl font-bold text-green-800 mb-2">전체 클리어!</div>
                <div className="text-xl text-green-700 mb-4">모든 여정을 마치고 가족에게 돌아왔어요!</div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    resetGame();
                  }}
                  className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-lg transition-colors shadow-lg mt-4"
                >
                  다시 도전하기
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* 치트 코드 입력 패널 */}
        {showCheatPanel && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-60">
            <div className="bg-white p-8 rounded-lg text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="text-2xl font-bold text-purple-600 mb-4">🎮 치트 코드 입력</div>
              <div className="text-sm text-gray-600 mb-4">비밀 코드를 입력하세요</div>
              <input
                ref={inputRef}
                type="text"
                value={cheatText}
                onChange={(e) => setCheatText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleCheatSubmit();
                  } else if (e.key === 'Escape') {
                    closeCheatPanel();
                  }
                }}
                className="border-2 border-purple-400 rounded-lg px-4 py-2 text-lg text-center mb-4 w-full focus:outline-none focus:border-purple-600"
                placeholder="코드 입력..."
                maxLength={10}
              />
              <div className="flex gap-2 justify-center">
                <button 
                  onClick={handleCheatSubmit}
                  className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                >
                  확인
                </button>
                <button 
                  onClick={closeCheatPanel}
                  className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                >
                  취소
                </button>
              </div>
              <div className="text-xs text-gray-500 mt-4">
                Enter: 확인 | Esc: 취소
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-4 text-white text-center max-w-md">
        <p className="text-sm">💡 클릭해서 새를 날려보세요!</p>
        <p className="text-xs mt-2 opacity-80">각 스테이지마다 15개의 파이프를 통과하면 다음 스테이지로!</p>
        <p className="text-xs mt-1 opacity-80">스테이지가 올라갈수록 파이프 간격이 좁아집니다 🔥</p>
        <p className="text-xs mt-2 opacity-60">🎮 비밀: 스페이스바를 눌러 치트 코드 입력!</p>
      </div>
    </div>
  );
};

export default FlappyBird;
