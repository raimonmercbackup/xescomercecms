import React, { useEffect, useState } from 'react';
import ArtworkPeace from './ArtworkPeace';
import NewsPeace from './NewsPeace';
import MusicPeace from './MusicPeace';
import { useGallerySnapshot } from '../../data/GalleryManager';
import { useNewsSnapshot } from '../../data/NewsManager';
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from 'react-router-dom';

interface ContentPopupProps {
  id: string;
  onClose: () => void;
}

const ContentPopup: React.FC<ContentPopupProps> = ({ id, onClose }) => {
  const { artworks, music: musicItems } = useGallerySnapshot()
  const { items: newsItems } = useNewsSnapshot()
  const { t } = useTranslation();
  const artwork = artworks[id] ?? null;
  const news = newsItems[id] ?? null;
  const music = musicItems[id] ?? null;
  const navigate = useNavigate();
  const location = useLocation();

  const [fadeIn, setFadeIn] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  const handleOutsideClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      triggerFadeOut();
    }
  };

  const handleCloseClick = () => {
    triggerFadeOut();
  };

  const triggerFadeOut = () => {
    const path = location.pathname.toLowerCase();
    const segments = path.split('/').filter(Boolean);
    navigate('/' + segments[0]);
    setFadeOut(true);
    setTimeout(() => {
      onClose();
    }, 500);
  };

  useEffect(() => {
    setFadeIn(true);
  }, []);

  useEffect(() => {
    if (fadeOut) {
      setFadeIn(false);
    }
  }, [fadeOut]);

  if (!artwork && !news && !music) return null;

  const isArtwork = !!artwork;
  const title = artwork
    ? artwork.name
    : news
      ? t(news.name)
      : music?.name ?? '';

  return (
    <div
      className={`fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 transition-opacity duration-500 ease-in-out ${fadeIn ? 'opacity-100' : 'opacity-0'} ${fadeOut ? 'opacity-0' : ''}`}
      onClick={handleOutsideClick}
    >
      <div className={`relative flex h-fit max-h-[88vh] w-[min(94vw,1200px)] flex-col overflow-hidden rounded-lg bg-[#FAF9F6] shadow-lg transform transition-all duration-750 ease-in-out
        ${fadeIn && !fadeOut ? 'translate-y-0' : '-translate-y-200'}
      `}>
        <div className="relative flex shrink-0 items-center justify-center border-b border-[#e1dbcf] px-12 py-4">
          <p className="w-full text-center text-xl font-medium italic md:text-2xl">
            {title}
          </p>
        </div>
        <button
          className="absolute right-4 top-4 z-10 cursor-pointer border-none bg-transparent text-gray-400 transition-colors duration-300 hover:text-black"
          onClick={handleCloseClick}
          aria-label="Close"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
          {isArtwork ? (
            <ArtworkPeace id={id} />
          ) : news ? (
            <NewsPeace id={id} />
          ) : (
            <MusicPeace id={id} />
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentPopup;
