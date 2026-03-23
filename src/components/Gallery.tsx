'use client';

import React from 'react';
import ArtworkCard from './ArtworkCard';
import styles from './Gallery.module.css';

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

interface GalleryProps {
  artworks: Artwork[];
  onImageClick: (url: string) => void;
}

export default function Gallery({ artworks, onImageClick }: GalleryProps) {
  if (artworks.length === 0) {
    return null;
  }

  return (
    <div className={styles.grid}>
      {artworks.map((artwork) => (
        <ArtworkCard 
          key={artwork.id} 
          artwork={artwork} 
          onImageClick={onImageClick} 
        />
      ))}
    </div>
  );
}
