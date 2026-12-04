import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({compact = false}) => {
  const logoSrc = `${import.meta.env.BASE_URL}assets/aistudio/Gemini_Generated_Image_8c4hj98c4hj98c4h_a855001f.jpg`;

  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div
        className={`${
          compact ? 'w-9 h-9 rounded-xl' : 'w-11 h-11 rounded-xl'
        } bg-black border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center`}
      >
        <img
          src={logoSrc}
          alt="Logotipo Alimentos by XivIoT"
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="min-w-0 flex-1">
        <span
          className={`block font-extrabold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap truncate ${
            compact ? 'text-sm sm:text-[15px]' : 'text-lg'
          }`}
        >
          Alimentos by XivIoT
        </span>
      </div>
    </div>
  );
};
