import React, { useState, useEffect, useRef } from 'react';

function Intro({ onComplete }) {
  const [fadeOut, setFadeOut] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    // Particle system setup
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles = [];
    let sparks = [];
    let lightning = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener('resize', resize);
    resize();

    // Particle class
    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 1.5;
        this.speedY = (Math.random() - 0.5) * 1.5;
        this.color = `hsl(${Math.random() * 60 + 180}, 100%, 60%)`; // cyan to blue
        this.life = 1;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > width) this.speedX *= -1;
        if (this.y < 0 || this.y > height) this.speedY *= -1;
        this.life -= 0.003;
        return this.life > 0;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'cyan';
        ctx.fill();
      }
    }

    // Spark class (tiny, fast, short-lived)
    class Spark {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 2 + 1;
        this.speedX = (Math.random() - 0.5) * 4;
        this.speedY = (Math.random() - 0.5) * 4 - 2;
        this.life = 0.8;
        this.color = `hsl(${Math.random() * 40 + 20}, 100%, 65%)`; // orange/gold
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += 0.1; // gravity
        this.life -= 0.02;
        return this.life > 0;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'orange';
        ctx.fill();
      }
    }

    // Lightning bolt (drawn as a jagged line)
    class Lightning {
      constructor(startX, startY, endX, endY) {
        this.startX = startX;
        this.startY = startY;
        this.endX = endX;
        this.endY = endY;
        this.life = 0.15;
        this.segments = this.generateSegments();
      }
      generateSegments() {
        let segments = [{ x: this.startX, y: this.startY }];
        let steps = 10;
        let dx = (this.endX - this.startX) / steps;
        let dy = (this.endY - this.startY) / steps;
        let x = this.startX;
        let y = this.startY;
        for (let i = 0; i < steps; i++) {
          x += dx + (Math.random() - 0.5) * 15;
          y += dy + (Math.random() - 0.5) * 15;
          segments.push({ x, y });
        }
        segments.push({ x: this.endX, y: this.endY });
        return segments;
      }
      update() {
        this.life -= 0.02;
        return this.life > 0;
      }
      draw() {
        ctx.beginPath();
        ctx.moveTo(this.segments[0].x, this.segments[0].y);
        for (let i = 1; i < this.segments.length; i++) {
          ctx.lineTo(this.segments[i].x, this.segments[i].y);
        }
        ctx.strokeStyle = `rgba(255, 255, 100, ${this.life * 0.8})`;
        ctx.lineWidth = 3;
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'yellow';
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(this.segments[0].x, this.segments[0].y);
        for (let i = 1; i < this.segments.length; i++) {
          ctx.lineTo(this.segments[i].x, this.segments[i].y);
        }
        ctx.strokeStyle = `rgba(255, 200, 0, ${this.life * 0.5})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // Initialize particles
    for (let i = 0; i < 150; i++) {
      particles.push(new Particle());
    }

    let frameCount = 0;
    let lightningTimer = 0;

    function animate() {
      if (fadeOut) return; // stop animating when fading out
      ctx.clearRect(0, 0, width, height);
      ctx.shadowBlur = 0;

      // Draw glowing background aura
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, width, height);

      // Update and draw particles
      particles = particles.filter(p => p.update());
      particles.forEach(p => p.draw());
      while (particles.length < 150) particles.push(new Particle());

      // Sparks: occasionally create bursts
      if (frameCount % 30 === 0) {
        for (let i = 0; i < 8; i++) {
          sparks.push(new Spark(Math.random() * width, Math.random() * height));
        }
      }
      sparks = sparks.filter(s => s.update());
      sparks.forEach(s => s.draw());

      // Lightning: random strikes
      lightningTimer++;
      if (lightningTimer > 120 && Math.random() < 0.3) {
        const startX = Math.random() * width;
        const startY = 0;
        const endX = startX + (Math.random() - 0.5) * 200;
        const endY = Math.random() * height * 0.6;
        lightning.push(new Lightning(startX, startY, endX, endY));
        lightningTimer = 0;
      }
      lightning = lightning.filter(l => l.update());
      lightning.forEach(l => l.draw());

      frameCount++;
      requestAnimationFrame(animate);
    }

    animate();

    // Intro timing
    const timer1 = setTimeout(() => setShowContent(true), 500);
    const timer2 = setTimeout(() => {
      setFadeOut(true);
      setTimeout(onComplete, 1000);
    }, 5500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      window.removeEventListener('resize', resize);
    };
  }, [fadeOut, onComplete]);

  return (
    <div className={`intro-overlay ${fadeOut ? 'fade-out' : ''}`}>
      <canvas ref={canvasRef} className="intro-canvas"></canvas>
      <div className="intro-grid"></div>
      <div className="intro-fire-base"></div>
      <div className="intro-content">
        <div className="neon-logo">🛡️</div>
        <h1 className="intro-title">
          <span className="glitch" data-text="AI SECURITY SHIELD">AI SECURITY SHIELD</span>
        </h1>
        <p className="intro-subtitle">Web3 • AI • Blockchain Security</p>
        
        <div className={`feature-list ${showContent ? 'show' : ''}`}>
          <div className="feature-item">⚡ AI Smart Contract Scanner</div>
          <div className="feature-item">🎖️ NFT Audit Certificates</div>
          <div className="feature-item">💰 Bounty Token Rewards</div>
          <div className="feature-item">🔗 On‑Chain Risk Leaderboard</div>
          <div className="feature-item">🤖 24/7 Auto‑Monitoring Bot</div>
          <div className="feature-item">🌐 Cross‑Chain Ready</div>
        </div>

        <div className={`creators ${showContent ? 'show' : ''}`}>
          <p>Created by</p>
          <div className="creator-names">
            <span className="neon-text">Satyam Tyagi</span> &nbsp;✦&nbsp;
            <span className="neon-text">Shivam Tyagi</span>
          </div>
        </div>

        <div className="scanline"></div>
        <div className="electric-current"></div>
        <div className="fire-ring"></div>
      </div>
    </div>
  );
}

export default Intro;