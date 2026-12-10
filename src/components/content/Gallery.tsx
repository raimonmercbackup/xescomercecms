import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import FrameThumbnail from "../artwork/FrameThumbnail";
import { GalleryManager, useGallerySnapshot } from '../../data/GalleryManager';
import { VideoManager } from '../../data/VideoManager';
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from 'react-router-dom';

interface GalleryProps {
  setOpenPopup: React.Dispatch<React.SetStateAction<string | null>>;
  setGoToTab: React.Dispatch<React.SetStateAction<string>>;
}

const Gallery: React.FC<GalleryProps> = ({ setOpenPopup, setGoToTab }) => {
  const { t } = useTranslation();
  const galleryManager = GalleryManager.getInstance();
  const videoManager = VideoManager.getInstance();
  const { categories, music, status } = useGallerySnapshot()
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
        const path = location.pathname.toLowerCase();
        const segments = path.split('/').filter(Boolean);
        if (segments[0] === 'news') {
          setSelectedCategory(null);
        }
        else if (segments.length === 0) setSelectedCategory(null);
        else if (segments.length === 1) {
          setSelectedCategory(segments[0])
          setOpenPopup(null);
        }
        else if (segments.length === 2) {
          setSelectedCategory(segments[0]);
          setOpenPopup(segments[1]);
        }
    }, [location.pathname, setOpenPopup]);

  const handleClick = (id: string) => {
    setOpenPopup(id);
    navigate('/' + selectedCategory + "/" + id.toLowerCase());
  };

  const handleClickVideo = (url: string) => {
    window.open(url, "_blank");
  };

  const handleSelectCategory = (name: string) => {
    setSelectedCategory(name)
    setGoToTab("gallery")
    navigate('/' + name);
  };

  const handleGoBack = () => {
    setSelectedCategory(null);
    navigate('/');
  };

  return (
    <>
      <div className="flex w-full items-center px-4 pb-8">
        <div className="flex-grow border-t border-gray-300"></div>
        <h2 className="px-4 text-center text-[25px] md:text-[30px] whitespace-nowrap">{t("header.gallery")}</h2>
        <div className="flex-grow border-t border-gray-300"></div>
      </div>
      {status === 'loading' && (
        <p className="text-center" aria-live="polite">{t('gallery.loading')}</p>
      )}
      {status === 'error' && (
        <p className="text-center" role="alert">{t('gallery.loadError')}</p>
      )}
      <div className="w-full">
        <AnimatePresence mode="wait">
          {selectedCategory ? (
            <motion.div
              key="galleryView"
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ duration: 0.6 }}
            >
              <div className="mx-auto flex max-w-[1184px] items-center justify-between">
                <button
                  className="text-[15px] md:text-[20px] text-gray-600 hover:text-black transition-colors duration-300 cursor-pointer flex items-center gap-2"
                  onClick={() => handleGoBack()}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  {t("gallery.back")}
                </button>
              </div>
              <p className="mb-5 flex-grow text-center text-[20px] md:text-[25px]">
                {t(categories.find((category) => category.slug === selectedCategory)?.name ?? selectedCategory)}
              </p>
              <div className="mx-auto grid w-full max-w-[1184px] grid-cols-2 justify-items-center gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {(() => {
                  if (selectedCategory === "videos") {
                    const videos = videoManager.getAllVideosIDs();
                    return videos.map((item, num) => {
                      const videoItem = videoManager.getById(item);
                      if (!videoItem) return;
                      return (
                      <FrameThumbnail
                        key={num}
                        name={videoItem.subtitle ? videoItem.subtitle : ""}
                        imageUrl={videoItem.thumbnail}
                        onClick={() => handleClickVideo(videoItem.url)}
                        isBig={false}
                        subtitle={videoItem.name}
                      />
                    )})
                  } else if (selectedCategory === 'musica') {
                    return Object.entries(music).map(([id, item]) => (
                      <FrameThumbnail
                        key={id}
                        name={item.name}
                        imageUrl={
                          item.thumbnail ||
                          categories.find((category) => category.slug === 'musica')?.thumbnail ||
                          ''
                        }
                        onClick={() => handleClick(id)}
                        isBig={false}
                      />
                    ))
                  } else {
                    const ids = galleryManager.getIdsByType(selectedCategory);
                    return ids.map((id) => {
                      const artwork = galleryManager.getById(id);
                      if (!artwork) return null;
                      return (
                        <FrameThumbnail
                          key={id}
                          name={artwork.name}
                          imageUrl={artwork.thumbnail}
                          onClick={() => handleClick(id)}
                          isBig={false}
                        />
                      );
                    });
                  }
                })()}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="categoryView"
              initial={{ opacity: 0, x: -300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -300 }}
              transition={{ duration: 0.6 }}
              className="mx-auto grid w-full max-w-[1184px] grid-cols-2 justify-items-center gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
            >
              {categories.map((category) => (
                <FrameThumbnail
                  key={category.slug}
                  name={category.name}
                  imageUrl={category.thumbnail}
                  onClick={() => handleSelectCategory(category.slug)}
                  isBig={false}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default Gallery;
