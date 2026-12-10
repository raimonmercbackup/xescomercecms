import React from "react";
import { useGallerySnapshot } from '../../data/GalleryManager';
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { useTranslation } from "react-i18next";
import ContentMedia from "./ContentMedia";

interface ArtworkPeaceProps {
  id: string;
}

const ArtworkPeace: React.FC<ArtworkPeaceProps> = ({ id }) => {
  const { artworks } = useGallerySnapshot()
  const artwork = artworks[id] ?? null;
  const { t } = useTranslation();

  if (!artwork) return null;

  const images = (artwork.images ?? []).map((image) =>
    typeof image === "string" ? image : image.src,
  );
  const thumbnail = typeof artwork.thumbnail === "string"
    ? artwork.thumbnail
    : artwork.thumbnail.src;
  const displayedImages = images.length > 0 ? images : [thumbnail];

  return (
    <article className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10">
      <div className="order-1 min-w-0 lg:order-2">
        <ContentMedia images={displayedImages} alt={artwork.name} />
      </div>

      <div className="order-2 min-w-0 text-left leading-relaxed text-gray-900 lg:order-1">
        <div className="mb-5 flex flex-wrap gap-x-6 gap-y-2 border-b border-[#e1dbcf] pb-4 text-sm text-gray-700">
          {artwork.editor && (
            <p>
              <strong className="font-medium text-gray-900">{t('assets.terms.editor')}:</strong> {artwork.editor}
            </p>
          )}
          {artwork.technique && (
            <p>
              <strong className="font-medium text-gray-900">{t('assets.terms.technique')}:</strong>{" "}
              {artwork.technique.startsWith("assets.") ? t(artwork.technique) : artwork.technique}
            </p>
          )}
          {artwork.dimensions && (
            <p>
              <strong className="font-medium text-gray-900">{t('assets.terms.dimensions')}:</strong> {artwork.dimensions}
            </p>
          )}
          {artwork.location && (
            <p>
              <strong className="font-medium text-gray-900">{t('assets.terms.location')}:</strong>{" "}
              {artwork.location.startsWith("assets.") ? t(artwork.location) : artwork.location}
            </p>
          )}
          <p>
            <strong className="font-medium text-gray-900">{t('assets.terms.year')}:</strong> {artwork.year}
          </p>
        </div>
        <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
          {t(artwork.description)}
        </ReactMarkdown>
      </div>
    </article>
  );
};

export default ArtworkPeace;
