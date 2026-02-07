/**
 * Composant App principal
 */

import React from 'react';
import { Visualizer } from './pages/Visualizer';
import './styles/main.css';

/**
 * Composant App
 * Point d'entrée de l'application
 */
const App: React.FC = () => {
  return (
    <div className="app">
      <Visualizer />
    </div>
  );
};

export default App;