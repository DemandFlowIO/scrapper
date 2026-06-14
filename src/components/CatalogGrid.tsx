/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CatalogItem } from "../types";
import { Search, Trash2, Edit2, Plus, ExternalLink, RefreshCw, X, Check, Save, Download } from "lucide-react";
import Papa from "papaparse";

interface CatalogGridProps {
  items: CatalogItem[];
  onDeleteItem: (id: string) => void;
  onUpdateItem: (id: string, updated: Partial<CatalogItem>) => void;
  onAddItem: (item: Omit<CatalogItem, "id" | "scrapedAt">) => void;
  onClearDatabase: () => void;
  isLoading: boolean;
}

export default function CatalogGrid({
  items,
  onDeleteItem,
  onUpdateItem,
  onAddItem,
  onClearDatabase,
  isLoading,
}: CatalogGridProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Handler to export catalog items to a downloadable CSV utilizing PapaParse
  const handleExportCSV = () => {
    if (items.length === 0) return;
    try {
      const exportData = items.map((item) => ({
        ID: item.id,
        Title: item.title,
        Description: item.description,
        Price: item.price || "Free",
        Category: item.category || "General Resources",
        ScrapedAt: item.scrapedAt,
        SourceUrl: item.sourceUrl,
        ImageUrl: item.imageUrl,
      }));

      const csv = Papa.unparse(exportData);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `catalog_export_${new Date().toISOString().slice(0, 10)}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("PapaParse: Exporting CSV failed", err);
    }
  };
  
  // Modal states
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // New item form state
  const [newItemData, setNewItemData] = useState({
    title: "",
    description: "",
    imageUrl: "",
    price: "Free",
    category: "General Resources",
    sourceUrl: "https://www.entrepedia.co/library",
  });

  // Unique categories derived dynamically
  const categories = ["All", ...Array.from(new Set(items.map((i) => i.category || "General Resources")))];

  // Filter logic
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory =
      selectedCategory === "All" || (item.category || "General Resources") === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Edit form submit helper
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      onUpdateItem(editingItem.id, editingItem);
      setEditingItem(null);
    }
  };

  // Add form submit helper
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItemData.title.trim()) {
      onAddItem(newItemData);
      setIsAddingNew(false);
      setNewItemData({
        title: "",
        description: "",
        imageUrl: "",
        price: "Free",
        category: "General Resources",
        sourceUrl: "https://www.entrepedia.co/library",
      });
    }
  };

  return (
    <div className="space-y-6" id="catalog-explorer-viewport">
      {/* Search & Action Panel */}
      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search titles, descriptions, and tag criteria..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-255 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
          {searchQuery && (
            <div className="text-[11px] text-gray-500 font-medium mt-1.5 ml-1">
              Found <span className="font-bold text-indigo-600">{filteredItems.length}</span> matching entries out of {items.length} total.
            </div>
          )}
        </div>

        <div className="flex gap-2.5 w-full md:w-auto shrink-0 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => setIsAddingNew(true)}
            className="flex-1 sm:flex-initial py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Product Manual
          </button>

          <button
            onClick={handleExportCSV}
            disabled={items.length === 0}
            className="flex-1 sm:flex-initial py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors border border-emerald-100 flex items-center justify-center gap-1.5"
            title="Export items to CSV format using PapaParse"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          
          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to clear your local database catalog completely? This cannot be undone.")) {
                onClearDatabase();
              }
            }}
            disabled={items.length === 0}
            className="flex-1 sm:flex-initial py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" /> Format Library
          </button>
        </div>
      </div>

      {/* Category Horizontal Filter Tags */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full cursor-pointer transition-all whitespace-nowrap border ${
              selectedCategory === category
                ? "bg-indigo-600 border-indigo-600 text-white font-semibold"
                : "bg-white border-gray-150 text-gray-600 hover:bg-gray-50 hover:border-gray-350"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Grid Content */}
      {isLoading ? (
        <div className="text-center py-20 bg-gray-50/50 rounded-2xl border border-gray-100">
          <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm font-medium">Re-syncing with database cache...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-20 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <p className="text-gray-500 text-sm font-medium mb-1">No matching products found in library.</p>
          <p className="text-xs text-gray-400">Run a scraper iteration above or add a manual asset to feed the list.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col group h-full"
              id={`catalog-card-${item.id}`}
            >
              {/* Product Header Graphics Aspect Card */}
              <div className="aspect-video relative overflow-hidden bg-gray-100 border-b border-gray-100 shrink-0">
                <img
                  src={item.imageUrl || "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=600"}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    // fallback graphic
                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=600";
                  }}
                />
                
                {/* Float Elements (Category badge and price tags) */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                  <span className="px-2.5 py-0.5 bg-gray-900/90 text-white font-semibold text-[10px] uppercase tracking-wider rounded-md backdrop-blur-xs">
                    {item.category || "General Resources"}
                  </span>
                </div>
                
                <div className="absolute bottom-3 right-3">
                  <span className="px-2.5 py-1 bg-white border border-gray-100 shadow-sm text-indigo-600 font-bold text-xs rounded-lg">
                    {item.price || "Free"}
                  </span>
                </div>
              </div>

              {/* Main Content Details */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-gray-900 leading-snug tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-650 leading-relaxed line-clamp-4">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-gray-50 flex items-center justify-between text-[10px] text-gray-400 font-mono">
                  <span>ID: {item.id}</span>
                  <span>{new Date(item.scrapedAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Toolbar Actions */}
              <div className="px-5 py-3 border-t border-gray-50 bg-gray-50/50 flex justify-between gap-1.5 shrink-0 select-none">
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1.5 px-3 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Source URL
                </a>

                <div className="flex gap-1">
                  <button
                    onClick={() => setEditingItem(item)}
                    title="Edit Item"
                    className="p-1 px-2.5 text-gray-500 hover:text-indigo-600 hover:bg-slate-100/80 rounded-lg border border-transparent transition-all cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteItem(item.id)}
                    title="Delete Item"
                    className="p-1 px-2.5 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-transparent transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal 1: Edit Item form Dialog Popup */}
      {editingItem && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                <Edit2 className="w-4 h-4 text-indigo-600" />
                Refine Cached Catalog Metadata
              </h3>
              <button
                onClick={() => setEditingItem(null)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Asset Title</label>
                <input
                  type="text"
                  required
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Resource Pricing</label>
                  <input
                    type="text"
                    required
                    value={editingItem.price || ""}
                    onChange={(e) => setEditingItem({ ...editingItem, price: e.target.value })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Category</label>
                  <input
                    type="text"
                    required
                    value={editingItem.category || ""}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Description (Prompt Extract)</label>
                <textarea
                  rows={4}
                  required
                  value={editingItem.description}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-sm focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Cover Image Url</label>
                <input
                  type="url"
                  required
                  value={editingItem.imageUrl}
                  onChange={(e) => setEditingItem({ ...editingItem, imageUrl: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-sm focus:outline-none font-mono"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 font-medium rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-white bg-indigo-600 hover:bg-indigo-700 font-semibold rounded-xl transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                >
                  <Save className="w-4 h-4" /> Save Metadata
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Add Manual Item Popup */}
      {isAddingNew && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                <Plus className="w-4.5 h-4.5 text-indigo-600" />
                Manually Add Resource Document
              </h3>
              <button
                onClick={() => setIsAddingNew(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Asset Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Series A Equity Term Sheet Matrix"
                  value={newItemData.title}
                  onChange={(e) => setNewItemData({ ...newItemData, title: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Price Indicator</label>
                  <input
                    type="text"
                    required
                    value={newItemData.price}
                    onChange={(e) => setNewItemData({ ...newItemData, price: e.target.value })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Category Tag</label>
                  <input
                    type="text"
                    required
                    value={newItemData.category}
                    onChange={(e) => setNewItemData({ ...newItemData, category: e.target.value })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Detailed Summary / Bulletpoints</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Summarize key attributes, slide structures, or worksheets included in this digital download..."
                  value={newItemData.description}
                  onChange={(e) => setNewItemData({ ...newItemData, description: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-sm focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Cover Thumbnail Unsplash Link</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/... or leave blank for auto-generate"
                  value={newItemData.imageUrl}
                  onChange={(e) => setNewItemData({ ...newItemData, imageUrl: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-sm focus:outline-none font-mono"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 font-medium rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-white bg-indigo-600 hover:bg-indigo-700 font-semibold rounded-xl transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-4 h-4" /> Add Asset Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
