/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ScrapeConfig } from "../types";
import { generatePythonPlaywrightScript, generateNodePlaywrightScript } from "../utils/templates";
import { Code, Check, Copy, Download, HelpCircle, Terminal } from "lucide-react";

interface CrawlerScriptGeneratorProps {
  config: ScrapeConfig;
}

export default function CrawlerScriptGenerator({ config }: CrawlerScriptGeneratorProps) {
  const [activeLang, setActiveLang] = useState<"python" | "node">("python");
  const [copied, setCopied] = useState(false);

  // Generate codes dynamically
  const pythonCode = generatePythonPlaywrightScript(config);
  const nodeCode = generateNodePlaywrightScript(config);
  const activeCode = activeLang === "python" ? pythonCode : nodeCode;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const filename = activeLang === "python" ? "playwright_scraper.py" : "playwright_scraper.js";
    const blob = new Blob([activeCode], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" id="script-generator-widget">
      <div className="p-6 border-b border-gray-100 bg-linear-to-r from-gray-50 to-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight flex items-center gap-2">
            <Code className="w-5 h-5 text-indigo-600" />
            Produce Standalone Crawler Script
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Auto-generate professional automation templates based on your interactive console inputs.
          </p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setActiveLang("python")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeLang === "python" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Python (Asyncio + Pandas)
          </button>
          <button
            onClick={() => setActiveLang("node")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeLang === "node" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Node.js (Axios + CommonJS)
          </button>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {/* Instruction Info box */}
        <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl text-xs text-slate-600 space-y-2">
          <span className="font-semibold text-slate-900 flex items-center gap-1.5 text-xs">
            <Terminal className="w-4 h-4 text-indigo-600" />
            Vetted Local Execution Guide
          </span>
          {activeLang === "python" ? (
            <div className="space-y-1.5 leading-relaxed">
              <p>This Python script uses asynchronous Playwright to load dynamic javascript-heavy dashboards safely, handle credentials, and use human-like delays to prevent bans.</p>
              <p className="font-medium text-slate-700">Pre-requisite Setup commands:</p>
              <pre className="p-2 bg-slate-900 text-slate-300 rounded font-mono text-[11px] select-all overflow-x-auto">
                pip install playwright pandas requests && playwright install chromium
              </pre>
            </div>
          ) : (
            <div className="space-y-1.5 leading-relaxed">
              <p>This Node.js script uses Playwright's browser engine to drive chrome, simulate scroll patterns for lazy loading images, and save images physically into folders.</p>
              <p className="font-medium text-slate-700">Pre-requisite Setup commands:</p>
              <pre className="p-2 bg-slate-900 text-slate-300 rounded font-mono text-[11px] select-all overflow-x-auto">
                npm install playwright axios && npx playwright install chromium
              </pre>
            </div>
          )}
        </div>

        {/* Code Display Container */}
        <div className="relative border border-gray-100 rounded-xl bg-slate-900 overflow-hidden text-xs">
          {/* Action buttons embedded in toolbar */}
          <div className="absolute right-4 top-4 z-10 flex gap-1.5">
            <button
              onClick={handleCopy}
              className="p-1 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-750 transition-colors flex items-center gap-1 cursor-pointer font-semibold text-[11px]"
              title="Copy to Clipboard"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy Code"}
            </button>
            <button
              onClick={handleDownload}
              className="p-1 px-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center gap-1 cursor-pointer font-semibold text-[11px]"
              title="Download Script"
            >
              <Download className="w-3.5 h-3.5" />
              Download Script
            </button>
          </div>

          <pre className="p-6 pt-16 max-h-[420px] overflow-auto text-slate-300 font-mono leading-relaxed select-all">
            {activeCode}
          </pre>
        </div>
      </div>
    </div>
  );
}
