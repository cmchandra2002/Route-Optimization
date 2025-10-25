import React, { useState } from 'react';
import RouteOptimizer from './components/RouteOptimizer';
import './App.css';

const App: React.FC = () => {
  return (
    <div className="App">
      <main className="App-main">
        <RouteOptimizer />
      </main>
    </div>
  );
};

export default App;