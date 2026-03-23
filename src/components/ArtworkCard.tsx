'use client';

import React from 'react';
import styles from './ArtworkCard.module.css';

interface Artwork {
  id: string | number;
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

interface ArtworkCardProps {
  artwork: Artwork;
  onImageClick: (url: string) => void;
}

export default function ArtworkCard({ artwork, onImageClick }: ArtworkCardProps) {
  return (
    <div className={`${styles.card} animate-fade-in`}>
      <div className={styles.imageContainer} onClick={() => onImageClick(artwork.imageUrl || artwork.fullImageUrl)}>
        <img 
          src={artwork.imageUrl} 
          alt={artwork.title} 
          className={styles.image} 
          loading="lazy" 
        />
        <div className={styles.overlay}>
          {artwork.resolution > 0 && (
            <span className={styles.infoTag}>{(artwork.resolution / 1000000).toFixed(1)} MP</span>
          )}
          <span className={styles.infoTag}>{artwork.matchScore}%</span>
        </div>
      </div>
      
      <div className={styles.details}>
        <div className={styles.textGroup}>
          <h3 className={styles.title}>{artwork.title}</h3>
          <p className={styles.artist}>{artwork.artist}</p>
        </div>
        
        <div className={styles.meta}>
          {artwork.width > 0 && (
            <span className={styles.dimensions}>{artwork.width} × {artwork.height}</span>
          )}
          <a href={artwork.sourceUrl} target="_blank" rel="noopener noreferrer" className={styles.sourceLink}>
            {artwork.source} →
          </a>
        </div>
      </div>
    </div>
  );
}
