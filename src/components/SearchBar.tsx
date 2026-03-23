'use client';

import React, { useState } from 'react';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  onSearch: (query: string, mode: 'museum' | 'web') => void;
  isLoading: boolean;
}

export default function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'museum' | 'web'>('museum');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim(), mode);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.modeToggle}>
        <button 
          type="button"
          className={`${styles.toggleBtn} ${mode === 'museum' ? styles.active : ''}`}
          onClick={() => setMode('museum')}
          disabled={isLoading}
        >
          🏛️ Museums
        </button>
        <button 
          type="button"
          className={`${styles.toggleBtn} ${mode === 'web' ? styles.active : ''}`}
          onClick={() => setMode('web')}
          disabled={isLoading}
        >
          🌐 Web Search
        </button>
      </div>
      <form onSubmit={handleSubmit} className={styles.form}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={mode === 'museum' ? "Search major museums..." : "Search across the entire web..."}
          className={styles.input}
          disabled={isLoading}
        />
        <button type="submit" className={styles.button} disabled={isLoading}>
          {isLoading ? (
            <span className={styles.loader}></span>
          ) : (
            'Search'
          )}
        </button>
      </form>
    </div>
  );
}
