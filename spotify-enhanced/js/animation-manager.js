/* ================================================================
   ANIMATION MANAGER - Advanced animation control
   ================================================================ */

export class AnimationManager {
  constructor() {
    this.animationsEnabled = true;
    this.particlesEnabled = true;
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.init();
  }

  init() {
    this.setupMediaQueries();
    this.initializeParticles();
  }

  setupMediaQueries() {
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
      this.prefersReducedMotion = e.matches;
      this.updateAnimationState();
    });
  }

  updateAnimationState() {
    if (this.prefersReducedMotion || !this.animationsEnabled) {
      document.body.classList.add('reduce-motion');
    } else {
      document.body.classList.remove('reduce-motion');
    }
  }

  // Particle system
  initializeParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles = [];

    const createParticle = (x, y) => {
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        life: 1,
        radius: Math.random() * 3 + 1
      };
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles = particles.filter(p => p.life > 0);

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.01;

        ctx.fillStyle = `rgba(29, 185, 84, ${p.life * 0.3})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(animate);
    };

    animate();

    // Create particles on mouse move
    document.addEventListener('mousemove', (e) => {
      if (!this.particlesEnabled || this.prefersReducedMotion) return;
      if (Math.random() > 0.95) {
        particles.push(createParticle(e.clientX, e.clientY));
      }
    });

    // Handle window resize
    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    });
  }

  // Element animations
  async slideElement(element, direction = 'up', duration = 300) {
    return new Promise((resolve) => {
      const start = element.getBoundingClientRect();
      const distance = 20;

      element.style.transition = `all ${duration}ms cubic-bezier(0.2, 0, 0.8, 1)`;

      if (direction === 'up') {
        element.style.transform = `translateY(-${distance}px)`;
      } else if (direction === 'down') {
        element.style.transform = `translateY(${distance}px)`;
      } else if (direction === 'left') {
        element.style.transform = `translateX(-${distance}px)`;
      } else if (direction === 'right') {
        element.style.transform = `translateX(${distance}px)`;
      }

      element.style.opacity = '0';

      setTimeout(resolve, duration);
    });
  }

  async fadeElement(element, fadeOut = true, duration = 300) {
    return new Promise((resolve) => {
      element.style.transition = `opacity ${duration}ms ease-in-out`;
      element.style.opacity = fadeOut ? '0' : '1';
      setTimeout(resolve, duration);
    });
  }

  // Stagger animation for lists
  staggerElements(elements, delay = 50) {
    elements.forEach((el, index) => {
      el.style.animation = `slideUp 0.4s cubic-bezier(0.2, 0, 0.8, 1) backwards`;
      el.style.animationDelay = `${index * delay}ms`;
    });
  }

  // Pulse animation
  pulseElement(element, times = 3, duration = 500) {
    return new Promise((resolve) => {
      let count = 0;
      const interval = setInterval(() => {
        element.style.animation = `pulse ${duration / 1000}s ease-in-out`;
        count++;
        if (count >= times) {
          clearInterval(interval);
          element.style.animation = 'none';
          resolve();
        }
      }, duration);
    });
  }

  // Ripple effect
  createRippleEffect(element, event) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.style.position = 'absolute';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    ripple.style.borderRadius = '50%';
    ripple.style.background = 'rgba(255, 255, 255, 0.5)';
    ripple.style.transform = 'scale(0)';
    ripple.style.animation = `scale 0.6s ease-out`;

    element.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  }

  // Scroll animation
  observeScrollElements() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('[data-animate]').forEach((el) => {
      observer.observe(el);
    });
  }

  // Disable/enable animations
  setAnimationsEnabled(enabled) {
    this.animationsEnabled = enabled;
    this.updateAnimationState();
  }

  setParticlesEnabled(enabled) {
    this.particlesEnabled = enabled;
  }

  // Smooth scroll
  smoothScroll(target, duration = 300) {
    const start = window.scrollY;
    const distance = target - start;
    let startTime = null;

    const animation = (currentTime) => {
      if (startTime === null) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      window.scrollTo(0, start + distance * this.easeInOutCubic(progress));

      if (progress < 1) {
        requestAnimationFrame(animation);
      }
    };

    requestAnimationFrame(animation);
  }

  easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
  }

  // Page transitions
  async transitionToPage(fromElement, toElement) {
    await this.fadeElement(fromElement, true, 200);
    toElement.style.opacity = '0';
    toElement.style.display = 'block';
    await this.fadeElement(toElement, false, 200);
  }
}

export default AnimationManager;
