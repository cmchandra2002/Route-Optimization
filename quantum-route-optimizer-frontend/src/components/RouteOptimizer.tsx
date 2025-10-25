import React, { useState } from 'react';
import './RouteOptimizer.css';

interface OptimizationResult {
  success: boolean;
  route?: string[];
  cost?: number;
  solve_time?: number;
  algorithm?: string;
  error?: string;
  note?: string;
  quantum_result?: {
    eigenvalue?: number;
    optimal_parameters?: number[];
  };
}

interface RouteSegment {
  from: string;
  to: string;
  distance: number;
}

interface ApiResponse {
  success: boolean;
  data?: {
    locations: string[];
    coordinates: { [key: string]: [number, number] };
    classical_result: OptimizationResult;
    quantum_result: OptimizationResult;
    comparison?: {
      comparison_available: boolean;
      cost_difference?: number;
      cost_improvement_percentage?: number;
      time_ratio?: number;
      better_solution?: string;
    };
  };
  error?: string;
}

const RouteOptimizer: React.FC = () => {
  const [locations, setLocations] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);

  const handleOptimize = async () => {
    if (!locations.trim()) return;
    
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/optimize/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          locations: locations.split(',').map(loc => loc.trim()).filter(loc => loc) 
        }),
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({
        success: false,
        error: 'Failed to connect to the optimization server. Please ensure the backend is running on port 8000.'
      });
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (time: number | undefined) => {
    if (time === undefined) return 'N/A';
    return `${time.toFixed(3)}s`;
  };

  const formatCost = (cost: number | undefined) => {
    if (cost === undefined) return 'N/A';
    return cost.toFixed(2);
  };

  const calculateDistance = (coord1: [number, number], coord2: [number, number]): number => {
    const [x1, y1] = coord1;
    const [x2, y2] = coord2;
    return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
  };

  const getRouteSegments = (route: string[], coordinates: { [key: string]: [number, number] }): RouteSegment[] => {
    const segments: RouteSegment[] = [];
    for (let i = 0; i < route.length - 1; i++) {
      const from = route[i];
      const to = route[i + 1];
      if (coordinates[from] && coordinates[to]) {
        const distance = calculateDistance(coordinates[from], coordinates[to]);
        segments.push({ from, to, distance });
      }
    }
    return segments;
  };

  const renderTravelRoute = (route: string[] | undefined, coordinates: { [key: string]: [number, number] }, type: 'classical' | 'quantum') => {
    if (!route || !coordinates) return null;
    
    const segments = getRouteSegments(route, coordinates);
    const totalDistance = segments.reduce((sum, seg) => sum + seg.distance, 0);
    
    return (
      <div className="travel-journey">
        <div className="journey-summary">
          <div className="journey-info">
            <span className="total-distance">🎯 {totalDistance.toFixed(1)} km total</span>
            <span className="total-stops">📍 {segments.length} stops</span>
          </div>
        </div>
        
        <div className="travel-timeline">
          {route.map((location, index) => {
            const isStart = index === 0;
            const isEnd = index === route.length - 1;
            const nextSegment = segments[index];
            
            return (
              <div key={index} className="timeline-stop">
                <div className="stop-container">
                  <div className={`stop-marker ${isStart ? 'start' : isEnd ? 'end' : 'waypoint'}`}>
                    <div className="marker-icon">
                      {isStart ? '🏁' : isEnd ? '🏠' : '🚩'}
                    </div>
                    <div className="marker-label">
                      {isStart ? 'START' : isEnd ? 'FINISH' : `STOP ${index}`}
                    </div>
                  </div>
                  
                  <div className="stop-details">
                    <div className="location-info">
                      <h4 className="location-name">{location}</h4>
                      {coordinates[location] && (
                        <span className="location-coords">
                          📍 {coordinates[location][0].toFixed(2)}, {coordinates[location][1].toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                {!isEnd && nextSegment && (
                  <div className="travel-leg">
                    <div className="leg-line"></div>
                    <div className="leg-info">
                      <span className="leg-distance">🚗 {nextSegment.distance.toFixed(1)} km</span>
                      <span className="leg-time">⏱️ ~{Math.ceil(nextSegment.distance * 2)} min</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {type === 'quantum' && (
          <div className="quantum-insight">
            <div className="insight-icon">🌊</div>
            <div className="insight-text">
              <strong>AI Discovery:</strong> This route was found through quantum exploration - 
              the AI may discover different paths each time due to its probabilistic nature.
            </div>
          </div>
        )}
        
        {type === 'classical' && (
          <div className="classical-insight">
            <div className="insight-icon">🎯</div>
            <div className="insight-text">
              <strong>Optimal Route:</strong> This is the mathematically shortest route 
              connecting all your destinations.
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="route-optimizer compact-layout">
      {/* Compact Header */}
      <div className="compact-header">
        <h1>🗺️ Smart Route Planner</h1>
        <p>AI-Powered Classical vs Quantum Route Optimization</p>
      </div>

      {/* Main Layout Container */}
      <div className="main-layout">
        {/* Left Panel - Input */}
        <div className="input-panel">
          <div className="compact-input-card">
            <h3>📍 Enter Locations</h3>
            <textarea
              value={locations}
              onChange={(e) => setLocations(e.target.value)}
              placeholder="Mumbai, Delhi, Kolkata"
              className="compact-input"
              rows={2}
            />
            <div className="compact-buttons">
              <button
                onClick={handleOptimize}
                disabled={loading}
                className="optimize-btn"
              >
                {loading ? '🔄 Computing...' : '🚀 Optimize'}
              </button>
              <button
                onClick={() => setShowModal(true)}
                className="info-btn"
              >
                ℹ️ QAOA Info
              </button>
            </div>
            
            {loading && (
              <div className="compact-loading">
                <div className="mini-spinner"></div>
                <div className="loading-status">
                  <div>🔧 Classical: ~0.1s</div>
                  <div>⚛️ Quantum: ~5s</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Results */}
        <div className="results-panel">
          {result && result.success && result.data ? (
            <div className="compact-results">
              {/* Side-by-Side Algorithm Results */}
              <div className="side-by-side-results">
                {/* Classical Results */}
                <div className="travel-card classical">
                  {result.data.classical_result.success ? (
                    <>
                      <div className="travel-header">
                        <div className="travel-title">
                          <h3>🚗 Best Route Finder</h3>
                          <span className="travel-badge">Optimal Path</span>
                        </div>
                        <div className="travel-stats">
                          <div className="stat-item">
                            <span className="stat-value">{formatCost(result.data.classical_result.cost)} km</span>
                            <span className="stat-label">Total Distance</span>
                          </div>
                          <div className="stat-item">
                            <span className="stat-value">{formatTime(result.data.classical_result.solve_time)}</span>
                            <span className="stat-label">Planning Time</span>
                          </div>
                        </div>
                      </div>
                      {renderTravelRoute(result.data.classical_result.route, result.data.coordinates, "classical")}
                    </>
                  ) : (
                    <div className="travel-error">
                      <h3>❌ Route Planning Failed</h3>
                      <p>{result.data.classical_result.error}</p>
                    </div>
                  )}
                </div>

                {/* Quantum Results */}
                <div className="travel-card quantum">
                  {result.data.quantum_result.success ? (
                    <>
                      <div className="travel-header">
                        <div className="travel-title">
                          <h3>⚛️ Smart Route Explorer</h3>
                          <span className="travel-badge">AI Discovery</span>
                        </div>
                        <div className="travel-stats">
                          <div className="stat-item">
                            <span className="stat-value">{formatCost(result.data.quantum_result.cost)} km</span>
                            <span className="stat-label">Total Distance</span>
                          </div>
                          <div className="stat-item">
                            <span className="stat-value">{formatTime(result.data.quantum_result.solve_time)}</span>
                            <span className="stat-label">Planning Time</span>
                          </div>
                        </div>
                      </div>
                      {renderTravelRoute(result.data.quantum_result.route, result.data.coordinates, "quantum")}
                    </>
                  ) : (
                    <div className="travel-error">
                      <h3>❌ AI Route Planning Failed</h3>
                      <p>{result.data.quantum_result.error}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Comparison Summary */}
              {result.data.comparison?.comparison_available && (
                <div className="comparison-summary">
                  <h3>📊 Comparison</h3>
                  <div className="comparison-stats">
                    <div className="stat">
                      <span>Winner:</span>
                      <span className={`winner ${result.data.comparison.better_solution}`}>
                        {result.data.comparison.better_solution?.toUpperCase() || 'TIE'}
                      </span>
                    </div>
                    <div className="stat">
                      <span>Distance Diff:</span>
                      <span>{result.data.comparison.cost_difference?.toFixed(2)} km</span>
                    </div>
                    <div className="stat">
                      <span>Time Ratio:</span>
                      <span>{result.data.comparison.time_ratio?.toFixed(1)}x</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : result && !result.success ? (
            <div className="error-panel">
              <h3>❌ Optimization Failed</h3>
              <p>{result.error}</p>
              <div className="suggestions">
                <h4>💡 Try:</h4>
                <ul>
                  <li>Check backend is running (port 8000)</li>
                  <li>Enter 2-10 locations</li>
                  <li>Use simple location names</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="placeholder-panel">
              <h3>🚀 Ready to Optimize</h3>
              <p>Enter your locations and click optimize to see classical vs quantum route planning in action!</p>
            </div>
          )}
        </div>
      </div>

      {/* Simplified Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="compact-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>⚛️ Quantum Route Planning (QAOA)</h2>
              <button onClick={() => setShowModal(false)} className="close-button">×</button>
            </div>
            <div className="modal-body">
              <p>
                QAOA (Quantum Approximate Optimization Algorithm) explores routes probabilistically using quantum superposition. 
                Unlike classical algorithms that find deterministic solutions, quantum algorithms may discover different routes 
                each time due to their inherent randomness - this is authentic quantum behavior.
              </p>
              <div className="modal-features">
                <div>🌊 <strong>Quantum Superposition:</strong> Explores multiple routes simultaneously</div>
                <div>🔄 <strong>Probabilistic:</strong> May find different solutions each run</div>
                <div>⚡ <strong>Hybrid:</strong> Combines quantum circuits with classical optimization</div>
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowModal(false)} className="close-modal-btn">
                Got it! 🚀
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RouteOptimizer;