import React from "react";
import { useNewsSnapshot } from '../../data/NewsManager';
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { useTranslation } from "react-i18next";
import ContentMedia from "./ContentMedia";

interface NewsPeaceProps {
  id: string;
}

const NewsPeace: React.FC<NewsPeaceProps> = ({ id }) => {
  const { items: newsItems } = useNewsSnapshot()
  const news = newsItems[id] ?? null;
  const { t } = useTranslation();

  if (!news) return null;

  const formattedDate = news.date? new Date(news.date).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }) : null;
  const images = news.images ?? [];
  const coverImage = images[0] ?? news.thumbnail;
  const coverImageUrl = typeof coverImage === "string" ? coverImage : coverImage.src;
  const displayedImages = images.length > 0
    ? images.map((image) => typeof image === "string" ? image : image.src)
    : [coverImageUrl];

  return (
    <article className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10">
      <div className="order-1 min-w-0 lg:order-2">
        <ContentMedia images={displayedImages} alt={news.name} />
      </div>

      <div className="order-2 min-w-0 text-left leading-relaxed text-gray-900 lg:order-1">
        {news.subtitle && (
          <p className="mb-4 text-lg italic text-gray-700">{t(news.subtitle)}</p>
        )}
        <div className="mb-5 flex flex-wrap gap-x-6 gap-y-2 border-b border-[#e1dbcf] pb-4 text-sm text-gray-700">
          {news.location && (
            <p>
              <strong className="font-medium text-gray-900">{t('assets.terms.location')}:</strong> {news.location}
            </p>
          )}
          {news.space && (
            <p>
              <strong className="font-medium text-gray-900">{t('newsletter.space')}:</strong> {news.space}
            </p>
          )}
          <p>
            <strong className="font-medium text-gray-900">{t('newsletter.date')}:</strong> {formattedDate}
          </p>
        </div>
        <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
          {t(news.description)}
        </ReactMarkdown>
      </div>
    </article>
  );
};

export default NewsPeace;
