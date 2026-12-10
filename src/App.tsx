'use client'

import Main from './components/Main';
import { useState, useEffect, useRef } from "react";
import ContentPopup from "./components/artwork/ContentPopup";
import LandPage from "./components/content/LandPage";
import Header from "./components/header/Header";
import { useLocation, useNavigate } from 'react-router-dom';
import SiteMetadata from "./components/SiteMetadata";
import { useGallerySnapshot } from './data/GalleryManager';
import { useNewsSnapshot } from './data/NewsManager';

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { artworks, music } = useGallerySnapshot();
  const { items: newsItems } = useNewsSnapshot();
  const initialPathSegments = location.pathname.split('/').filter(Boolean);
  const hasInitialRoute = initialPathSegments.length > 0;
  const initialNewsRoute = initialPathSegments[0] === 'news';
  const [isLandPage, setIsLandPage] = useState(!hasInitialRoute);
  const [returnLandPage, setReturnLandPage] = useState(false);
  const [activeTab, setActiveTab] = useState<string>(
    initialNewsRoute ? "newsletter" : hasInitialRoute ? "gallery" : "about",
  );
  const [goToTab, setGoToTab] = useState<string>("");
  const [openPopup, setOpenPopup] = useState<string | null>(
    initialNewsRoute && initialPathSegments.length === 2 ? initialPathSegments[1] : null,
  );
  const hasPopupContent = Boolean(
    openPopup && (artworks[openPopup] || newsItems[openPopup] || music[openPopup]),
  );
  const touchStartRef = useRef<number | null>(null);

  useEffect(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments[0] !== 'news') return;

    setActiveTab('newsletter');
    setOpenPopup(segments.length === 2 ? segments[1] : null);
  }, [location.pathname]);

  useEffect(() => {
    setGoToTab("");
  }, [isLandPage]);

  useEffect(() => {
    if (isLandPage || hasPopupContent) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [hasPopupContent, isLandPage]);

  const togglePopup = () => {
    setOpenPopup(null);
  };

  useEffect(() => {
    if (!isLandPage) {
      const segments = location.pathname.split('/').filter(Boolean);
      const targetSection =
        segments.length === 0 ? 'header' : segments[0] === 'news' ? 'newsletter' : 'gallery';
      const targetElement = document.getElementById(targetSection);
      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    } else {
      setOpenPopup(null);
      navigate('/');
    }
  }, [isLandPage, location.pathname, navigate]);

  const handleWheel = (event: React.WheelEvent) => {
    if (isLandPage) return;
    if (window.scrollY <= 50 && event.deltaY < 0) {
      setReturnLandPage(true);
      setIsLandPage(true);
    }
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    if (event.touches.length === 1) {
      touchStartRef.current = event.touches[0].clientY;
    }
  };

  const handleTouchMove = (event: React.TouchEvent) => {
    if (isLandPage) return;
    if (event.touches.length === 1 && touchStartRef.current !== null) {
      const touchY = event.touches[0].clientY;
      const deltaY = touchY - touchStartRef.current;

      if (window.scrollY <= 50 && deltaY > 50) {
        setReturnLandPage(true);
        setIsLandPage(true);
      }
    }
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  return (
    <>
      <SiteMetadata />
      <div
        style={{
          width: '100%',
        }}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <LandPage
          setIsLandPage={setIsLandPage}
          returnLandPage={returnLandPage}
          setReturnLandPage={setReturnLandPage}
        />

        <Header
          setActiveTab={setActiveTab}
          activeTab={activeTab}
          setGoToTab={setGoToTab}
        />

        <Main
          setActiveTab={setActiveTab}
          goToTab={goToTab}
          setOpenPopup={setOpenPopup}
          setGoToTab={setGoToTab}
        />

        {openPopup && (
          <ContentPopup
            onClose={togglePopup}
            id={openPopup}
          />
        )}
      </div>
    </>
  );
}

export default App;
