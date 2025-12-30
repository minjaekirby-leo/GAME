import React, { useState, useEffect, useRef } from 'react';

const ShootingGame = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('ready');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [level, setLevel] = useState(1);
  
  const playerRef = useRef({ x: 375, y: 500, width: 50, height: 50, speed: 7 });
  const bulletsRef = useRef([]);
  const enemyBulletsRef = useRef([]);
  const enemiesRef = useRef([]);
  const bossRef = useRef(null);
  const particlesRef = useRef([]);
  const keysRef = useRef({});
  const lastEnemySpawnRef = useRef(0);
  const enemySpawnRateRef = useRef(1000);
  const lastShotRef = useRef(0);
  const animationRef = useRef(null);
  const currentScoreRef = useRef(0);
  const currentLevelRef = useRef(1);
  const enemiesDestroyedRef = useRef(0);
  const levelCompleteRef = useRef(false);
  const finishLineYRef = useRef(-100);

  // 오디오 컨텍스트
  const audioContextRef = useRef(null);

  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
  };

  const playEngineSound = () => {
    if (!audioContextRef.current) return;
    
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(100, ctx.currentTime);
    oscillator.frequency.setValueAtTime(120, ctx.currentTime + 0.1);
    oscillator.frequency.setValueAtTime(100, ctx.currentTime + 0.2);
    
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.3);
  };

  const playShootSound = () => {
    if (!audioContextRef.current) return;
    
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.frequency.setValueAtTime(800, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.1);
  };

  const playExplosionSound = () => {
    if (!audioContextRef.current) return;
    
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(150, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.3);
    
    gainNode.gain.setValueAtTime(0.4, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.3);
  };

  const playAmbientSound = () => {
    if (!audioContextRef.current) return;
    
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(60, ctx.currentTime);
    
    gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 2);
  };

  const shootBullet = () => {
    const now = Date.now();
    if (now - lastShotRef.current > 200) {
      bulletsRef.current.push({
        x: playerRef.current.x + playerRef.current.width / 2 - 2.5,
        y: playerRef.current.y,
        width: 5,
        height: 15,
        speed: 10
      });
      lastShotRef.current = now;
      playShootSound();
    }
  };

  const getEnemyColor = (type) => {
    const colors = [
      '#ff4444', // 빨강
      '#4444ff', // 파랑
      '#ff44ff', // 보라
      '#ffaa44', // 주황
      '#44ff44', // 초록
    ];
    return colors[type % colors.length];
  };

  const spawnEnemy = () => {
    const size = 30 + Math.random() * 20;
    const type = Math.floor(Math.random() * 5);
    const canShoot = currentLevelRef.current >= 5;
    enemiesRef.current.push({
      x: Math.random() * (750 - size),
      y: -size,
      width: size,
      height: size,
      speed: 1.5 + Math.random() * 2 + (currentLevelRef.current * 0.3),
      health: Math.floor(size / 20) + Math.floor(currentLevelRef.current / 3),
      type: type,
      color: getEnemyColor(type),
      canShoot: canShoot,
      lastShot: 0
    });
  };

  const spawnBoss = () => {
    bossRef.current = {
      x: 300,
      y: -200,
      width: 200,
      height: 150,
      speed: 0.5,
      health: 30,
      maxHealth: 30,
      lastShot: 0,
      moveDirection: 1,
      phase: 'entering'
    };
  };

  const enemyShoot = (enemy) => {
    const now = Date.now();
    if (now - enemy.lastShot > 1500) {
      enemyBulletsRef.current.push({
        x: enemy.x + enemy.width / 2 - 3,
        y: enemy.y + enemy.height,
        width: 6,
        height: 12,
        speed: 5
      });
      enemy.lastShot = now;
    }
  };

  const bossShoot = () => {
    const boss = bossRef.current;
    if (!boss) return;
    
    const now = Date.now();
    if (now - boss.lastShot > 800) {
      // 3방향 미사일
      for (let i = -1; i <= 1; i++) {
        enemyBulletsRef.current.push({
          x: boss.x + boss.width / 2 - 3 + (i * 50),
          y: boss.y + boss.height,
          width: 8,
          height: 15,
          speed: 6,
          vx: i * 2
        });
      }
      boss.lastShot = now;
      playShootSound();
    }
  };

  const createParticles = (x, y, count, color) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        life: 30,
        color
      });
    }
  };

  const drawEnemyShip = (ctx, enemy) => {
    ctx.fillStyle = enemy.color;
    ctx.beginPath();
    ctx.moveTo(enemy.x + enemy.width / 2, enemy.y + enemy.height);
    ctx.lineTo(enemy.x, enemy.y);
    ctx.lineTo(enemy.x + enemy.width / 2, enemy.y + 10);
    ctx.lineTo(enemy.x + enemy.width, enemy.y);
    ctx.closePath();
    ctx.fill();
    
    // 윙
    ctx.fillStyle = enemy.color;
    ctx.fillRect(enemy.x - 5, enemy.y + enemy.height / 3, 10, 5);
    ctx.fillRect(enemy.x + enemy.width - 5, enemy.y + enemy.height / 3, 10, 5);
  };

  const checkLevelUp = () => {
    const enemiesPerLevel = 10;
    const newLevel = Math.floor(enemiesDestroyedRef.current / enemiesPerLevel) + 1;
    if (newLevel > currentLevelRef.current && newLevel <= 10) {
      // 레벨 완료 표시
      if (enemiesRef.current.length === 0 && !bossRef.current) {
        levelCompleteRef.current = true;
        finishLineYRef.current = -100;
      }
    }
  };

  const completeLevel = () => {
    currentLevelRef.current++;
    setLevel(currentLevelRef.current);
    enemySpawnRateRef.current = Math.max(300, 1000 - (currentLevelRef.current * 70));
    levelCompleteRef.current = false;
    
    // 10단계에서 보스 등장
    if (currentLevelRef.current === 10) {
      enemiesRef.current = [];
      spawnBoss();
    }
  };

  const gameLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');

    // 배경 그라데이션
    const gradient = ctx.createLinearGradient(0, 0, 0, 600);
    gradient.addColorStop(0, '#000011');
    gradient.addColorStop(1, '#1a0033');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 600);

    // 별
    for (let i = 0; i < 100; i++) {
      const starX = (i * 37) % 800;
      const starY = ((i * 67 + Date.now() * 0.05) % 600);
      const brightness = Math.sin(Date.now() * 0.001 + i) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
      ctx.fillRect(starX, starY, 2, 2);
    }

    // 레벨 표시
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px Arial';
    ctx.fillText(`LEVEL ${currentLevelRef.current}`, 20, 40);

    // 결승선 그리기 (레벨 완료 시)
    if (levelCompleteRef.current) {
      finishLineYRef.current += 3;
      
      // 체크무늬 결승선
      for (let i = 0; i < 20; i++) {
        for (let j = 0; j < 2; j++) {
          ctx.fillStyle = (i + j) % 2 === 0 ? '#ffffff' : '#000000';
          ctx.fillRect(i * 40, finishLineYRef.current + j * 20, 40, 20);
        }
      }
      
      // "LEVEL CLEAR!" 텍스트
      ctx.fillStyle = '#ffff00';
      ctx.font = 'bold 36px Arial';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ffff00';
      ctx.fillText('LEVEL CLEAR!', 250, finishLineYRef.current + 80);
      ctx.shadowBlur = 0;
      
      // 플레이어가 결승선을 통과하면 다음 레벨
      if (finishLineYRef.current > playerRef.current.y + playerRef.current.height) {
        completeLevel();
      }
    }

    // 플레이어 이동
    if (keysRef.current['ArrowLeft'] && playerRef.current.x > 0) {
      playerRef.current.x -= playerRef.current.speed;
    }
    if (keysRef.current['ArrowRight'] && playerRef.current.x < 800 - playerRef.current.width) {
      playerRef.current.x += playerRef.current.speed;
    }
    if (keysRef.current['ArrowUp'] && playerRef.current.y > 0) {
      playerRef.current.y -= playerRef.current.speed;
    }
    if (keysRef.current['ArrowDown'] && playerRef.current.y < 600 - playerRef.current.height) {
      playerRef.current.y += playerRef.current.speed;
    }

    // 연사
    if (keysRef.current[' ']) {
      shootBullet();
    }

    // 플레이어 그리기 (밝은 초록색 전투기)
    const px = playerRef.current.x;
    const py = playerRef.current.y;
    const pw = playerRef.current.width;
    const ph = playerRef.current.height;
    
    // 전투기 본체
    ctx.fillStyle = '#00ff88';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#00ff88';
    ctx.beginPath();
    ctx.moveTo(px + pw / 2, py);
    ctx.lineTo(px + 5, py + ph);
    ctx.lineTo(px + pw / 2, py + ph - 10);
    ctx.lineTo(px + pw - 5, py + ph);
    ctx.closePath();
    ctx.fill();
    
    // 날개
    ctx.fillStyle = '#00ddff';
    ctx.fillRect(px - 8, py + ph / 2, 15, 8);
    ctx.fillRect(px + pw - 7, py + ph / 2, 15, 8);
    
    // 조종석
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + pw / 2 - 5, py + 15, 10, 10);
    
    // 엔진 불꽃
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ff6600';
    ctx.fillStyle = '#ff6600';
    const flameSize = 8 + Math.sin(Date.now() * 0.02) * 3;
    ctx.fillRect(px + pw / 2 - 4, py + ph, 8, flameSize);
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(px + pw / 2 - 2, py + ph, 4, flameSize * 0.7);
    ctx.shadowBlur = 0;

    // 총알
    bulletsRef.current = bulletsRef.current.filter(bullet => {
      bullet.y -= bullet.speed;
      ctx.fillStyle = '#ffff00';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ffff00';
      ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
      ctx.shadowBlur = 0;
      return bullet.y > 0;
    });

    // 적 생성 (10단계가 아니고 레벨 완료 중이 아닐 때만)
    const now = Date.now();
    if (!levelCompleteRef.current && currentLevelRef.current < 10 && now - lastEnemySpawnRef.current > enemySpawnRateRef.current) {
      spawnEnemy();
      lastEnemySpawnRef.current = now;
    }

    // 적 업데이트
    enemiesRef.current = enemiesRef.current.filter(enemy => {
      enemy.y += enemy.speed;

      drawEnemyShip(ctx, enemy);
      
      // 적 미사일 발사 (5단계부터)
      if (enemy.canShoot && enemy.y > 0 && enemy.y < 300) {
        enemyShoot(enemy);
      }
      
      // 체력 바
      if (enemy.health > 1) {
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(enemy.x, enemy.y - 8, enemy.width, 4);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(enemy.x, enemy.y - 8, enemy.width * (enemy.health / (Math.floor(enemy.width / 20) + Math.floor(currentLevelRef.current / 3))), 4);
      }

      // 총알-적 충돌
      for (let i = bulletsRef.current.length - 1; i >= 0; i--) {
        const bullet = bulletsRef.current[i];
        if (
          bullet.x < enemy.x + enemy.width &&
          bullet.x + bullet.width > enemy.x &&
          bullet.y < enemy.y + enemy.height &&
          bullet.y + bullet.height > enemy.y
        ) {
          enemy.health--;
          bulletsRef.current.splice(i, 1);
          createParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 5, enemy.color);
          
          if (enemy.health <= 0) {
            currentScoreRef.current += Math.floor(enemy.width) * currentLevelRef.current;
            setScore(currentScoreRef.current);
            enemiesDestroyedRef.current++;
            checkLevelUp();
            createParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 15, enemy.color);
            playExplosionSound();
            return false;
          }
        }
      }

      // 플레이어-적 충돌
      if (
        enemy.x < playerRef.current.x + playerRef.current.width &&
        enemy.x + enemy.width > playerRef.current.x &&
        enemy.y < playerRef.current.y + playerRef.current.height &&
        enemy.y + enemy.height > playerRef.current.y
      ) {
        setGameState('gameOver');
        setHighScore(prev => Math.max(prev, currentScoreRef.current));
        createParticles(playerRef.current.x + playerRef.current.width / 2, playerRef.current.y + playerRef.current.height / 2, 30, '#00ff88');
        playExplosionSound();
        return true;
      }

      return enemy.y < 600;
    });

    // 보스 업데이트
    if (bossRef.current) {
      const boss = bossRef.current;
      
      // 보스 입장
      if (boss.phase === 'entering' && boss.y < 50) {
        boss.y += 2;
      } else if (boss.phase === 'entering') {
        boss.phase = 'fighting';
      }
      
      // 보스 좌우 이동
      if (boss.phase === 'fighting') {
        boss.x += boss.speed * boss.moveDirection;
        if (boss.x <= 0 || boss.x >= 800 - boss.width) {
          boss.moveDirection *= -1;
        }
        bossShoot();
      }
      
      // 보스 그리기
      ctx.fillStyle = '#ff0000';
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#ff0000';
      
      // 보스 본체
      ctx.fillRect(boss.x + 50, boss.y + 20, 100, 80);
      ctx.fillRect(boss.x + 20, boss.y + 50, 160, 40);
      
      // 보스 날개
      ctx.fillStyle = '#ff6600';
      ctx.fillRect(boss.x, boss.y + 60, 30, 30);
      ctx.fillRect(boss.x + 170, boss.y + 60, 30, 30);
      
      // 보스 눈
      ctx.fillStyle = '#ffff00';
      ctx.fillRect(boss.x + 70, boss.y + 40, 20, 20);
      ctx.fillRect(boss.x + 110, boss.y + 40, 20, 20);
      
      ctx.shadowBlur = 0;
      
      // 보스 체력 바
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(100, 20, 600, 20);
      ctx.fillStyle = '#00ff00';
      ctx.fillRect(100, 20, 600 * (boss.health / boss.maxHealth), 20);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(100, 20, 600, 20);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px Arial';
      ctx.fillText(`BOSS HP: ${boss.health}/${boss.maxHealth}`, 320, 35);
      
      // 보스와 플레이어 총알 충돌
      for (let i = bulletsRef.current.length - 1; i >= 0; i--) {
        const bullet = bulletsRef.current[i];
        if (
          bullet.x < boss.x + boss.width &&
          bullet.x + bullet.width > boss.x &&
          bullet.y < boss.y + boss.height &&
          bullet.y + bullet.height > boss.y
        ) {
          boss.health--;
          bulletsRef.current.splice(i, 1);
          createParticles(bullet.x, bullet.y, 10, '#ff6600');
          playExplosionSound();
          
          if (boss.health <= 0) {
            currentScoreRef.current += 1000;
            setScore(currentScoreRef.current);
            createParticles(boss.x + boss.width / 2, boss.y + boss.height / 2, 50, '#ff0000');
            bossRef.current = null;
            setGameState('victory');
            setHighScore(prev => Math.max(prev, currentScoreRef.current));
            return;
          }
        }
      }
      
      // 보스와 플레이어 충돌
      if (
        boss.x < playerRef.current.x + playerRef.current.width &&
        boss.x + boss.width > playerRef.current.x &&
        boss.y < playerRef.current.y + playerRef.current.height &&
        boss.y + boss.height > playerRef.current.y
      ) {
        setGameState('gameOver');
        setHighScore(prev => Math.max(prev, currentScoreRef.current));
        createParticles(playerRef.current.x + playerRef.current.width / 2, playerRef.current.y + playerRef.current.height / 2, 30, '#00ff88');
        playExplosionSound();
        return;
      }
    }

    // 적 미사일 업데이트
    enemyBulletsRef.current = enemyBulletsRef.current.filter(bullet => {
      bullet.y += bullet.speed;
      if (bullet.vx) {
        bullet.x += bullet.vx;
      }
      
      ctx.fillStyle = '#ff0000';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ff0000';
      ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
      ctx.shadowBlur = 0;
      
      // 플레이어와 적 미사일 충돌
      if (
        bullet.x < playerRef.current.x + playerRef.current.width &&
        bullet.x + bullet.width > playerRef.current.x &&
        bullet.y < playerRef.current.y + playerRef.current.height &&
        bullet.y + bullet.height > playerRef.current.y
      ) {
        setGameState('gameOver');
        setHighScore(prev => Math.max(prev, currentScoreRef.current));
        createParticles(playerRef.current.x + playerRef.current.width / 2, playerRef.current.y + playerRef.current.height / 2, 30, '#00ff88');
        playExplosionSound();
        return false;
      }
      
      return bullet.y < 600 && bullet.x > -20 && bullet.x < 820;
    });

    // 파티클
    particlesRef.current = particlesRef.current.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life / 30;
      ctx.fillRect(p.x, p.y, 4, 4);
      ctx.globalAlpha = 1;
      return p.life > 0;
    });

    // 10단계 클리어 체크 (보스 없을 때만)
    if (currentLevelRef.current >= 10 && !bossRef.current && enemiesRef.current.length === 0) {
      setGameState('victory');
      setHighScore(prev => Math.max(prev, currentScoreRef.current));
      return;
    }

    animationRef.current = requestAnimationFrame(gameLoop);
  };

  const startGame = () => {
    initAudio();
    playerRef.current = { x: 375, y: 500, width: 50, height: 50, speed: 7 };
    bulletsRef.current = [];
    enemyBulletsRef.current = [];
    enemiesRef.current = [];
    bossRef.current = null;
    particlesRef.current = [];
    lastEnemySpawnRef.current = Date.now();
    enemySpawnRateRef.current = 1000;
    lastShotRef.current = 0;
    currentScoreRef.current = 0;
    currentLevelRef.current = 1;
    enemiesDestroyedRef.current = 0;
    levelCompleteRef.current = false;
    finishLineYRef.current = -100;
    setScore(0);
    setLevel(1);
    setGameState('playing');
    playAmbientSound();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.preventDefault();
      }
      keysRef.current[e.key] = true;
    };

    const handleKeyUp = (e) => {
      keysRef.current[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (gameState === 'playing') {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      gameLoop();
      
      const ambientInterval = setInterval(() => {
        playAmbientSound();
      }, 2000);
      
      const engineInterval = setInterval(() => {
        playEngineSound();
      }, 300);
      
      return () => {
        clearInterval(ambientInterval);
        clearInterval(engineInterval);
      };
    } else if (gameState === 'gameOver' || gameState === 'victory') {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }
  }, [gameState]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      <div className="mb-4 text-center">
        <h1 className="text-4xl font-bold text-white mb-2">🚀 우주 슈팅 게임</h1>
        <div className="flex gap-8 justify-center text-xl">
          <div className="text-cyan-400">레벨: {level}/10</div>
          <div className="text-yellow-400">점수: {score}</div>
          <div className="text-green-400">최고 점수: {highScore}</div>
        </div>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="border-4 border-cyan-500 rounded-lg shadow-2xl"
        />
        
        {gameState === 'ready' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-75 rounded-lg">
            <h2 className="text-3xl text-white mb-4">게임 시작 준비!</h2>
            <p className="text-xl text-cyan-400 mb-6">10단계를 클리어하세요!</p>
            <button
              onClick={startGame}
              className="px-8 py-4 bg-green-500 hover:bg-green-600 text-white text-xl font-bold rounded-lg transition"
            >
              시작하기
            </button>
            <div className="mt-6 text-white text-center">
              <p>← → ↑ ↓: 이동</p>
              <p>스페이스바: 발사</p>
            </div>
          </div>
        )}

        {gameState === 'gameOver' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-75 rounded-lg">
            <h2 className="text-4xl text-red-500 mb-4">게임 오버!</h2>
            <p className="text-2xl text-white mb-2">최종 점수: {score}</p>
            <p className="text-xl text-cyan-400 mb-4">도달 레벨: {level}/10</p>
            {score === highScore && score > 0 && (
              <p className="text-xl text-yellow-400 mb-4">🏆 신기록!</p>
            )}
            <button
              onClick={startGame}
              className="px-8 py-4 bg-blue-500 hover:bg-blue-600 text-white text-xl font-bold rounded-lg transition"
            >
              다시 하기
            </button>
          </div>
        )}

        {gameState === 'victory' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-75 rounded-lg">
            <h2 className="text-5xl text-yellow-400 mb-4">🎉 승리! 🎉</h2>
            <p className="text-3xl text-white mb-2">10단계 클리어!</p>
            <p className="text-2xl text-cyan-400 mb-4">최종 점수: {score}</p>
            {score === highScore && (
              <p className="text-xl text-green-400 mb-4">🏆 최고 기록 달성!</p>
            )}
            <button
              onClick={startGame}
              className="px-8 py-4 bg-green-500 hover:bg-green-600 text-white text-xl font-bold rounded-lg transition"
            >
              다시 도전하기
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 text-gray-400 text-center">
        <p>다양한 색의 적 비행기를 파괴하세요!</p>
        <p>5단계부터 적이 미사일을 쏩니다! 10단계에서 보스 등장! 🎯</p>
      </div>
    </div>
  );
};

export default ShootingGame;
