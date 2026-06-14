/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ScrapeProgressLog } from "../types";
import { Terminal, Shield, RefreshCw } from "lucide-react";

interface CrawlerLogsProps {
  logs: ScrapeProgressLog[];
  isCrawling: boolean;
  onClearLogs?: () => void;
}

export default function CrawlerLogs({ logs, isCrawling, onClearLogs }: CrawlerLogsProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col h-[400px]" id="crawler-logs-console">
      <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4.5 h-4.5 text-indigo-400" />
          <span className="text-xs font-semibold text-slate-200 tracking-wider uppercase font-mono">
            Scraper Engine Logs
          </span>
          {isCrawling && (
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-medium text-indigo-400 border border-indigo-400/20 bg-indigo-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
            <Shield className="w-3 h-3" /> Sandbox Mode
          </span>
          {logs.length > 0 && onClearLogs && (
            <button
              onClick={onClearLogs}
              className="text-[10px] text-slate-400 hover:text-white font-medium hover:underline bg-transparent border-0 cursor-pointer"
            >
              Clear Buffer
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 p-4 overflow-y-auto space-y-2.5 font-mono text-xs text-slate-300">
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-1.5">
            <p className="text-center font-normal">Console idle. Configure target parameters and run scraper above.</p>
            <p className="text-[10px] opacity-75">All status codes, human delays, and parsed results print here.</p>
          </div>
        ) : (
          logs.map((log) => {
            let badgeColor = "bg-slate-800 text-slate-400 border-slate-700/50";
            if (log.level === "success") {
              badgeColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
            } else if (log.level === "warn") {
              badgeColor = "bg-amber-500/10 text-amber-400 border-amber-500/20";
            } else if (log.level === "error") {
              badgeColor = "bg-rose-500/10 text-rose-400 border-rose-500/20";
            } else if (log.level === "info") {
              badgeColor = "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
            }

            return (
              <div key={log.id} className="flex gap-3 leading-relaxed items-start pb-1.5 border-b border-slate-800/40">
                <span className="text-slate-600 select-none text-[10px] font-medium mt-0.5 shrink-0">{log.timestamp}</span>
                <span className={`px-1.5 py-0.5 text-[9px] font-semibold border rounded-sm tracking-wider uppercase shrink-0 ${badgeColor}`}>
                  {log.level}
                </span>
                <span className="text-slate-300 select-all font-mono break-all whitespace-pre-line">{log.message}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
