/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ScrapeConfig } from "../types";
import { Play, Square, Settings, Key, Globe, Search, HelpCircle, Sparkles } from "lucide-react";

interface CrawlConfigFormProps {
  onStartCrawl: (config: ScrapeConfig) => void;
  onAbortCrawl: () => void;
  isCrawling: boolean;
  progress: number;
}

export default function CrawlConfigForm({
  onStartCrawl,
  onAbortCrawl,
  isCrawling,
  progress,
}: CrawlConfigFormProps) {
  const [config, setConfig] = useState<ScrapeConfig>(() => {
    const saved = localStorage.getItem("scraping_companion_config");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved config from localStorage:", e);
      }
    }
    return {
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
    };
  });

  // Sync state mutations to localStorage automatically
  useEffect(() => {
    localStorage.setItem("scraping_companion_config", JSON.stringify(config));
  }, [config]);

  const [activeTab, setActiveTab] = useState<"target" | "auth" | "selectors" | "limits">("target");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartCrawl(config);
  };

  const handlePresetSelect = (preset: string) => {
    if (preset === "entrepedia") {
      setConfig({
        targetUrl: "https://www.entrepedia.co/library",
        username: "user@entrepedia.demo",
        password: "secure_password_101",
        loginSelector: "input[type=email], .auth-username",
        passwordSelector: "input[type=password], .auth-password",
        submitSelector: "button.submit-login, .auth-submit-btn",
        paginationUrlPattern: "https://www.entrepedia.co/library?page={{page}}",
        startPage: 1,
        endPage: 2,
        titleSelector: ".card-title, .product-title, h3.title",
        descSelector: ".product-desc, p.description",
        imageSelector: "img.card-img, .product-thumbnail",
        rateLimitSeconds: 2,
        useGeminiParsing: true,
      });
    } else if (preset === "generic") {
      setConfig({
        targetUrl: "https://news.ycombinator.com",
        username: "",
        password: "",
        loginSelector: "",
        passwordSelector: "",
        submitSelector: "",
        paginationUrlPattern: "https://news.ycombinator.com/news?p={{page}}",
        startPage: 1,
        endPage: 1,
        titleSelector: "span.titleline > a",
        descSelector: "span.score",
        imageSelector: "td.title img",
        rateLimitSeconds: 4,
        useGeminiParsing: false,
      });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" id="crawl-config-card">
      <div className="p-6 bg-linear-to-r from-gray-50 to-white border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-600" />
            Scrape Controller Configuration
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Configure target URL, human-rate limits, and element selectors</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => handlePresetSelect("entrepedia")}
            className="px-3 py-1 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors cursor-pointer"
          >
            Entrepedia Preset
          </button>
          <button
            type="button"
            onClick={() => handlePresetSelect("generic")}
            className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
          >
            HackerNews Preset
          </button>
        </div>
      </div>

      <div className="flex border-b border-gray-100 bg-gray-50/50">
        <button
          onClick={() => setActiveTab("target")}
          className={`flex-1 py-3 text-xs font-medium border-b-2 text-center transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === "target"
              ? "border-indigo-600 text-indigo-600 bg-white"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <Globe className="w-4 h-4" /> Destination Target
        </button>
        <button
          onClick={() => setActiveTab("auth")}
          className={`flex-1 py-3 text-xs font-medium border-b-2 text-center transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === "auth"
              ? "border-indigo-600 text-indigo-600 bg-white"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <Key className="w-4 h-4" /> Authentication (Cookie Session)
        </button>
        <button
          onClick={() => setActiveTab("selectors")}
          className={`flex-1 py-3 text-xs font-medium border-b-2 text-center transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === "selectors"
              ? "border-indigo-600 text-indigo-600 bg-white"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <Search className="w-4 h-4" /> HTML DOM Selectors
        </button>
        <button
          onClick={() => setActiveTab("limits")}
          className={`flex-1 py-3 text-xs font-medium border-b-2 text-center transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === "limits"
              ? "border-indigo-600 text-indigo-600 bg-white"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <Sparkles className="w-4 h-4" /> Smart Scraper Settings
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Tab 1: Destination target */}
        {activeTab === "target" && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1" htmlFor="target-url-input">
                Target Platform Seed URL
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="url"
                  id="target-url-input"
                  required
                  value={config.targetUrl}
                  onChange={(e) => setConfig({ ...config, targetUrl: e.target.value })}
                  placeholder="https://www.entrepedia.co/library"
                  className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">First seed entry point where authentication begins if cookies expire.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1" htmlFor="pagination-pattern-input">
                Pagination URL Regex Pattern
              </label>
              <input
                type="text"
                id="pagination-pattern-input"
                required
                value={config.paginationUrlPattern}
                onChange={(e) => setConfig({ ...config, paginationUrlPattern: e.target.value })}
                placeholder="https://www.entrepedia.co/library?page={{page}}"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
              />
              <p className="text-xs text-gray-400 mt-1">Use <code className="bg-gray-100 px-1 py-0.5 rounded text-indigo-600 font-mono">{"{{page}}"}</code> as the iterator parameter identifier.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1" htmlFor="start-page-input">
                  Start Page
                </label>
                <input
                  type="number"
                  id="start-page-input"
                  min="1"
                  value={config.startPage}
                  onChange={(e) => setConfig({ ...config, startPage: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1" htmlFor="end-page-input">
                  End Page
                </label>
                <input
                  type="number"
                  id="end-page-input"
                  min="1"
                  value={config.endPage}
                  onChange={(e) => setConfig({ ...config, endPage: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Authentication */}
        {activeTab === "auth" && (
          <div className="space-y-4">
            <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl text-xs text-indigo-900 flex items-start gap-2.5">
              <HelpCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <span className="font-semibold block mb-0.5">Playwright Authentication Loop</span>
                These credentials will navigate to the target site login form, type values in, press submit button, and extract the resulting cookies. Leave blank if the library content doesn't require a login session.
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1" htmlFor="login-username-input">
                  Username / Email
                </label>
                <input
                  type="text"
                  id="login-username-input"
                  value={config.username}
                  onChange={(e) => setConfig({ ...config, username: e.target.value })}
                  placeholder="contact@claytonjohnson.net"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1" htmlFor="login-password-input">
                  Session Password
                </label>
                <input
                  type="password"
                  id="login-password-input"
                  value={config.password}
                  onChange={(e) => setConfig({ ...config, password: e.target.value })}
                  placeholder="••••••••••••••"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-gray-100">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Login Form CSS Targets</span>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] text-gray-400 font-medium uppercase mb-0.5" htmlFor="login-selector-input">Login Input</label>
                  <input
                    type="text"
                    id="login-selector-input"
                    value={config.loginSelector}
                    onChange={(e) => setConfig({ ...config, loginSelector: e.target.value })}
                    className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-medium uppercase mb-0.5" htmlFor="login-pw-selector-input">Password Input</label>
                  <input
                    type="text"
                    id="login-pw-selector-input"
                    value={config.passwordSelector}
                    onChange={(e) => setConfig({ ...config, passwordSelector: e.target.value })}
                    className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-medium uppercase mb-0.5" htmlFor="submit-selector-input">Submit Button</label>
                  <input
                    type="text"
                    id="submit-selector-input"
                    value={config.submitSelector}
                    onChange={(e) => setConfig({ ...config, submitSelector: e.target.value })}
                    className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Selectors */}
        {activeTab === "selectors" && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-600">
              Set standard CSS query selectors (e.g. <code className="bg-white px-1 border rounded text-indigo-600">.title-node</code>, <code className="bg-white px-1 border rounded text-indigo-600">h3</code>, <code className="bg-white px-1 border rounded text-indigo-600">p.desc</code>) of the elements on the product pages.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1" htmlFor="title-selector-input">
                  Document Title CSS Selector
                </label>
                <input
                  type="text"
                  id="title-selector-input"
                  required
                  value={config.titleSelector}
                  onChange={(e) => setConfig({ ...config, titleSelector: e.target.value })}
                  placeholder=".item-title"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1" htmlFor="desc-selector-input">
                  Description Selector
                </label>
                <input
                  type="text"
                  id="desc-selector-input"
                  value={config.descSelector || ""}
                  onChange={(e) => setConfig({ ...config, descSelector: e.target.value })}
                  placeholder=".product-description"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1" htmlFor="image-selector-input">
                  Image Card Target Tag (e.g. img)
                </label>
                <input
                  type="text"
                  id="image-selector-input"
                  value={config.imageSelector || ""}
                  onChange={(e) => setConfig({ ...config, imageSelector: e.target.value })}
                  placeholder="img"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1" htmlFor="price-selector-input">
                  Price CSS Selector (Optional)
                </label>
                <input
                  type="text"
                  id="price-selector-input"
                  value={config.priceSelector || ""}
                  onChange={(e) => setConfig({ ...config, priceSelector: e.target.value })}
                  placeholder=".item-price"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Smart settings */}
        {activeTab === "limits" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1" htmlFor="rate-limit-input">
                Anti-Ban Dynamic Sleep Delay (Seconds)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  id="rate-limit-input"
                  min="1"
                  max="10"
                  step="1"
                  value={config.rateLimitSeconds}
                  onChange={(e) => setConfig({ ...config, rateLimitSeconds: parseInt(e.target.value) })}
                  className="flex-1 accent-indigo-600"
                />
                <span className="font-mono text-sm px-3 py-1 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 min-w-[50px] text-center">
                  {config.rateLimitSeconds}s
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Introduces randomized timeouts (e.g., <code className="bg-gray-100 p-0.5 rounded text-indigo-600">{config.rateLimitSeconds} - {config.rateLimitSeconds + 3}</code> seconds) between each page navigation. Mimics organic mouse browsing cadence.
              </p>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.useGeminiParsing}
                  onChange={(e) => setConfig({ ...config, useGeminiParsing: e.target.checked })}
                  className="w-4.5 h-4.5 accent-indigo-600 rounded-sm mt-0.5 cursor-pointer"
                />
                <div>
                  <span className="text-sm font-semibold text-gray-900 block flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                    Bypass Blocks with Gemini AI Structuring Agent
                  </span>
                  <span className="text-xs text-gray-500 font-normal block leading-relaxed mt-0.5">
                    If page structure changes or raw layouts return dirty strings, the server proxies page markup segments directly through Gemini 3.5 Flash to automatically rebuild elegant titles, robust pricing tags, and structured categories. Highly recommended!
                  </span>
                </div>
              </label>
            </div>
          </div>
        )}

        {/* Start/Status Action Segment */}
        <div className="pt-6 border-t border-gray-100">
          {isCrawling ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="font-medium text-indigo-600 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping"></span>
                  Active Page Cycle: #{progress}%
                </span>
                <span>Crawling in background...</span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <button
                type="button"
                onClick={onAbortCrawl}
                className="w-full py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Square className="w-4 h-4" /> Stop & Terminate Crawl Process
              </button>
            </div>
          ) : (
            <button
              type="submit"
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <Play className="w-4 h-4" /> Run Crawler Sequence
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
