import React, { useEffect } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
} from 'framer-motion';

const Background3D: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Spring أخف وأسرع استجابة
  const springX = useSpring(mouseX, { damping: 30, stiffness: 120, mass: 0.4 });
  const springY = useSpring(mouseY, { damping: 30, stiffness: 120, mass: 0.4 });

  // ناتج واحد فقط: translate3d (GPU-friendly)
  const xPx = useTransform(springX, [-0.5, 0.5], [-25, 25]);
  const yPx = useTransform(springY, [-0.5, 0.5], [-25, 25]);
  const transform = useMotionTemplate`translate3d(${xPx}px, ${yPx}px, 0)`;

  useEffect(() => {
    // احترام إعدادات المستخدم
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const handleMouseMove = (e: MouseEvent) => {
      if (raf) return; // throttle
      raf = requestAnimationFrame(() => {
        mouseX.set(e.clientX / window.innerWidth - 0.5);
        mouseY.set(e.clientY / window.innerHeight - 0.5);
        raf = 0;
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [mouseX, mouseY]);

  return (
    <div className="relative min-h-screen bg-darkbg overflow-hidden text-white">
      {/* طبقة الخلفية المتحركة */}
      <motion.div
        style={{ transform, willChange: 'transform' }}
        className="fixed inset-0 z-0 pointer-events-none"
      >
        {/* توهج 1: radial-gradient بدل blur — فرق هائل في الأداء */}
        <div
          className="absolute -top-[15%] -left-[15%] w-[55%] h-[55%] opacity-70"
          style={{
            background:
              'radial-gradient(circle, rgba(30,144,255,0.18) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute -bottom-[15%] -right-[15%] w-[55%] h-[55%] opacity-70"
          style={{
            background:
              'radial-gradient(circle, rgba(88,28,135,0.28) 0%, transparent 70%)',
          }}
        />

        {/* Grid خفيف مع تلاشي حواف — يبدو أكثر احترافية */}
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '60px 60px',
            maskImage:
              'radial-gradient(ellipse at center, black 20%, transparent 75%)',
            WebkitMaskImage:
              'radial-gradient(ellipse at center, black 20%, transparent 75%)',
          }}
        />
      </motion.div>

      {/* المحتوى */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {children}
      </div>
    </div>
  );
};

export default Background3D;