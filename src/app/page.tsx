'use client';

import React, { useState } from 'react';
import SearchBar from '@/components/SearchBar';
import Gallery from '@/components/Gallery';
import styles from './page.module.css';

export default function Home() {
  const [artworks, setArtworks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleSearch = async (query: string, mode: 'museum' | 'web') => {
    setIsLoading(true);
    setError('');
    setHasSearched(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&mode=${mode}`);
      const data = await response.json();
      if (data.error) {
        setError(data.error);
      } else {
        setArtworks(data.data || []);
      }
    } catch (err) {
      setError('An error occurred during search.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.main}>
      {/* Search Section is now the primary focus at the top */}
      <div className={styles.searchSection}>
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />
      </div>

      <div className={styles.contentSection}>
        {error && <p className={styles.error}>{error}</p>}
        
        {hasSearched && !isLoading && artworks.length === 0 && !error && (
          <div className={styles.noResults}>
            <p>No results found for your search.</p>
          </div>
        )}

        {isLoading ? (
          <div className={styles.loadingGrid}>
            {[...Array(8)].map((_, i) => (
              <div key={i} className={styles.skeletonCard}></div>
            ))}
          </div>
        ) : (
          <Gallery artworks={artworks} onImageClick={setSelectedImage} />
        )}
      </div>

      {/* Simplified Footer */}
      <footer className={styles.footer}>
        <p>Curated from global art collections.</p>
      </footer>

      {/* Lightbox / Modal */}
      {selectedImage && (
        <div className={styles.modal} onClick={() => setSelectedImage(null)}>
          <div className={styles.modalContent}>
            <img src={selectedImage} alt="Enlarged" className={styles.fullImage} />
            <button className={styles.closeBtn}>×</button>
          </div>
        </div>
      )}
    </main>
  );
}
