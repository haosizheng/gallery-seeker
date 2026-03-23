import { NextResponse } from 'next/server';

const SERPER_API_KEY = process.env.SERPER_API_KEY;

// Art Institute of Chicago
async function fetchArtInstitute(q: string) {
  try {
    const res = await fetch(`https://api.artic.edu/api/v1/artworks/search?q=${encodeURIComponent(q)}&fields=id,title,image_id,artist_display,score,thumbnail&limit=15`);
    const data = await res.json();
    if (!data.data || !Array.isArray(data.data)) return [];
    return data.data.filter((item: any) => item.image_id).map((item: any) => ({
      id: `artic-${item.id}`,
      title: item.title,
      artist: (item.artist_display || '').split('\n')[0],
      imageUrl: `https://www.artic.edu/iiif/2/${item.image_id}/full/843,/0/default.jpg`,
      source: 'Art Institute of Chicago',
      sourceUrl: `https://www.artic.edu/artworks/${item.id}`,
      score: item.score || 0,
      resolution: (item.thumbnail?.width || 0) * (item.thumbnail?.height || 0),
      width: item.thumbnail?.width || 0,
      height: item.thumbnail?.height || 0,
    }));
  } catch (error) {
    console.error('Artic fetch error:', error);
    return [];
  }
}

// Cleveland Museum of Art
async function fetchCleveland(q: string) {
  try {
    const res = await fetch(`https://openaccess-api.clevelandart.org/api/artworks/?q=${encodeURIComponent(q)}&limit=15&has_image=1`);
    const data = await res.json();
    if (!data.data || !Array.isArray(data.data)) return [];
    return data.data.map((item: any) => ({
      id: `cleveland-${item.id}`,
      title: item.title,
      artist: item.creators?.[0]?.description || 'Unknown Artist',
      imageUrl: item.images?.web?.url,
      source: 'Cleveland Museum of Art',
      sourceUrl: item.url || `https://www.clevelandart.org/art/${item.accession_number}`,
      score: 50, // Baseline for metadata match
      resolution: (item.images?.web?.width || 0) * (item.images?.web?.height || 0) || 1800000,
      width: item.images?.web?.width || 1600,
      height: item.images?.web?.height || 1200,
    }));
  } catch (error) {
    console.error('Cleveland fetch error:', error);
    return [];
  }
}

// Serper (General Web Image Search)
async function fetchSerper(q: string) {
  if (!SERPER_API_KEY) {
    console.warn('SERPER_API_KEY is missing');
    return [];
  }
  try {
    const res = await fetch('https://google.serper.dev/images', {
      method: 'POST',
      headers: { 
        'X-API-KEY': SERPER_API_KEY, 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ q, num: 30 }),
    });
    const data = await res.json();
    if (!data.images || !Array.isArray(data.images)) return [];
    return data.images.map((item: any, idx: number) => ({
      id: `serper-${idx}-${item.imageUrl}`,
      title: item.title || 'Untitled',
      artist: 'Found on Web',
      imageUrl: item.imageUrl,
      source: item.source || 'Web Search',
      sourceUrl: item.link,
      score: Math.max(0, 100 - idx * 3), // Recalculate score based on rank
      resolution: (item.imageWidth || 0) * (item.imageHeight || 0),
      width: item.imageWidth || 0,
      height: item.imageHeight || 0,
    }));
  } catch (error) {
    console.error('Serper fetch error:', error);
    return [];
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');
  const mode = searchParams.get('mode') || 'museum'; // 'museum' or 'web'

  if (!q) {
    return NextResponse.json({ data: [] });
  }

  let allResults: any[] = [];
  
  if (mode === 'web') {
    allResults = await fetchSerper(q);
  } else {
    // Parallel fetch from multiple museums
    const [artic, cleveland] = await Promise.all([
      fetchArtInstitute(q),
      fetchCleveland(q),
    ]);
    allResults = [...artic, ...cleveland];
  }

  if (allResults.length === 0) {
    return NextResponse.json({ data: [] });
  }

  // Normalize and sort
  const maxScore = Math.max(...allResults.map(d => d.score), 1);
  const maxRes = Math.max(...allResults.map(d => d.resolution), 1);

  const sortedData = allResults.sort((a, b) => {
    // Weight: 40% match relevancy, 60% resolution
    const normA = (a.score / maxScore) * 0.4 + (a.resolution / maxRes) * 0.6;
    const normB = (b.score / maxScore) * 0.4 + (b.resolution / maxRes) * 0.6;
    return normB - normA;
  }).map(item => ({
    ...item,
    matchScore: Math.round((item.score / maxScore) * 100),
  }));

  return NextResponse.json({ data: sortedData });
}
