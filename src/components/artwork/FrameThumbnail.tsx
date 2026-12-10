import React from "react";
import { useTranslation } from "react-i18next";
import type { ImageSource } from "../../types";

interface FrameThumbnailProps {
  name: string;
  imageUrl: ImageSource;
  onClick: () => void;
  isBig: boolean;
  subtitle?: string;
}

const FrameThumbnail: React.FC<FrameThumbnailProps> = ({
  name,
  imageUrl,
  onClick,
  isBig,
  subtitle = null,
}) => {
  const { t } = useTranslation();
  const imageSrc = typeof imageUrl === "string" ? imageUrl : imageUrl.src;
  const topClass = isBig ? "top-[240px]" : "top-[15px]";
  const isTranslationKey = name.includes(".");
  const displayName = isTranslationKey ? t(name) : name;
  return (
    <button
      type="button"
      aria-label={subtitle ? `${displayName}, ${subtitle}` : displayName}
      className={`group relative mx-auto block cursor-pointer appearance-none border-0 bg-[url('/assets/diapositiva.png')] bg-cover bg-center p-0 text-left transition-transform duration-300 hover:-translate-y-1 hover:drop-shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
        isBig
          ? "w-[290px] h-[290px] md:w-[290px] md:h-[290px]"
          : "w-[150px] h-[150px] md:w-[220px] md:h-[220px]"
      }`}
      onClick={onClick}
    >
      <div className="absolute top-[27%] left-1/2 -translate-x-1/2 z-10">
        <img
          src={imageSrc}
          alt=""
          aria-hidden="true"
          className={`object-cover object-center transition-all duration-300 group-hover:scale-[1.03] group-hover:brightness-105 group-hover:saturate-200
            ${
              isBig
                ? "w-[200px] h-[132px] max-w-[200px]"
                : "w-[103px] h-[70px] max-w-[103px] md:w-[153px] md:h-[100px] md:max-w-[153px]"
            }
          `}
        />
      </div>

      <span
        aria-hidden="true"
        className={`absolute left-1/2 z-20 w-[90%] -translate-x-1/2 overflow-hidden text-ellipsis whitespace-nowrap text-center font-mono transition-colors duration-300 group-hover:text-gray-600 ${
          isBig
            ? "top-[20px] text-[20px]"
            : "top-[120px] md:top-[165px] text-[15px] md:text-[20px]"
        }
          `}
      >
        {displayName}
      </span>
      {subtitle && (
        <span
          aria-hidden="true"
          className={`absolute ${topClass} left-1/2 z-20 w-[90%] -translate-x-1/2 overflow-hidden text-ellipsis whitespace-nowrap text-center font-mono text-[20px] transition-colors duration-300 group-hover:text-gray-600
          `}
        >
          {subtitle}
        </span>
      )}
    </button>
  );
};

export default FrameThumbnail;
