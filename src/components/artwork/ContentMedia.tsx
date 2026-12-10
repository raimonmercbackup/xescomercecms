'use client'

import Slider from 'react-slick'
import styles from './ContentMedia.module.css'

interface ContentMediaProps {
  images: string[]
  alt: string
}

const carouselSettings = {
  dots: true,
  infinite: true,
  speed: 500,
  slidesToShow: 1,
  slidesToScroll: 1,
  adaptiveHeight: false,
}

export default function ContentMedia({ images, alt }: ContentMediaProps) {
  if (images.length === 0) return null

  return (
    <div className={styles.mediaStage}>
      {images.length > 1 ? (
        <Slider {...carouselSettings} className={styles.carousel}>
          {images.map((image, index) => (
            <div className={styles.slide} key={`${image}-${index}`}>
              <img className={styles.mediaImage} src={image} alt={`${alt} - ${index + 1}`} />
            </div>
          ))}
        </Slider>
      ) : (
        <img className={styles.mediaImage} src={images[0]} alt={alt} />
      )}
    </div>
  )
}
