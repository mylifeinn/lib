/**
 * AirCircle.js
 * 功能：旋转网状圆环 + 被吸入的粒子动画
 * 用法：
 *   new AirCircle(document.getElementById('air'), {
 *     size: 300,
 *     ringRadius: 100,
 *     ringLineWidth: 1.5,
 *     ringOpacity: 0.4
 *   });
 */

class AirCircle {
  constructor(container, options = {}) {
    this.container = container;
    this.size = options.size || 300;

    // === 粒子相关参数 ===
    this.particleCount = options.particleCount || 20; // 粒子数量
    this.particleSpeed = options.particleSpeed || 0.7; // 吸入速度
    this.particleSize = options.particleSize || 2;    // 粒子大小

    // === 圆环相关参数 ===
    this.ringLayers = options.ringLayers || 20; // 网状环层数
    this.ringWave = options.ringWave || 6;      // 波动幅度
    this.angle = 0;                             // 圆环旋转角度

    // 新增自定义参数
    this.ringRadius = options.ringRadius || this.size / 3;  // 圆环半径
    this.ringLineWidth = options.ringLineWidth || 1.2;      // 线条粗细
    this.ringOpacity = options.ringOpacity || 0.35;         // 圆环透明度
    this.ringRotateSpeed = options.ringRotateSpeed || 0.01; // 圆环旋转速度

    this.particles = [];
    this.initCanvas();
    this.createParticles();
    this.animate();
  }

  // 初始化 Canvas
  initCanvas() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = this.size;
    this.canvas.height = this.size;
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext("2d");
  }

  // 初始化粒子
  createParticles() {
    for (let i = 0; i < this.particleCount; i++) {
      const radius = Math.random() * (this.size / 2);
      const angle = Math.random() * Math.PI * 2;
      this.particles.push({
        x: this.size / 2 + Math.cos(angle) * radius,
        y: this.size / 2 + Math.sin(angle) * radius,
        r: Math.random() * this.particleSize + this.particleSize * 0.5,
        opacity: Math.random() * 0.7 + 0.3,
        speed: this.particleSpeed * (Math.random() * 0.8 + 0.4),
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

      // 控制吸入速度
      p.x += dirX * p.speed;
      p.y += dirY * p.speed;

      // 当粒子接近中心时，重生
      if (dist < 5) {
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

  // 绘制旋转网状圆环
  drawMeshRing() {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(this.size / 2, this.size / 2);
    ctx.rotate(this.angle);

    ctx.lineWidth = this.ringLineWidth;
    ctx.strokeStyle = `rgba(255,255,255,${this.ringOpacity})`;

    for (let i = 0; i < this.ringLayers; i++) {
      ctx.beginPath();
      for (let j = 0; j <= 360; j += 5) {
        const rad = (j * Math.PI) / 180;
        const radius =
          this.ringRadius + i * 2 + Math.sin(rad * 4 + this.angle * 3) * this.ringWave;
        const x = Math.cos(rad) * radius;
        const y = Math.sin(rad) * radius;
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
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
