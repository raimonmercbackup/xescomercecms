import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ImageSource } from "../../types";

interface FrameThumbnailProps {
  name: string;
  imageUrl: ImageSource;
  onClick: () => void;
  isBig: boolean;
  subtitle?: string;
}

const FrameThumbnail: React.FC<FrameThumbnailProps> = ({ name, imageUrl, onClick, isBig, subtitle = null }) => {
  const [hovered, setHovered] = useState(false);
  const { t } = useTranslation();
  const imageSrc = typeof imageUrl === "string" ? imageUrl : imageUrl.src;
  const topClass = isBig ? "top-[240px]" : "top-[15px]";
  const isTranslationKey = name.includes('.');
  const displayName = isTranslationKey ? t(name) : name;
  return (
    <div
      className={`relative bg-cover bg-center cursor-pointer mx-auto ${
        isBig ? "w-[290px] h-[290px] md:w-[290px] md:h-[290px]" : "w-[150px] h-[150px] md:w-[220px] md:h-[220px]"
      }`}
      style={{ backgroundImage: "url(/assets/diapositiva.png)" }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="absolute top-[27%] left-1/2 -translate-x-1/2 z-10">
        <img
          src={imageSrc}
          alt={name}
          className={`object-cover object-center transition-all duration-300
            ${hovered ? "filter brightness-150" : ""}
            ${isBig
              ? "w-[200px] h-[132px] max-w-[200px]"
              : "w-[103px] h-[70px] max-w-[103px] md:w-[153px] md:h-[100px] md:max-w-[153px]"}
          `}
        />
      </div>

      <h2
        className={`absolute left-1/2 -translate-x-1/2 z-20 text-center w-[90%] max-h-[3.6em] overflow-hidden pointer-events-auto transition-colors duration-300 ${
            hovered ? "text-gray-500" : "text-black"}
            ${isBig ? "top-[20px] text-[20px]" : "top-[120px] md:top-[165px] text-[15px] md:text-[20px]"}  
          `}
        style={{
          textShadow: "1px 1px 2px rgba(0, 0, 0, 0.7)",
          fontFamily: "'Courier New', Courier, monospace",
          display: "-webkit-box",
          WebkitLineClamp: 1,
          WebkitBoxOrient: "vertical"
        }}
      >
        {displayName}
      </h2>
      {subtitle && (
        <h2
          className={`absolute ${topClass} text-[20px] left-1/2 -translate-x-1/2 z-20 text-center w-[90%] max-h-[3.6em] overflow-hidden pointer-events-auto transition-colors duration-300
            ${hovered ? "text-gray-500" : "text-black"}
          `}
          style={{
            textShadow: "1px 1px 2px rgba(0, 0, 0, 0.7)",
            fontFamily: "'Courier New', Courier, monospace",
            display: "-webkit-box",
            WebkitLineClamp: 1,
            WebkitBoxOrient: "vertical"
          }}
        >
          {subtitle}
        </h2>
      )}
    </div>
  );
};

export default FrameThumbnail;
