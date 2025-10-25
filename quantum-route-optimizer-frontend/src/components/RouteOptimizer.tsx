import React, { useState } from 'react';
import './RouteOptimizer.css';

interface Location {
  name: string;
  coordinates: [number, number];
}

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
  const [showDetails, setShowDetails] = useState<boolean>(false);

  const API_BASE_URL = 'http://127.0.0.1:8000/api';

  const handleOptimize = async () => {
    if (!locations.trim()) {
      alert('Please enter at least 2 locations');
      return;
    }

    const locationList = locations.split(',').map(loc => loc.trim()).filter(loc => loc);
    if (locationList.length < 2) {
      alert('Please enter at least 2 locations, separated by commas');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      // Add timeout to prevent hanging requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
      
      const response = await fetch(`${API_BASE_URL}/optimize/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ locations: locationList }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const data: ApiResponse = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = error instanceof Error && error.name === 'AbortError' 
        ? 'Request timed out (>30s). Try with fewer locations or check server status.'
        : 'Failed to connect to the backend. Please ensure the Django server is running on port 8000.';
      
      setResult({
        success: false,
        error: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const renderRoute = (route: string[] | undefined) => {
    if (!route) return 'N/A';
    return route.join(' → ');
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

  const renderRouteWithDetails = (route: string[] | undefined, coordinates: { [key: string]: [number, number] }, title: string) => {
    if (!route || !coordinates) return null;
    
    const segments = getRouteSegments(route, coordinates);
    const totalDistance = segments.reduce((sum, seg) => sum + seg.distance, 0);
    
    return (
      <div className="route-details">
        <div className="route-header">
          <h4>🗺️ {title}</h4>
          <div className="route-summary">
            <span className="total-distance">🚗 {totalDistance.toFixed(2)} km</span>
            <span className="segment-count">📍 {segments.length} stops</span>
          </div>
        </div>
        
        <div className="travel-route">
          {route.map((location, index) => {
            const isStart = index === 0;
            const isEnd = index === route.length - 1;
            const isReturn = isEnd && route[0] === route[route.length - 1];
            
            return (
              <React.Fragment key={index}>
                <div className={`travel-stop ${isStart ? 'start' : isReturn ? 'return' : 'waypoint'}`}>
                  <div className="stop-icon">
                    {isStart ? '🏁' : isReturn ? '🏠' : '📍'}
                  </div>
                  <div className="stop-info">
                    <span className="location-name">{location}</span>
                    {coordinates[location] && (
                      <span className="location-coords">
                        {coordinates[location][0].toFixed(2)}, {coordinates[location][1].toFixed(2)}
                      </span>
                    )}
                  </div>
                  {index === 0 && <span className="stop-label">START</span>}
                  {index > 0 && index < route.length - 1 && <span className="stop-label">STOP {index}</span>}
                  {isReturn && <span className="stop-label">FINISH</span>}
                </div>
                
                {index < route.length - 1 && (
                  <div className="travel-segment">
                    <div className="segment-line"></div>
                    <div className="segment-info">
                      <span className="segment-distance">🚗 {segments[index]?.distance.toFixed(1)} km</span>
                      <span className="segment-time">⏱️ ~{Math.ceil(segments[index]?.distance * 2)} min</span>
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
        
        {showDetails && (
          <div className="segments-table">
            <h5>Route Segments</h5>
            <table>
              <thead>
                <tr>
                  <th>From</th>
                  <th>To</th>
                  <th>Distance</th>
                  <th>Coordinates</th>
                </tr>
              </thead>
              <tbody>
                {segments.map((segment, index) => (
                  <tr key={index}>
                    <td>{segment.from}</td>
                    <td>{segment.to}</td>
                    <td>{segment.distance.toFixed(2)}</td>
                    <td>
                      ({coordinates[segment.from][0].toFixed(1)}, {coordinates[segment.from][1].toFixed(1)}) → 
                      ({coordinates[segment.to][0].toFixed(1)}, {coordinates[segment.to][1].toFixed(1)})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
      </div>

      {/* Main Layout Container */}
      <div className="main-layout">

      {/* Input Section */}
      <div className="input-section">
        <div className="input-card">
          <h2>📍 Enter Your Locations</h2>
          <div className="input-group">
            <textarea
              value={locations}
              onChange={(e) => setLocations(e.target.value)}
              placeholder="Enter locations separated by commas&#10;Example: Paris, London, Berlin, Madrid, Rome"
              className="location-input"
              rows={4}
            />
            <div className="button-group">
              <button
                onClick={handleOptimize}
                disabled={loading}
                className="optimize-button primary"
              >
                {loading ? '🔄 Computing Routes...' : '🚀 Optimize Routes'}
              </button>
              <button
                onClick={() => setShowModal(true)}
                className="info-button secondary"
              >
                ℹ️ Learn QAOA
              </button>
              {result && (
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="details-button secondary"
                >
                  {showDetails ? '📊 Hide Details' : '📋 Show Details'}
                </button>
              )}
            </div>
          </div>
          
          {loading && (
            <div className="loading-section">
              <div className="loading-animation">
                <div className="spinner"></div>
                <div className="loading-text">
                  <h3>🔬 Processing Optimization Algorithms</h3>
                  <div className="progress-items">
                    <div className="progress-item">
                      <span className="icon">🔧</span>
                      <span>Classical OR-Tools: ~0.001-0.1s</span>
                    </div>
                    <div className="progress-item">
                      <span className="icon">⚛️</span>
                      <span>Quantum QAOA: ~2-15s (or heuristic fallback)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="results-section">
          {result.success && result.data ? (
            <>
              {/* Route Results */}
              <div className="algorithms-grid">
                {/* Classical Results */}
                <div className="algorithm-card classical">
                  <div className="algorithm-header">
                    <h3>� Classical Route Planning</h3>
                    <div className="algorithm-badge">OR-Tools</div>
                  </div>
                  
                  {result.data.classical_result.success ? (
                    <div className="algorithm-content">
                      <div className="metrics-row">
                        <div className="metric">
                          <span className="metric-label">Total Distance</span>
                          <span className="metric-value">{formatCost(result.data.classical_result.cost)} km</span>
                        </div>
                        <div className="metric">
                          <span className="metric-label">Planning Time</span>
                          <span className="metric-value">{formatTime(result.data.classical_result.solve_time)}</span>
                        </div>
                      </div>
                      
                      {renderRouteWithDetails(
                        result.data.classical_result.route, 
                        result.data.coordinates, 
                        "Optimal Travel Route"
                      )}
                    </div>
                  ) : (
                    <div className="error-content">
                      <p className="error">❌ {result.data.classical_result.error}</p>
                    </div>
                  )}
                </div>

                {/* Quantum Results */}
                <div className="algorithm-card quantum">
                  <div className="algorithm-header">
                    <h3>⚛️ Quantum Route Exploration</h3>
                    <div className="algorithm-badge">Authentic QAOA</div>
                  </div>
                  
                  {result.data.quantum_result.success ? (
                    <div className="algorithm-content">
                      <div className="metrics-row">
                        <div className="metric">
                          <span className="metric-label">Total Distance</span>
                          <span className="metric-value">{formatCost(result.data.quantum_result.cost)} km</span>
                        </div>
                        <div className="metric">
                          <span className="metric-label">Planning Time</span>
                          <span className="metric-value">{formatTime(result.data.quantum_result.solve_time)}</span>
                        </div>
                      </div>
                      
                      {renderRouteWithDetails(
                        result.data.quantum_result.route, 
                        result.data.coordinates, 
                        "Authentic Quantum Route"
                      )}
                      
                      <div className="algorithm-note">
                        <p>🌊 <strong>Quantum Behavior:</strong> This shows the authentic quantum solution found through probabilistic exploration. Quantum algorithms may find different routes than classical methods due to their inherent randomness and exploration nature.</p>
                      </div>
                      
                      {result.data.quantum_result.note && (
                        <div className="algorithm-note">
                          <p>📝 {result.data.quantum_result.note}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="error-content">
                      <p className="error">❌ {result.data.quantum_result.error}</p>
                      {result.data.quantum_result.note && (
                        <p className="note">📝 {result.data.quantum_result.note}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="error-section">
              <div className="error-card">
                <h3>❌ Optimization Failed</h3>
                <p>{result.error}</p>
                <div className="error-suggestions">
                  <h4>💡 Suggestions:</h4>
                  <ul>
                    <li>Ensure Django server is running on port 8000</li>
                    <li>Check that locations are properly formatted</li>
                    <li>Try with fewer locations (2-10 recommended)</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Educational Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🔬 Quantum Approximate Optimization Algorithm (QAOA)</h2>
              <button onClick={() => setShowModal(false)} className="close-button">×</button>
            </div>
            <div className="modal-body">
              <div className="modal-section">
                <h3>🎯 What is QAOA?</h3>
                <p>
                  QAOA is a hybrid quantum-classical algorithm specifically designed to solve combinatorial optimization 
                  problems like the Traveling Salesman Problem (TSP). Unlike classical algorithms that find deterministic 
                  optimal solutions, quantum algorithms explore the solution space probabilistically and may find different 
                  routes each time - this is the authentic nature of quantum computing.
                </p>
              </div>
              
              <div className="modal-section">
                <h3>⚡ How Does It Work?</h3>
                <div className="feature-grid">
                  <div className="feature-item">
                    <div className="feature-icon">🌊</div>
                    <h4>Quantum Superposition</h4>
                    <p>Explores multiple route combinations simultaneously in quantum parallel processing</p>
                  </div>
                  <div className="feature-item">
                    <div className="feature-icon">🔄</div>
                    <h4>Variational Approach</h4>
                    <p>Uses classical optimization to tune quantum circuit parameters iteratively</p>
                  </div>
                  <div className="feature-item">
                    <div className="feature-icon">🎯</div>
                    <h4>Approximate Solutions</h4>
                    <p>Finds near-optimal solutions efficiently for NP-hard problems</p>
                  </div>
                  <div className="feature-item">
                    <div className="feature-icon">🔬</div>
                    <h4>Quantum Interference</h4>
                    <p>Amplifies good solutions and suppresses poor ones through quantum interference</p>
                  </div>
                </div>
              </div>
              
              <div className="modal-section">
                <h3>🚀 Algorithm Steps</h3>
                <ol className="algorithm-steps">
                  <li><strong>Problem Encoding:</strong> Convert TSP to quantum Hamiltonian</li>
                  <li><strong>Initial State:</strong> Prepare uniform superposition of all possible routes</li>
                  <li><strong>Quantum Evolution:</strong> Apply alternating problem and mixer Hamiltonians</li>
                  <li><strong>Measurement:</strong> Sample quantum state to get candidate solution</li>
                  <li><strong>Classical Optimization:</strong> Update parameters and repeat</li>
                </ol>
              </div>

              <div className="modal-section">
                <h3>⚠️ Current Limitations</h3>
                <div className="limitations-grid">
                  <div className="limitation-item">
                    <span className="limitation-icon">🖥️</span>
                    <div>
                      <h4>Simulation Overhead</h4>
                      <p>Classical simulators have exponential overhead for large problems</p>
                    </div>
                  </div>
                  <div className="limitation-item">
                    <span className="limitation-icon">🔧</span>
                    <div>
                      <h4>Hardware Constraints</h4>
                      <p>Current quantum hardware has limited qubits and high error rates</p>
                    </div>
                  </div>
                  <div className="limitation-item">
                    <span className="limitation-icon">📏</span>
                    <div>
                      <h4>Problem Size</h4>
                      <p>Optimal for 2-10 locations with current technology</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="modal-section">
                <h3>🔮 Future Potential</h3>
                <p>
                  As quantum hardware improves with better error correction and more qubits, QAOA could 
                  provide exponential speedups for large-scale optimization problems, revolutionizing 
                  logistics, supply chain, and route planning industries.
                </p>
              </div>

              <div className="modal-section">
                <h3>🛠️ Implementation Details</h3>
                <div className="tech-details">
                  <div className="tech-item">
                    <strong>Framework:</strong> Qiskit 1.2 with QAOA implementation
                  </div>
                  <div className="tech-item">
                    <strong>Simulator:</strong> Aer quantum simulator backend
                  </div>
                  <div className="tech-item">
                    <strong>Optimizer:</strong> SPSA (Simultaneous Perturbation Stochastic Approximation)
                  </div>
                  <div className="tech-item">
                    <strong>Repetitions:</strong> Single layer QAOA for faster execution
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowModal(false)} className="close-modal-btn">
                Got it! Let's optimize some routes 🚀
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RouteOptimizer;