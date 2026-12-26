(() => {
    const nav = document.querySelector(".ust-menu");
    const canvas = document.getElementById("nav-snow");
    if (!nav || !canvas) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (prefersReducedMotion.matches) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = null;

    function resize() {
        const rect = nav.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = Math.max(1, Math.floor(rect.width));
        height = Math.max(1, Math.floor(rect.height));

        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const targetCount = Math.min(45, Math.max(14, Math.floor(width / 35)));
        if (flakes.length === 0) {
            flakes = Array.from({ length: targetCount }, () => createFlake(true));
        }
    }

    function createFlake(randomY = false) {
        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -6,
            r: 1.1 + Math.random() * 2.1,
            vy: 0.35 + Math.random() * 0.7,
            vx: -0.25 + Math.random() * 0.5,
            alpha: 0.35 + Math.random() * 0.55,
            phase: Math.random() * Math.PI * 2,
            sway: 0.015 + Math.random() * 0.025,
        };
    }

    function tick() {
        ctx.clearRect(0, 0, width, height);

        for (const f of flakes) {
            f.phase += f.sway;
            f.x += f.vx + Math.sin(f.phase) * 0.25;
            f.y += f.vy;

            if (f.y - f.r > height) {
                Object.assign(f, createFlake(false));
            }
            if (f.x < -10) f.x = width + 10;
            if (f.x > width + 10) f.x = -10;

            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(251, 228, 216, ${f.alpha})`;
            ctx.fill();
        }

        rafId = requestAnimationFrame(tick);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(nav);
    resize();
    tick();

    document.addEventListener("visibilitychange", () => {
        if (document.hidden && rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        } else if (!document.hidden && !rafId && !prefersReducedMotion.matches) {
            tick();
        }
    });
})();
