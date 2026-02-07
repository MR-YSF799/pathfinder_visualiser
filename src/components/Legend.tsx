/**
 * Composant Legend - Légende des couleurs de la grille
 */

import React from 'react';

/**
 * Élément de la légende
 */
interface LegendItem {
  color: string;
  label: string;
  symbol: string;
}

/**
 * Items de la légende
 */
const legendItems: LegendItem[] = [
  { color: '#4caf50', label: 'Start', symbol: '🟢' },
  { color: '#f44336', label: 'End', symbol: '🔴' },
  { color: '#212121', label: 'Wall', symbol: '⬛' },
  { color: '#2196f3', label: 'Visited', symbol: '🔵' },
  { color: '#ffeb3b', label: 'Path', symbol: '🟡' }
];

/**
 * Composant Legend
 * Affiche la légende des couleurs de la grille
 */
export const Legend: React.FC = () => {
  return (
    <div className="legend">
      <h3 className="legend-title">Legend</h3>
      <div className="legend-items">
        {legendItems.map((item) => (
          <div key={item.label} className="legend-item">
            <span className="legend-symbol">{item.symbol}</span>
            <div
              className="legend-color"
              style={{ backgroundColor: item.color }}
            />
            <span className="legend-label">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};