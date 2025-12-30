import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Trophy, Volume2 } from 'lucide-react';

const RacingGame = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('menu');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [speed, setSpeed] = useState(5);
  const [distance, setDistance] = useState(0);
  const [currentStage, setCurrentStage] = useState(1);
  const [totalScore, setTotalScore] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [fuel, setFuel] = useState(100);
  const [coins, setCoins] = useState(0);
  const [invincible, setInvincible] = useState(false);
  const [invincibleTime, setInvincibleTime] = useState(0);
  const [showWarpMenu, setShowWarpMenu] = useState(false);
  const FINISH_LINE = 2000;
  
  const engineSoundRef = useRef(null);
  
  const gameRef = useRef({
    playerX: 0,
    roadOffset: 0,
    obstacles: [],
    frameCount: 0,
    keys: {},
    totalDistance: 0,
    treasure: null,
    coins: [],
    gasStations: [],
    shield: null,
    lastGasStationFrame: -1000
  });

  // 소리 효과 생성
  const playSound = (type) => {
    if (!soundEnabled) return;
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'crash') {
      // 충돌음 - 낮은 폭발음
      oscillator.frequency.setValueAtTime(100, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(30, audioContext.currentTime + 0.5);
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } else if (type === 'coin') {
      // 코인음 - 띠링
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(1200, audioContext.currentTime + 0.1);
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } else if (type === 'refuel') {
      // 주유음 - 쏴아아아
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.5);
      gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } else if (type === 'treasure') {
      // 보물상자음 - 반짝반짝
      [523, 659, 784, 1047].forEach((freq, i) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.frequency.setValueAtTime(freq, audioContext.currentTime + i * 0.1);
        gain.gain.setValueAtTime(0.2, audioContext.currentTime + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + i * 0.1 + 0.3);
        osc.start(audioContext.currentTime + i * 0.1);
        osc.stop(audioContext.currentTime + i * 0.1 + 0.3);
      });
    }
  };

  // 배경음악 (간단한 멜로디) - 엔진 소리처럼
  const playBGM = () => {
    if (!soundEnabled) return;
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // 엔진 소리 (지속적인 낮은 웅웅 소리) - 계속 반복
    const playEngineLoop = () => {
      const engineOsc = audioContext.createOscillator();
      const engineGain = audioContext.createGain();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.setValueAtTime(80, audioContext.currentTime);
      engineOsc.frequency.linearRampToValueAtTime(110, audioContext.currentTime + 1.5);
      engineOsc.frequency.linearRampToValueAtTime(80, audioContext.currentTime + 3);
      engineOsc.connect(engineGain);
      engineGain.connect(audioContext.destination);
      engineGain.gain.setValueAtTime(0.25, audioContext.currentTime);
      engineOsc.start(audioContext.currentTime);
      engineOsc.stop(audioContext.currentTime + 3);
      
      // 3초마다 반복
      engineSoundRef.current = setTimeout(() => {
        if (soundEnabled) playEngineLoop();
      }, 3000);
    };
    
    playEngineLoop();
    
    // 배경 멜로디 - 레이싱 느낌의 반복 멜로디
    const playMelody = () => {
      // 도미솔도 패턴 (C-E-G-C)
      const melody = [
        { note: 262, time: 0 },    // 도
        { note: 330, time: 300 },  // 미
        { note: 392, time: 600 },  // 솔
        { note: 523, time: 900 },  // 높은 도
        { note: 392, time: 1200 }, // 솔
        { note: 330, time: 1500 }, // 미
        { note: 262, time: 1800 }, // 도
        { note: 294, time: 2100 }  // 레
      ];
      
      melody.forEach(({ note, time }) => {
        setTimeout(() => {
          const osc = audioContext.createOscillator();
          const gain = audioContext.createGain();
          osc.connect(gain);
          gain.connect(audioContext.destination);
          osc.frequency.setValueAtTime(note, audioContext.currentTime);
          gain.gain.setValueAtTime(0.12, audioContext.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.25);
          osc.start(audioContext.currentTime);
          osc.stop(audioContext.currentTime + 0.25);
        }, time);
      });
      
      // 2.5초마다 멜로디 반복
      setTimeout(() => {
        if (soundEnabled) playMelody();
      }, 2500);
    };
    
    playMelody();
  };
  
  // 엔진 소리 정지
  const stopEngineSound = () => {
    if (engineSoundRef.current) {
      clearTimeout(engineSoundRef.current);
      engineSoundRef.current = null;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const game = gameRef.current;
    
    const handleKeyDown = (e) => {
      // Shift 키로 스테이지 선택 메뉴 토글
      if (e.key === 'Shift' && gameState === 'playing') {
        e.preventDefault();
        setShowWarpMenu(prev => !prev);
        return;
      }
      
      // 스테이지 선택 메뉴가 열려있을 때 숫자 키로 이동
      if (showWarpMenu && gameState === 'playing') {
        const num = parseInt(e.key);
        if (num >= 1 && num <= 9) {
          jumpToStage(num);
          return;
        } else if (e.key === '0') {
          jumpToStage(10);
          return;
        }
      }
      
      game.keys[e.key] = true;
      if (e.key === ' ' && gameState === 'menu') {
        startGame();
      }
    };
    
    const handleKeyUp = (e) => {
      game.keys[e.key] = false;
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, showWarpMenu]);

  const startGame = () => {
    const game = gameRef.current;
    game.playerX = 0;
    game.roadOffset = 0;
    game.obstacles = [];
    game.frameCount = 0;
    game.totalDistance = 0;
    game.treasure = null;
    game.coins = [];
    game.gasStations = [];
    game.shield = null;
    game.lastGasStationFrame = -1000;
    setScore(0);
    setTotalScore(0);
    setCurrentStage(1);
    setSpeed(5);
    setDistance(0);
    setFuel(100);
    setCoins(0);
    setInvincible(false);
    setInvincibleTime(0);
    setGameState('playing');
    stopEngineSound(); // 기존 엔진 소리 정지
    playBGM(); // 새로 시작
  };

  const startNextStage = () => {
    const game = gameRef.current;
    game.playerX = 0;
    game.roadOffset = 0;
    game.obstacles = [];
    game.frameCount = 0;
    game.totalDistance = 0;
    game.treasure = null;
    game.coins = [];
    game.gasStations = [];
    game.shield = null;
    setDistance(0);
    setSpeed(4 + currentStage * 0.8);
    setInvincible(false);
    setInvincibleTime(0);
    setGameState('playing');
    stopEngineSound(); // 기존 엔진 소리 정지
    playBGM(); // 새로 시작
  };

  const getObstacleType = (stage) => {
    const types = [
      ['car', 'truck'],
      ['car', 'bus'],
      ['car', 'taxi'],
      ['truck', 'bus'],
      ['car', 'police'],
      ['truck', 'ambulance'],
      ['car', 'truck', 'bus'],
      ['police', 'ambulance', 'fire'],
      ['car', 'truck', 'bus', 'taxi'],
      ['all']
    ];
    const stageTypes = types[stage - 1] || types[0];
    return stageTypes[Math.floor(Math.random() * stageTypes.length)];
  };

  useEffect(() => {
    if (gameState !== 'playing') return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const game = gameRef.current;
    
    let animationId;
    
    const gameLoop = () => {
      // 레벨 선택 메뉴가 열려있으면 게임 멈춤
      if (showWarpMenu) {
        draw(ctx, game);
        animationId = requestAnimationFrame(gameLoop);
        return;
      }
      
      game.frameCount++;
      
      // 거리 증가
      game.totalDistance += speed * 0.1;
      setDistance(Math.floor(game.totalDistance));
      
      // 무적 시간 감소
      if (invincibleTime > 0) {
        setInvincibleTime(t => {
          const newTime = Math.max(0, t - 1/60);
          if (newTime === 0) setInvincible(false);
          return newTime;
        });
      }
      
      // 연료 소모
      setFuel(f => {
        const newFuel = Math.max(0, f - 0.05);
        if (newFuel === 0) {
          stopEngineSound(); // 연료 고갈 시 엔진 소리 정지
          setGameState('gameOver');
        }
        return newFuel;
      });
      
      // 골인 체크
      if (game.totalDistance >= FINISH_LINE) {
        if (currentStage < 10) {
          // 다음 스테이지로
          setTotalScore(prev => prev + score);
          setFuel(100); // 연료 가득 채우기
          setCurrentStage(prev => prev + 1); // 여기서 스테이지 증가!
          setGameState('stageClear');
        } else {
          // 레벨 10 완료 - 보물상자 생성!
          if (!game.treasure) {
            game.treasure = { x: 0, y: -100, opened: false };
          }
        }
        return;
      }
      
      // 보물상자 처리 (레벨 10)
      if (game.treasure && !game.treasure.opened) {
        game.treasure.y += speed;
        
        // 보물상자와 충돌
        if (Math.abs(game.treasure.x - game.playerX) < 40 && 
            game.treasure.y > 400 && game.treasure.y < 500) {
          game.treasure.opened = true;
          playSound('treasure');
          
          // 코인 폭발 효과
          for (let i = 0; i < 30; i++) {
            game.coins.push({
              x: 300 + game.playerX + (Math.random() - 0.5) * 200,
              y: 450,
              vx: (Math.random() - 0.5) * 10,
              vy: -Math.random() * 15 - 5
            });
          }
          
          setTimeout(() => {
            setTotalScore(prev => prev + score);
            setGameState('gameClear');
            if (totalScore + score > bestScore) setBestScore(totalScore + score);
          }, 3000);
        }
      }
      
      // 떨어지는 코인 애니메이션
      game.coins = game.coins.filter(coin => {
        coin.x += coin.vx;
        coin.y += coin.vy;
        coin.vy += 0.5; // 중력
        return coin.y < 600;
      });
      
      // 플레이어 이동
      if (game.keys['ArrowLeft'] || game.keys['a']) {
        game.playerX = Math.max(-150, game.playerX - 5);
      }
      if (game.keys['ArrowRight'] || game.keys['d']) {
        game.playerX = Math.min(150, game.playerX + 5);
      }
      
      // 도로 애니메이션
      game.roadOffset += speed;
      if (game.roadOffset > 40) game.roadOffset = 0;
      
      // 주유소 생성 (200프레임마다, 장애물과 분리)
      if (game.frameCount % 200 === 0 && game.frameCount % 400 !== 0) {
        const lanes = [-120, -40, 40, 120];
        const lane = lanes[Math.floor(Math.random() * lanes.length)];
        game.gasStations.push({ x: lane, y: -50 });
        game.lastGasStationFrame = game.frameCount; // 마지막 주유소 생성 프레임 기록
      }
      
      // 무적 아이템 생성 (스테이지 중간쯤)
      if (game.totalDistance >= FINISH_LINE / 2 && game.totalDistance < FINISH_LINE / 2 + 10 && !game.shield) {
        const lanes = [-120, -40, 40, 120];
        const lane = lanes[Math.floor(Math.random() * lanes.length)];
        game.shield = { x: lane, y: -50 };
      }
      
      // 무적 아이템 이동 및 수집
      if (game.shield) {
        game.shield.y += speed;
        
        if (game.shield.y > 600) {
          game.shield = null;
        } else if (Math.abs(game.shield.x - game.playerX) < 40 && 
                   game.shield.y > 400 && game.shield.y < 500) {
          playSound('shield');
          setInvincible(true);
          setInvincibleTime(30);
          game.shield = null;
        }
      }
      
      // 주유소 이동 및 상호작용
      game.gasStations = game.gasStations.filter(station => {
        station.y += speed;
        
        if (station.y > 600) return false;
        
        // 주유소와 접촉 - 1코인당 20%씩 즉시 주유
        if (Math.abs(station.x - game.playerX) < 50 && 
            station.y > 350 && station.y < 550) {
          if (coins >= 1) {
            const coinsToUse = Math.min(coins, Math.ceil((100 - fuel) / 20));
            if (coinsToUse > 0) {
              setCoins(c => c - coinsToUse);
              setFuel(f => Math.min(100, f + coinsToUse * 20));
              playSound('refuel');
            }
          }
          return false; // 주유소 제거
        }
        
        return true;
      });
      
      // 장애물 생성
      if (!game.treasure) {
        const spawnRate = Math.max(30, 70 - currentStage * 4);
        const framesSinceGasStation = game.frameCount - game.lastGasStationFrame;
        
        // 주유소 생성 후 100프레임 동안은 장애물 생성 안 함 (주유소 근처 안전 구역)
        if (game.frameCount % spawnRate === 0 && 
            game.frameCount % 200 !== 0 && 
            framesSinceGasStation > 100) {
          const lanes = [-120, -40, 40, 120];
          const lane = lanes[Math.floor(Math.random() * lanes.length)];
          const obstacleChance = Math.min(0.9, 0.6 + currentStage * 0.03);
          const obsType = Math.random() > obstacleChance ? 'coin' : getObstacleType(currentStage);
          game.obstacles.push({ x: lane, y: -50, type: obsType });
        }
      }
      
      // 장애물 이동 및 충돌 체크
      game.obstacles = game.obstacles.filter(obs => {
        obs.y += speed;
        
        if (obs.y > 600) return false;
        
        // 충돌 감지 (무적이 아닐 때만)
        if (!invincible && obs.type !== 'coin' && 
            Math.abs(obs.x - game.playerX) < 50 && 
            obs.y > 390 && obs.y < 510) {
          playSound('crash');
          stopEngineSound(); // 충돌 시 엔진 소리 정지
          setGameState('gameOver');
          if (score > bestScore) setBestScore(score);
          return false;
        }
        
        // 코인 수집
        if (obs.type === 'coin' && 
            Math.abs(obs.x - game.playerX) < 30 && 
            obs.y > 415 && obs.y < 485) {
          playSound('coin');
          setScore(s => s + 10);
          setCoins(c => c + 1);
          setSpeed(sp => Math.min(12, sp + 0.1));
          return false;
        }
        
        return true;
      });
      
      // 점수 증가
      if (game.frameCount % 10 === 0) {
        setScore(s => s + 1);
      }
      
      draw(ctx, game);
      animationId = requestAnimationFrame(gameLoop);
    };
    
    gameLoop();
    
    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [gameState, speed, score, bestScore, currentStage, totalScore, coins, fuel, invincible, invincibleTime, showWarpMenu]);

  const draw = (ctx, game) => {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    
    // 스테이지별 차량 색상
    const carColors = [
      '#FF3B3B', // 레벨 1: 빨강
      '#FF6B35', // 레벨 2: 주황
      '#FFD700', // 레벨 3: 금색
      '#00FF00', // 레벨 4: 초록
      '#00BFFF', // 레벨 5: 하늘색
      '#8A2BE2', // 레벨 6: 보라
      '#FF1493', // 레벨 7: 핑크
      '#FF4500', // 레벨 8: 빨강-주황
      '#FFFFFF', // 레벨 9: 흰색
      '#000000'  // 레벨 10: 검정
    ];
    
    const playerCarColor = carColors[currentStage - 1] || carColors[0];
    
    // 배경
    const themes = [
      { sky1: '#87CEEB', sky2: '#E0F6FF', mountain: '#8B7355', road: '#404040' },
      { sky1: '#FFB6C1', sky2: '#FFF0F5', mountain: '#CD853F', road: '#404040' },
      { sky1: '#87CEEB', sky2: '#E0F6FF', mountain: '#228B22', road: '#404040' },
      { sky1: '#FF8C00', sky2: '#FFD700', mountain: '#8B4513', road: '#404040' },
      { sky1: '#1a1f3a', sky2: '#0a0e27', mountain: '#1a1a2e', road: '#2a2a2a' },
      { sky1: '#4B0082', sky2: '#8B008B', mountain: '#2F4F4F', road: '#2a2a2a' },
      { sky1: '#000428', sky2: '#004e92', mountain: '#1a1a2e', road: '#1a1a1a' },
      { sky1: '#FF1493', sky2: '#FF69B4', mountain: '#8B008B', road: '#2a2a2a' },
      { sky1: '#2C3E50', sky2: '#34495E', mountain: '#1a1a2e', road: '#1a1a1a' },
      { sky1: '#000000', sky2: '#1a1a1a', mountain: '#0a0a0a', road: '#0a0a0a' }
    ];
    
    const theme = themes[currentStage - 1] || themes[0];
    
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, theme.sky1);
    gradient.addColorStop(1, theme.sky2);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    
    if (currentStage >= 5) {
      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 50; i++) {
        const x = (i * 37 + game.frameCount * 0.5) % w;
        const y = (i * 23) % 200;
        ctx.fillRect(x, y, 2, 2);
      }
      
      ctx.fillStyle = currentStage >= 8 ? '#FF6347' : '#F0E68C';
      ctx.beginPath();
      ctx.arc(500, 100, 40, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.fillStyle = theme.mountain;
    ctx.beginPath();
    ctx.moveTo(0, 200);
    ctx.lineTo(200, 100 + currentStage * 5);
    ctx.lineTo(400, 200);
    ctx.lineTo(0, 200);
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(300, 200);
    ctx.lineTo(500, 80 + currentStage * 3);
    ctx.lineTo(700, 200);
    ctx.lineTo(300, 200);
    ctx.fill();
    
    ctx.fillStyle = theme.road;
    ctx.fillRect(100, 0, 400, h);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(100, 0, 10, h);
    ctx.fillRect(490, 0, 10, h);
    
    const distanceToFinish = FINISH_LINE - game.totalDistance;
    if (distanceToFinish < 100 && !game.treasure) {
      const finishY = h - (distanceToFinish * 6);
      if (finishY > 0 && finishY < h) {
        for (let i = 0; i < 20; i++) {
          const isBlack = Math.floor(i / 2) % 2 === 0;
          ctx.fillStyle = isBlack ? '#000000' : '#FFFFFF';
          ctx.fillRect(100 + (i % 10) * 40, finishY - 20 + Math.floor(i / 10) * 20, 40, 20);
        }
      }
    }
    
    ctx.fillStyle = '#FFFF00';
    for (let y = -game.roadOffset; y < h; y += 40) {
      ctx.fillRect(295, y, 10, 20);
    }
    
    // 보물상자 그리기
    if (game.treasure) {
      const tx = w / 2 + game.treasure.x;
      const ty = game.treasure.y;
      
      if (!game.treasure.opened) {
        // 닫힌 보물상자
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(tx - 30, ty - 20, 60, 40);
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(tx - 25, ty - 15, 50, 5);
        ctx.fillRect(tx - 5, ty - 20, 10, 15);
      } else {
        // 열린 보물상자
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(tx - 30, ty, 60, 20);
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(tx - 30, ty - 30, 60, 10);
      }
    }
    
    // 떨어지는 코인들
    game.coins.forEach(coin => {
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.arc(coin.x, coin.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFA500';
      ctx.beginPath();
      ctx.arc(coin.x, coin.y, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // 주유소 그리기
    game.gasStations.forEach(station => {
      const sx = w / 2 + station.x;
      const sy = station.y;
      
      // 주유소 건물
      ctx.fillStyle = '#00AA00';
      ctx.fillRect(sx - 35, sy - 30, 70, 60);
      
      // 지붕
      ctx.fillStyle = '#FF0000';
      ctx.beginPath();
      ctx.moveTo(sx - 40, sy - 30);
      ctx.lineTo(sx, sy - 50);
      ctx.lineTo(sx + 40, sy - 30);
      ctx.closePath();
      ctx.fill();
      
      // 주유기
      ctx.fillStyle = '#FFD700';
      ctx.fillRect(sx - 10, sy, 20, 30);
      ctx.fillStyle = '#000000';
      ctx.fillRect(sx - 8, sy + 5, 16, 10);
      
      // "⛽" 표시
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('⛽', sx, sy + 15);
      
      // "5코인" 표시
      ctx.fillStyle = '#FFFF00';
      ctx.font = 'bold 12px Arial';
      ctx.fillText('1💰=20%', sx, sy - 35);
    });
    
    // 무적 아이템 그리기
    if (game.shield) {
      const sx = w / 2 + game.shield.x;
      const sy = game.shield.y;
      
      // 반짝이는 효과
      const pulse = Math.sin(game.frameCount * 0.2) * 0.3 + 0.7;
      
      // 별 모양 방패
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(game.frameCount * 0.05);
      
      ctx.fillStyle = `rgba(255, 215, 0, ${pulse})`;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI / 4);
        const radius = i % 2 === 0 ? 20 : 10;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      
      // 방패 표시
      ctx.fillStyle = '#00FFFF';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('🛡️', 0, 8);
      
      ctx.restore();
    }
    
    // 클리어 텍스트
    if (game.treasure && game.treasure.opened) {
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 80px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('클리어!', w / 2, h / 2);
    }
    
    // 플레이어 차량
    const playerY = 450;
    const playerCenterX = w / 2 + game.playerX;
    
    // 무적 상태일 때 반짝이는 효과
    if (invincible) {
      const glowPulse = Math.sin(game.frameCount * 0.3) * 0.5 + 0.5;
      ctx.shadowBlur = 20;
      ctx.shadowColor = `rgba(0, 255, 255, ${glowPulse})`;
      
      // 방패 링
      ctx.strokeStyle = `rgba(0, 255, 255, ${glowPulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(playerCenterX, playerY + 10, 40, 0, Math.PI * 2);
      ctx.stroke();
    }
    
    // 차체
    ctx.fillStyle = playerCarColor;
    ctx.fillRect(playerCenterX - 25, playerY - 20, 50, 60);
    
    // 레벨 10 검정차는 테두리 추가
    if (currentStage === 10) {
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 2;
      ctx.strokeRect(playerCenterX - 25, playerY - 20, 50, 60);
    }
    
    // 앞유리
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(playerCenterX - 20, playerY - 15, 40, 20);
    
    // 바퀴
    ctx.fillStyle = '#000000';
    ctx.fillRect(playerCenterX - 25, playerY - 15, 8, 20);
    ctx.fillRect(playerCenterX + 17, playerY - 15, 8, 20);
    ctx.fillRect(playerCenterX - 25, playerY + 15, 8, 20);
    ctx.fillRect(playerCenterX + 17, playerY + 15, 8, 20);
    
    // 무적 상태 초기화
    if (invincible) {
      ctx.shadowBlur = 0;
    };
    
    // 장애물 그리기
    game.obstacles.forEach(obs => {
      const obsX = w / 2 + obs.x;
      
      if (obs.type === 'coin') {
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(obsX, obs.y, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFA500';
        ctx.beginPath();
        ctx.arc(obsX, obs.y, 10, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.type === 'truck') {
        // 트럭
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(obsX - 28, obs.y - 30, 56, 80);
        ctx.fillStyle = '#D2691E';
        ctx.fillRect(obsX - 25, obs.y + 10, 50, 30);
      } else if (obs.type === 'bus') {
        // 버스
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(obsX - 28, obs.y - 25, 56, 70);
        ctx.fillStyle = '#87CEEB';
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(obsX - 20, obs.y - 20 + i * 20, 15, 15);
          ctx.fillRect(obsX + 5, obs.y - 20 + i * 20, 15, 15);
        }
      } else if (obs.type === 'taxi') {
        // 택시
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(obsX - 25, obs.y - 20, 50, 60);
        ctx.fillStyle = '#000000';
        ctx.fillRect(obsX - 15, obs.y - 25, 30, 5);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px Arial';
        ctx.fillText('TAXI', obsX, obs.y);
      } else if (obs.type === 'police') {
        // 경찰차
        ctx.fillStyle = '#0000FF';
        ctx.fillRect(obsX - 25, obs.y - 20, 50, 60);
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(obsX - 10, obs.y - 25, 8, 5);
        ctx.fillRect(obsX + 2, obs.y - 25, 8, 5);
      } else if (obs.type === 'ambulance') {
        // 앰뷸런스
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(obsX - 25, obs.y - 20, 50, 60);
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(obsX - 8, obs.y - 5, 16, 3);
        ctx.fillRect(obsX - 2, obs.y - 11, 4, 15);
      } else if (obs.type === 'fire') {
        // 소방차
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(obsX - 28, obs.y - 25, 56, 70);
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(obsX - 15, obs.y - 30, 8, 5);
        ctx.fillRect(obsX + 7, obs.y - 30, 8, 5);
      } else {
        // 일반 차량
        ctx.fillStyle = '#4169E1';
        ctx.fillRect(obsX - 25, obs.y - 20, 50, 60);
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(obsX - 20, obs.y + 5, 40, 20);
        ctx.fillStyle = '#000000';
        ctx.fillRect(obsX - 25, obs.y - 15, 8, 20);
        ctx.fillRect(obsX + 17, obs.y - 15, 8, 20);
      }
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      <div className="relative">
        <canvas 
          ref={canvasRef} 
          width={600} 
          height={600}
          className="border-4 border-gray-700 rounded-lg shadow-2xl"
        />
        
        {gameState === 'menu' && (
          <div className="absolute inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center rounded-lg">
            <h1 className="text-5xl font-bold text-white mb-4">🏎️ 레이싱 게임</h1>
            <p className="text-xl text-gray-300 mb-4">← → 또는 A D 키로 조종</p>
            <p className="text-lg text-yellow-400 mb-8">레벨 10 보물상자를 찾아라!</p>
            
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`flex items-center gap-2 mb-4 px-4 py-2 rounded-lg ${
                soundEnabled ? 'bg-green-600' : 'bg-gray-600'
              }`}
            >
              <Volume2 size={20} />
              소리: {soundEnabled ? 'ON' : 'OFF'}
            </button>
            
            <button
              onClick={startGame}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-lg text-xl transition"
            >
              <Play size={24} />
              게임 시작 (Space)
            </button>
            {bestScore > 0 && (
              <div className="mt-6 text-yellow-400 text-xl flex items-center gap-2">
                <Trophy size={24} />
                최고 점수: {bestScore}
              </div>
            )}
          </div>
        )}
        
        {gameState === 'playing' && (
          <>
            <div className="absolute top-4 left-4 bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg">
              <div className="text-sm text-yellow-400 mb-1">
                레벨 {currentStage} / 10
              </div>
              <div className="text-2xl font-bold">점수: {score}</div>
              <div className="text-sm text-gray-300">총점: {totalScore + score}</div>
              <div className="text-lg flex items-center gap-2">
                💰 코인: {coins}
              </div>
              
              {/* 무적 상태 표시 */}
              {invincible && (
                <div className="mt-2 bg-cyan-500 bg-opacity-30 px-3 py-1 rounded-lg border-2 border-cyan-400 animate-pulse">
                  <div className="text-cyan-300 font-bold flex items-center gap-2">
                    🛡️ 무적: {invincibleTime.toFixed(1)}초
                  </div>
                </div>
              )}
              
              {/* 연료 게이지 */}
              <div className="mt-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm">⛽ 연료:</span>
                  <span className={`text-sm font-bold ${fuel < 30 ? 'text-red-500 animate-pulse' : 'text-green-400'}`}>
                    {fuel.toFixed(0)}%
                  </span>
                </div>
                <div className="w-48 h-3 bg-gray-700 rounded-full border-2 border-gray-600">
                  <div 
                    className={`h-full rounded-full transition-all ${
                      fuel > 50 ? 'bg-green-500' : fuel > 30 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${fuel}%` }}
                  />
                </div>
                {fuel < 30 && (
                  <p className="text-xs text-red-400 mt-1">⚠️ 주유소를 찾으세요!</p>
                )}
              </div>
              
              <div className="text-lg mt-2">거리: {distance}m / {FINISH_LINE}m</div>
              <div className="text-sm">속도: {speed.toFixed(1)}</div>
              <div className="w-48 h-2 bg-gray-700 rounded-full mt-2">
                <div 
                  className="h-full bg-green-500 rounded-full transition-all"
                  style={{ width: `${(distance / FINISH_LINE) * 100}%` }}
                />
              </div>
              
              <div className="text-xs text-gray-400 mt-3 border-t border-gray-600 pt-2">
                💡 Shift: 레벨 선택
              </div>
            </div>
            
            {/* 레벨 선택 메뉴 */}
            {showWarpMenu && (
              <div className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center">
                <div className="bg-gray-900 border-4 border-purple-500 rounded-xl p-8">
                  <h3 className="text-4xl font-bold text-purple-400 mb-6 text-center">🎮 레벨 선택</h3>
                  <p className="text-white text-xl mb-6 text-center">이동할 레벨을 선택하세요</p>
                  
                  <div className="grid grid-cols-5 gap-4 mb-6">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                      <button
                        key={num}
                        onClick={() => jumpToStage(num)}
                        className={`w-16 h-16 text-2xl font-bold rounded-lg transition transform hover:scale-110 ${
                          num === currentStage 
                            ? 'bg-purple-600 text-white border-2 border-yellow-400' 
                            : 'bg-gray-700 text-white hover:bg-purple-500'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                  
                  <p className="text-gray-400 text-center">숫자 키 또는 클릭으로 선택</p>
                  <p className="text-gray-400 text-center text-sm mt-2">Shift를 다시 누르면 닫힘</p>
                </div>
              </div>
            )}
          </>
        )}
        
        {gameState === 'stageClear' && (
          <div className="absolute inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center rounded-lg">
            <div className="text-center mb-8">
              <h2 className="text-6xl font-bold text-green-400 mb-4 animate-bounce">
                🎉 레벨 {currentStage - 1} 클리어! 🎉
              </h2>
              <div className="bg-green-500 bg-opacity-20 border-4 border-green-400 rounded-xl p-6 mb-4">
                <p className="text-4xl text-white mb-3 font-bold">레벨 점수: {score}</p>
                <p className="text-3xl text-yellow-400 font-bold">총점: {totalScore}</p>
              </div>
              
              <div className="bg-cyan-500 bg-opacity-20 border-2 border-cyan-400 rounded-lg p-4 mb-4">
                <p className="text-2xl text-cyan-300 mb-2">🚗 다음: 레벨 {currentStage}</p>
                <p className="text-xl text-white">새로운 차량 색상으로 변경!</p>
                <p className="text-lg text-gray-300">난이도가 더욱 높아집니다</p>
              </div>
              
              <div className="bg-yellow-500 bg-opacity-20 border-2 border-yellow-400 rounded-lg p-4 mb-6">
                <p className="text-xl text-yellow-300">⛽ 연료 100% 충전 완료!</p>
              </div>
            </div>
            
            <button
              onClick={startNextStage}
              className="flex items-center gap-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-5 px-10 rounded-xl text-2xl transition transform hover:scale-105 animate-pulse shadow-2xl"
            >
              <Play size={32} />
              레벨 {currentStage} 시작!
            </button>
            
            <p className="text-gray-400 mt-6 text-lg">준비되면 버튼을 클릭하세요!</p>
          </div>
        )}
        
        {gameState === 'gameClear' && (
          <div className="absolute inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center rounded-lg">
            <h2 className="text-6xl font-bold text-yellow-400 mb-4">🏆 완전 클리어!</h2>
            <p className="text-4xl text-white mb-2">최종 총점: {totalScore}</p>
            <p className="text-xl text-green-400 mb-4">보물상자를 열었어요!</p>
            {totalScore === bestScore && totalScore > 0 && (
              <p className="text-2xl text-yellow-400 mb-6">🎉 새로운 최고 기록!</p>
            )}
            <button
              onClick={startGame}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-lg text-xl transition"
            >
              <RotateCcw size={24} />
              처음부터 다시
            </button>
          </div>
        )}
        
        {gameState === 'gameOver' && (
          <div className="absolute inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center rounded-lg">
            <h2 className="text-5xl font-bold text-red-500 mb-4">
              {fuel === 0 ? '⛽ 연료 부족!' : '💥 교통사고!'}
            </h2>
            {fuel === 0 && (
              <p className="text-xl text-yellow-400 mb-4">연료가 바닥났어요!</p>
            )}
            <p className="text-2xl text-gray-300 mb-2">레벨 {currentStage}에서 {fuel === 0 ? '정지' : '충돌'}</p>
            <p className="text-3xl text-white mb-2">현재 점수: {score}</p>
            <p className="text-2xl text-yellow-400 mb-2">총점: {totalScore + score}</p>
            <p className="text-xl text-gray-300 mb-2">주행 거리: {distance}m</p>
            <p className="text-lg text-green-400 mb-6">모은 코인: {coins}개</p>
            <button
              onClick={startGame}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-lg text-xl transition"
            >
              <RotateCcw size={24} />
              다시 시작
            </button>
          </div>
        )}
      </div>
      
      <div className="mt-6 text-center text-gray-400">
        <p>🚗 다양한 장애물을 피하고 💰 코인을 모으세요!</p>
        <p className="text-sm mt-2">⛽ 주유소에서 1코인당 20% 연료 즉시 충전!</p>
        <p className="text-sm">🛡️ 스테이지 중간에 무적 아이템 등장! (30초 무적)</p>
        <p className="text-sm">🎨 레벨마다 차량 색상이 변해요!</p>
      </div>
    </div>
  );
};

export default RacingGame;
