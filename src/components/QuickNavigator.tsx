"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product, Sprint } from "@/types/qa";

interface QuickNavigatorProps {
  products: Product[];
  sprints: Sprint[];
}

export function QuickNavigator({ products, sprints }: QuickNavigatorProps) {
  const router = useRouter();
  const initialProductId = products[0]?.id ?? "";
  const [selectedProductId, setSelectedProductId] = useState(initialProductId);

  const productSprints = sprints.filter(
    (s) => s.productId === selectedProductId,
  );
  const [selectedSprintId, setSelectedSprintId] = useState(
    productSprints[0]?.id ?? "",
  );

  const handleProductChange = (nextProductId: string) => {
    setSelectedProductId(nextProductId);
    const nextSprints = sprints.filter((s) => s.productId === nextProductId);
    setSelectedSprintId(nextSprints[0]?.id ?? "");
  };

  const handleGo = () => {
    if (!selectedProductId || !selectedSprintId) return;
    router.push(`/products/${selectedProductId}/sprints/${selectedSprintId}`);
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#131b2b] sm:flex-row sm:items-end">
      <div className="flex-1">
        <label
          htmlFor="quick-product"
          className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
        >
          Producto
        </label>
        <select
          id="quick-product"
          value={selectedProductId}
          onChange={(e) => handleProductChange(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1">
        <label
          htmlFor="quick-sprint"
          className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
        >
          Sprint
        </label>
        <select
          id="quick-sprint"
          value={selectedSprintId}
          onChange={(e) => setSelectedSprintId(e.target.value)}
          disabled={productSprints.length === 0}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-orange-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          {productSprints.length === 0 ? (
            <option value="">Sin sprints</option>
          ) : (
            productSprints.map((sprint) => (
              <option key={sprint.id} value={sprint.id}>
                {sprint.name}
              </option>
            ))
          )}
        </select>
      </div>

      <button
        type="button"
        onClick={handleGo}
        disabled={!selectedProductId || !selectedSprintId}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-orange-500 dark:hover:bg-orange-400"
      >
        Ir al sprint
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
