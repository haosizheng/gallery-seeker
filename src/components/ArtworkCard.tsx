'use client';

import React from 'react';
import styles from './ArtworkCard.module.css';

interface Artwork {
  id: number;
  title: string;
  artist: string;
  imageUrl: string;
  fullImageUrl: string;
  score: number;
  matchScore: number;
  resolution: number;
  width: number;
  height: number;
  source: string;
  sourceUrl: string;
}

export default function ArtworkCard({ artwork }: { artwork: Artwork }) {
  const megapixels = (artwork.resolution / 1000000).toFixed(1);

  return (
    <a href={artwork.sourceUrl} target="_blank" rel="noopener noreferrer" className={`${styles.card} animate-fade-in`}>
      <div className={styles.imageWrapper}>
        <img src={artwork.imageUrl} alt={artwork.title} className={styles.image} loading="lazy" />
        <div className={styles.overlay}>
          {artwork.resolution > 0 && (
            <span className={styles.resolutionTag}>{megapixels} MP</span>
          )}
          <span className={styles.matchTag}>{artwork.matchScore}% Match</span>
        </div>
      </div>
      <div className={styles.content}>
        <h3 className={styles.title} title={artwork.title}>{artwork.title}</h3>
        <p className={styles.artist} title={artwork.artist}>{artwork.artist}</p>
        <div className={styles.footer}>
          {artwork.width > 0 && artwork.height > 0 && (
            <span className={styles.dimensions}>{artwork.width} × {artwork.height}</span>
          )}
          <span className={styles.source}>{artwork.source}</span>
        </div>
      </div>
    </a>
  );
}
