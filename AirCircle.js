/**
 * AirCircle.js
 * 功能：旋转网状圆环 + 被吸入的粒子动画
 * 用法：
 *   new AirCircle(document.getElementById('air'), {
 *     size: 300,
 *     ringLayers: 10,
 *     ringWave: 2,
 *     ringBaseRadius: 105,
 *     ringLayerSpacing: 2,
 *     ringLineWidth: 1,
 *     ringOpacity: 0.5,
 *     ringRotateSpeed: 0.01
 *   });
 */

class AirCircle {
  constructor(container, options = {}) {
    this.container = container;
    this.size = options.size || 300;

    // === 粒子相关参数 ===
    this.particleCount = options.particleCount || 15;
    this.particleSpeed = options.particleSpeed || 0.5;
    this.particleSize = options.particleSize || 2;

    // === 圆环相关参数 ===
    this.ringLayers = options.ringLayers || 10;
    this.ringWave = options.ringWave || 2;
    this.angle = 0;

    // 新增自定义参数
    this.ringBaseRadius = options.ringBaseRadius || this.size * 0.35; // 基础半径
    this.ringLayerSpacing = options.ringLayerSpacing || 2;            // 层间距
    this.ringLineWidth = options.ringLineWidth || 1;                  // 线条粗细
    this.ringOpacity = options.ringOpacity || 0.5;                    // 圆环透明度
    this.ringRotateSpeed = options.ringRotateSpeed || 0.01;           // 旋转速度

    this.particles = [];
    this.initCanvas();
    this.createParticles();
    this.animate();
  }

  // 初始化 Canvas
  initCanvas() {
    this.canvas = document.createElement("canvas");
    // 支持高DPI
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = this.size * dpr;
    this.canvas.height = this.size * dpr;
    this.canvas.style.width = `${this.size}px`;
    this.canvas.style.height = `${this.size}px`;
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext("2d");
    this.ctx.scale(dpr, dpr);
  }

  // 初始化粒子
  createParticles() {
    this.particles = [];
    for (let i = 0; i < this.particleCount; i++) {
      const radius = Math.random() * (this.size / 2);
      const angle = Math.random() * Math.PI * 2;
      this.particles.push({
        x: this.size / 2 + Math.cos(angle) * radius,
        y: this.size / 2 + Math.sin(angle) * radius,
        r: Math.random() * this.particleSize + this.particleSize * 0.5,
        opacity: Math.random() * 0.5 + 0.3,
        speed: this.particleSpeed * (Math.random() * 0.6 + 0.4),
      });
    }
  }

  // 绘制粒子吸入动画
  drawParticles() {
    const ctx = this.ctx;
    for (let p of this.particles) {
      const dx = this.size / 2 - p.x;
      const dy = this.size / 2 - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const dirX = dx / dist;
      const dirY = dy / dist;

      p.x += dirX * p.speed;
      p.y += dirY * p.speed;

      if (dist < 10) {
        const angle = Math.random() * Math.PI * 2;
        const radius = this.size / 2;
        p.x = this.size / 2 + Math.cos(angle) * radius;
        p.y = this.size / 2 + Math.sin(angle) * radius;
      }

      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${p.opacity})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 融合React圆环绘制逻辑
  drawMeshRing() {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(this.size / 2, this.size / 2);
    ctx.rotate(this.angle);

    ctx.lineWidth = this.ringLineWidth;
    ctx.strokeStyle = `rgba(255,255,255,${this.ringOpacity})`;

    for (let i = 0; i < this.ringLayers; i++) {
      ctx.beginPath();
      for (let j = 0; j <= 360; j++) {
        const rad = (j * Math.PI) / 180;
        const phaseShift = (i / this.ringLayers) * Math.PI;
        const radius =
          this.ringBaseRadius +
          i * this.ringLayerSpacing +
          Math.sin(rad * 6 + this.angle * 3 + phaseShift) * this.ringWave;
        const x = Math.cos(rad) * radius;
        const y = Math.sin(rad) * radius;
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  // 主动画循环
  animate() {
    const ctx = this.ctx;
    const loop = () => {
      ctx.clearRect(0, 0, this.size, this.size);
      this.drawParticles();
      this.drawMeshRing();
      this.angle += this.ringRotateSpeed;
      requestAnimationFrame(loop);
    };
    loop();
  }
}

export default AirCircle;
