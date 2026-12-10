import React from "react";
import { useTranslation } from "react-i18next";
import { useNewsSnapshot } from '../../data/NewsManager';
import FrameThumbnail from "../artwork/FrameThumbnail";
import { useNavigate } from 'react-router-dom';

interface NewsletterProps {
  setOpenPopup: React.Dispatch<React.SetStateAction<string | null>>;
}

const Newsletter: React.FC<NewsletterProps> = ({ setOpenPopup }) => {
  const { t } = useTranslation();
  const { items: news, status } = useNewsSnapshot()
  const navigate = useNavigate();

  const handleClick = (id: string) => {
    setOpenPopup(id);
    navigate(`/news/${encodeURIComponent(id)}`);
  };

  return (
    <>
      <div className="flex w-full items-center px-4 pb-8">
        <div className="flex-grow border-t border-gray-300"></div>
        <h2 className="px-4 text-center text-[25px] md:text-[30px] whitespace-nowrap">{t("header.newsletter")}</h2>
        <div className="flex-grow border-t border-gray-300"></div>
      </div>
      <p className="mb-5 text-center text-[20px] md:text-[25px]">{t("newsletter.description")}</p>
      {status === 'loading' && (
        <p className="text-center" aria-live="polite">{t('newsletter.loading')}</p>
      )}
      {status === 'error' && (
        <p className="text-center" role="alert">{t('newsletter.loadError')}</p>
      )}
      <div className="mx-auto grid w-full max-w-[1184px] grid-cols-2 justify-items-center gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {status === 'ready' && Object.entries(news).map(([item, newItem]) => {
          const formattedDate = newItem.date? new Date(newItem.date).toLocaleDateString('en-GB') : null;
          return (
          <FrameThumbnail
            key={item}
            name={newItem.name}
            imageUrl={newItem.thumbnail}
            onClick={() => handleClick(item)}
            isBig={false}
            {...(formattedDate ? { subtitle: formattedDate } : {})}
          />
        )})}
      </div>
    </>
  );
  
};

export default Newsletter;
