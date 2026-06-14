/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CatalogItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  price?: string;
  category?: string;
  scrapedAt: string;
  sourceUrl: string;
}

export interface ScrapeConfig {
  targetUrl: string;
  username?: string;
  password?: string;
  loginSelector?: string;
  passwordSelector?: string;
  submitSelector?: string;
  paginationUrlPattern: string;
  startPage: number;
  endPage: number;
  titleSelector: string;
  descSelector: string;
  imageSelector: string;
  priceSelector?: string;
  categorySelector?: string;
  rateLimitSeconds: number;
  useGeminiParsing: boolean;
}

export interface ScrapeProgressLog {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'warn' | 'error';
  message: string;
}

export interface ScrapeSessionState {
  isCrawling: boolean;
  progress: number; // 0 to 100
  currentPage: number;
  totalPages: number;
  itemsFound: number;
  logs: ScrapeProgressLog[];
}
