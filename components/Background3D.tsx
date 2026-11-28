import React from 'react';

const Background3D: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative min-h-screen bg-darkbg overflow-hidden text-white">
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        {/* توهج علوي عام */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(30,144,255,0.07), transparent 60%)',
          }}
        />
        {/* توهج أزرق علوي يسار */}
        <div
          className="absolute -top-[20%] -left-[20%] w-[60%] h-[60%]"
          style={{
            background:
              'radial-gradient(circle, rgba(30,144,255,0.14) 0%, transparent 65%)',
          }}
        />
        {/* توهج بنفسجي سفلي يمين */}
        <div
          className="absolute -bottom-[20%] -right-[20%] w-[60%] h-[60%]"
          style={{
            background:
              'radial-gradient(circle, rgba(88,28,135,0.22) 0%, transparent 65%)',
          }}
        />
        {/* شبكة مع تلاشي */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '60px 60px',
            maskImage:
              'radial-gradient(ellipse at 50% 40%, black 20%, transparent 70%)',
            WebkitMaskImage:
              'radial-gradient(ellipse at 50% 40%, black 20%, transparent 70%)',
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {children}
      </div>
    </div>
  );
};

export default Background3D;