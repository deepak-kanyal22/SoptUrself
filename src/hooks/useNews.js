import { useState, useCallback } from 'react';
import axios from 'axios';
import { saveWithExpiry, getWithExpiry } from '../utils/storage';

const CATEGORIES = ['technology', 'science', 'health', 'business', 'sports'];
const API_KEY = import.meta.env.VITE_NEWS_API_KEY;
const BASE_URL = 'https://newsapi.org/v2/top-headlines';

export function useNews() {
  const [articles, setArticles] = useState({});
  const [loading, setLoading] = useState({});
  const [error, setError] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');

  const fetchCategory = useCallback(async (category) => {
    const cacheKey = `news_${category}`;
    const cached = getWithExpiry(cacheKey);
    if (cached) {
      setArticles(prev => ({ ...prev, [category]: cached }));
      return;
    }

    setLoading(prev => ({ ...prev, [category]: true }));
    setError(prev => ({ ...prev, [category]: null }));

    try {
      const { data } = await axios.get(BASE_URL, {
        params: {
          category,
          apiKey: API_KEY,
          pageSize: 10,
          language: 'en',
        },
      });

      const filtered = data.articles.filter(a => a.title && a.urlToImage);
      saveWithExpiry(cacheKey, filtered, 15 * 60 * 1000);
      setArticles(prev => ({ ...prev, [category]: filtered }));
    } catch (err) {
      const msg =
        err.response?.status === 401
          ? 'Invalid News API key. Please check your .env file.'
          : err.response?.status === 429
          ? 'News API rate limit reached. Try again later.'
          : 'Failed to load news. Please try again.';
      setError(prev => ({ ...prev, [category]: msg }));
    } finally {
      setLoading(prev => ({ ...prev, [category]: false }));
    }
  }, []);

  const fetchAll = useCallback(() => {
    CATEGORIES.forEach(fetchCategory);
  }, [fetchCategory]);

  const getFiltered = useCallback(
    (category) => {
      const items = articles[category] || [];
      let filtered = searchQuery
        ? items.filter(
            a =>
              a.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
              a.description?.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : items;

      if (sortBy === 'date') {
        filtered = [...filtered].sort(
          (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)
        );
      } else if (sortBy === 'source') {
        filtered = [...filtered].sort((a, b) =>
          (a.source?.name || '').localeCompare(b.source?.name || '')
        );
      }

      return filtered;
    },
    [articles, searchQuery, sortBy]
  );

  return {
    articles,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    fetchCategory,
    fetchAll,
    getFiltered,
    categories: CATEGORIES,
  };
}
