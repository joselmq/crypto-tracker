"use client";

import React from "react";
import { MarketChartData } from "@/lib/types/coin.types";
import { formatCurrency } from "@/lib/utils/formatters";

interface PriceChartProps {
  data: MarketChartData;
  coinName: string;
}

export function PriceChart({ data, coinName }: PriceChartProps) {
  if (!data || !data.prices || data.prices.length === 0) {
    return (
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <p className="text-gray-500">No chart data available</p>
      </div>
    );
  }

  // Calcular dimensiones del gráfico
  const width = 800;
  const height = 300;
  const padding = 40;

  // Extraer precios y timestamps
  const prices = data.prices.map(([_, price]) => price);
  const timestamps = data.prices.map(([timestamp, _]) => timestamp);

  // Calcular min y max para escala
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice;

  // Crear puntos para el path del SVG
  const points = prices.map((price, index) => {
    const x = padding + ((width - 2 * padding) / (prices.length - 1)) * index;
    const y =
      height -
      padding -
      ((price - minPrice) / priceRange) * (height - 2 * padding);
    return { x, y, price, timestamp: timestamps[index] };
  });

  // Crear el path string
  const pathData = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x},${point.y}`)
    .join(" ");

  // Crear área bajo la curva
  const areaData = `${pathData} L ${points[points.length - 1].x},${
    height - padding
  } L ${padding},${height - padding} Z`;

  // Determinar color basado en tendencia
  const isPositive = prices[prices.length - 1] > prices[0];
  const lineColor = isPositive ? "#10b981" : "#ef4444";
  const areaColor = isPositive
    ? "rgba(16, 185, 129, 0.1)"
    : "rgba(239, 68, 68, 0.1)";

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          {coinName} Price Chart (7 days)
        </h3>
      </div>

      <div className="relative">
        <svg
          width="100%"
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="overflow-visible"
        >
          {/* Grid lines horizontales */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = height - padding - ratio * (height - 2 * padding);
            const price = minPrice + ratio * priceRange;
            return (
              <g key={ratio}>
                <line
                  x1={padding}
                  y1={y}
                  x2={width - padding}
                  y2={y}
                  stroke="#e5e7eb"
                  strokeWidth="1"
                />
                <text
                  x={padding - 10}
                  y={y}
                  textAnchor="end"
                  alignmentBaseline="middle"
                  className="text-xs fill-gray-500"
                >
                  {formatCurrency(price, 0)}
                </text>
              </g>
            );
          })}

          {/* Área bajo la curva */}
          <path d={areaData} fill={areaColor} />

          {/* Línea del precio */}
          <path
            d={pathData}
            fill="none"
            stroke={lineColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Puntos en la línea */}
          {points.map((point, index) => (
            <circle
              key={index}
              cx={point.x}
              cy={point.y}
              r="3"
              fill={lineColor}
              className="opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
            >
              <title>
                {formatCurrency(point.price)} -{" "}
                {new Date(point.timestamp).toLocaleDateString()}
              </title>
            </circle>
          ))}
        </svg>
      </div>

      <div className="mt-4 flex justify-between items-center text-sm text-gray-500">
        <span>{new Date(timestamps[0]).toLocaleDateString()}</span>
        <span>
          {new Date(timestamps[timestamps.length - 1]).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}
