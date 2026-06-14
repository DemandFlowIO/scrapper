/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { CatalogItem, ScrapeConfig, ScrapeSessionState } from "./types";
import CrawlConfigForm from "./components/CrawlConfigForm";
import CrawlerLogs from "./components/CrawlerLogs";
import CatalogGrid from "./components/CatalogGrid";
import CrawlerScriptGenerator from "./components/CrawlerScriptGenerator";
import CrawlStatsChart from "./components/CrawlStatsChart";
import {
  Library,
  Terminal,
  Code,
  Globe,
  Cpu,
  RefreshCw,
  Sparkles,
  ExternalLink,
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"browse" | "scrape" | "scripts">("browse");
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [scrapeState, setScrapeState] = useState<ScrapeSessionState>({
    isCrawling: false,
    progress: 0,
    currentPage: 1,
    totalPages: 1,
    itemsFound: 0,
    logs: [],
  });

  const [scrapeMetricsHistory, setScrapeMetricsHistory] = useState<Array<{
    timestamp: string;
    progress: number;
    itemsFound: number;
    pagesCrawled: number;
  }>>([]);

  const [isLoadingCatalog, setIsLoadingCatalog] = useState(false);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Default configuration object used for script generator context
  const [lastConfig, setLastConfig] = useState<ScrapeConfig>({
    targetUrl: "https://www.entrepedia.co/library",
    username: "",
    password: "",
    loginSelector: ".login-email-input",
    passwordSelector: ".login-password-input",
    submitSelector: "#btn-auth-submit",
    paginationUrlPattern: "https://www.entrepedia.co/library?page={{page}}",
    startPage: 1,
    endPage: 2,
    titleSelector: ".item-title, h3, .resource-card__title",
    descSelector: ".product-description, p, .resource-card__desc",
    imageSelector: "img, .resource-card__thumb",
    rateLimitSeconds: 2,
    useGeminiParsing: true,
  });

  // Fetch catalog database
  const fetchCatalog = async () => {
    setIsLoadingCatalog(true);
    try {
      const res = await fetch("/api/catalog");
      if (res.ok) {
        const data = await res.json();
        setCatalogItems(data.items || []);
      }
    } catch (err) {
      console.error("Error retrieving catalog:", err);
    } finally {
      setIsLoadingCatalog(false);
    }
  };

  // Fetch current scraper worker status
  const fetchScrapeStatus = async () => {
    try {
      const res = await fetch("/api/scrape/status");
      if (res.ok) {
        const data = await res.json();
        setScrapeState((prev) => {
          // If crawling has just finished, trigger a catalog list reload
          if (prev.isCrawling && !data.isCrawling) {
            fetchCatalog();
          }
          return data;
        });

        // Record metrics if the scraper is crawling or on state change
        if (data.isCrawling) {
          setScrapeMetricsHistory((prev) => {
            const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            
            // Avoid adding duplicate samples where both values are identical to the last sample
            if (prev.length > 0) {
              const last = prev[prev.length - 1];
              if (last.progress === data.progress && last.itemsFound === data.itemsFound) {
                return prev;
              }
            }
            return [
              ...prev,
              {
                timestamp: timeLabel,
                progress: data.progress,
                itemsFound: data.itemsFound,
                pagesCrawled: data.currentPage,
              }
            ];
          });
        }
      }
    } catch (err) {
      console.error("Error fetching scrape status:", err);
    }
  };

  // Trigger server crawler sequence
  const handleStartCrawl = async (config: ScrapeConfig) => {
    setLastConfig(config);
    // Clear previous metrics history and start with dynamic initial point reference at start
    setScrapeMetricsHistory([
      {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        progress: 0,
        itemsFound: 0,
        pagesCrawled: config.startPage,
      }
    ]);
    try {
      const res = await fetch("/api/scrape/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (res.ok) {
        // Switch user tab to Crawl Console to view the logs output in real-time
        setActiveTab("scrape");
        // Trigger status updates immediately
        fetchScrapeStatus();
      }
    } catch (err) {
      console.error("Error launching crawler:", err);
    }
  };

  // Terminate background worker
  const handleAbortCrawl = async () => {
    try {
      await fetch("/api/scrape/abort", { method: "POST" });
      fetchScrapeStatus();
    } catch (err) {
      console.error("Error aborting walk cycle:", err);
    }
  };

  // Manual catalog operations
  const handleDeleteItem = async (id: string) => {
    try {
      const res = await fetch(`/api/catalog/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchCatalog();
      }
    } catch (err) {
      console.error("Error deleting catalog item:", err);
    }
  };

  const handleUpdateItem = async (id: string, updated: Partial<CatalogItem>) => {
    try {
      const res = await fetch(`/api/catalog/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        fetchCatalog();
      }
    } catch (err) {
      console.error("Error updating catalog item:", err);
    }
  };

  const handleAddItem = async (newItem: Omit<CatalogItem, "id" | "scrapedAt">) => {
    try {
      const res = await fetch("/api/catalog/new", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newItem),
      });
      if (res.ok) {
        fetchCatalog();
      }
    } catch (err) {
      console.error("Error adding catalog item:", err);
    }
  };

  const handleClearDatabase = async () => {
    try {
      const res = await fetch("/api/catalog/clear", { method: "POST" });
      if (res.ok) {
        fetchCatalog();
      }
    } catch (err) {
      console.error("Error clearing database:", err);
    }
  };

  const handleClearLogs = () => {
    // Note: session logs sit in-memory on backend, this resets on start crawl anyway. We can clear local state slice
    setScrapeState((prev) => ({ ...prev, logs: [] }));
  };

  // Start/Stop Polling logic based on crawl state
  useEffect(() => {
    fetchScrapeStatus();
    fetchCatalog();
  }, []);

  useEffect(() => {
    if (scrapeState.isCrawling) {
      // Poll every 1.5 seconds for logs
      pollIntervalRef.current = setInterval(() => {
        fetchScrapeStatus();
      }, 1500);
    } else {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    }
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [scrapeState.isCrawling]);

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 flex flex-col font-sans selection:bg-indigo-600/10" id="main-application-frame">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-gray-150 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-sm">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-gray-900 text-sm tracking-tight block">
                Catalog Scraper & Viewer
              </span>
              <span className="text-[10px] text-gray-400 font-medium block">
                Full-Stack Sandboxed Playwright Companion
              </span>
            </div>
          </div>

          {/* Quick Stats Overview */}
          <div className="hidden sm:flex items-center gap-6 text-xs">
            <div className="bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
              <span className="text-gray-500">Cached Library:</span>
              <span className="font-bold text-gray-800">{catalogItems.length} items</span>
            </div>
            
            {scrapeState.isCrawling && (
              <div className="bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-xl flex items-center gap-2 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-indigo-800 font-semibold">
                  Crawling Page {scrapeState.currentPage} of {scrapeState.totalPages}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Navigation Tabs bar */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("browse")}
            className={`py-3.5 px-6 font-semibold text-xs tracking-wider uppercase border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "browse"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <Library className="w-4 h-4" /> Local Catalog Browser ({catalogItems.length})
          </button>
          
          <button
            onClick={() => setActiveTab("scrape")}
            className={`py-3.5 px-6 font-semibold text-xs tracking-wider uppercase border-b-2 transition-all flex items-center gap-2 cursor-pointer relative ${
              activeTab === "scrape"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <Terminal className="w-4 h-4" /> Crawl Console & Config
            {scrapeState.isCrawling && (
              <span className="absolute top-2.5 right-1.5 w-1.5 h-1.5 rounded-full bg-indigo-600 animate-ping"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("scripts")}
            className={`py-3.5 px-6 font-semibold text-xs tracking-wider uppercase border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "scripts"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <Code className="w-4 h-4" /> Download Script
          </button>
        </div>

        {/* Tab 1: Local Catalog Browser (Pristine grid with cards) */}
        {activeTab === "browse" && (
          <div className="space-y-6">
            <CatalogGrid
              items={catalogItems}
              onDeleteItem={handleDeleteItem}
              onUpdateItem={handleUpdateItem}
              onAddItem={handleAddItem}
              onClearDatabase={handleClearDatabase}
              isLoading={isLoadingCatalog}
            />
          </div>
        )}

        {/* Tab 2: Crawl Console & Config (Live terminals and configuration forms) */}
        {activeTab === "scrape" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <CrawlConfigForm
              onStartCrawl={handleStartCrawl}
              onAbortCrawl={handleAbortCrawl}
              isCrawling={scrapeState.isCrawling}
              progress={scrapeState.progress}
            />

            <div className="space-y-6">
              <CrawlerLogs
                logs={scrapeState.logs}
                isCrawling={scrapeState.isCrawling}
                onClearLogs={handleClearLogs}
              />

              {/* Recharts Performance Visualizer */}
              <CrawlStatsChart
                history={scrapeMetricsHistory}
                isCrawling={scrapeState.isCrawling}
              />

              {/* Scraper Stats Dashboard Info card */}
              <div className="bg-white border border-gray-105 rounded-2xl p-5 shadow-xs flex justify-around text-center">
                <div>
                  <span className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">Scraped Items</span>
                  <span className="block text-2xl font-black text-gray-900 mt-2 font-mono">
                    {scrapeState.itemsFound}
                  </span>
                </div>
                <div className="border-r border-gray-100"></div>
                <div>
                  <span className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">Target Pages</span>
                  <span className="block text-2xl font-black text-gray-900 mt-2 font-mono">
                    {scrapeState.totalPages}
                  </span>
                </div>
                <div className="border-r border-gray-100"></div>
                <div>
                  <span className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">Process State</span>
                  <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full mt-1.5 ${
                    scrapeState.isCrawling
                      ? "bg-indigo-50 border border-indigo-100 text-indigo-700 animate-pulse"
                      : "bg-gray-100 border border-gray-150 text-gray-650"
                  }`}>
                    {scrapeState.isCrawling ? "Crawling" : "Standby"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Script Templates Exports */}
        {activeTab === "scripts" && (
          <CrawlerScriptGenerator config={lastConfig} />
        )}
      </main>

      {/* Page Footer */}
      <footer className="bg-white border-t border-gray-150 mt-12 py-6 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-gray-400">
          <p>© 2026 Catalog Scraper & Viewer. Designed with a strict layout grid and pristine human aesthetics.</p>
        </div>
      </footer>
    </div>
  );
}
