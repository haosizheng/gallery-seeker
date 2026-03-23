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
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className="accent-text">Gallery Seeker</h1>
        <p className={styles.subtitle}>
          Discover high-resolution masterpieces from the world's greatest collections.
        </p>
      </header>

      <div className={styles.searchSection}>
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />
      </div>

      <div className={styles.contentSection}>
        {error && <p className={styles.error}>{error}</p>}
        
        {hasSearched && !isLoading && artworks.length === 0 && !error && (
          <div className={styles.noResults}>
            <p>No masterpieces found for your search. Try a different artist or keyword.</p>
          </div>
        )}

        {isLoading ? (
          <div className={styles.loadingGrid}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className={styles.skeletonCard}></div>
            ))}
          </div>
        ) : (
          <Gallery artworks={artworks} />
        )}
      </div>

      <footer className={styles.footer}>
        <p>Data provided by the <a href="https://www.artic.edu/open-access/public-api" target="_blank" rel="noopener noreferrer">Art Institute of Chicago API</a></p>
      </footer>
    </main>
  );
}
