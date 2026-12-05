'use client'

import Main from './components/Main';
import { useState, useEffect, useRef } from "react";
import ContentPopup from "./components/artwork/ContentPopup";
import LandPage from "./components/content/LandPage";
import Header from "./components/header/Header";
import { useNavigate } from 'react-router-dom';
import SiteMetadata from "./components/SiteMetadata";

function App() {
  const [isLandPage, setIsLandPage] = useState(true);
  const [returnLandPage, setReturnLandPage] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("about");
  const [goToTab, setGoToTab] = useState<string>("");
  const [openPopup, setOpenPopup] = useState<string | null>(null);
  const touchStartRef = useRef<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setGoToTab("");
  }, [isLandPage]);

  useEffect(() => {
    if (isLandPage || openPopup) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isLandPage, openPopup]);

  const togglePopup = () => {
    setOpenPopup(null);
  };

  useEffect(() => {
    if (!isLandPage) {
      const targetElement = document.getElementById("header");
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
  }, [isLandPage]);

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
