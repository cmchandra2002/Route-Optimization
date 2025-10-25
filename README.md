# 🔬 Quantum Route Optimizer

A modern, responsive web application demonstrating quantum-based route optimization using both classical and quantum algorithms to solve the Traveling Salesman Problem (TSP).

![Project Architecture](https://img.shields.io/badge/Architecture-Full--Stack-blue)
![Backend](https://img.shields.io/badge/Backend-Django%20REST-green)
![Frontend](https://img.shields.io/badge/Frontend-React%20TypeScript-blue)
![Quantum](https://img.shields.io/badge/Quantum-Qiskit%20QAOA-purple)
![Classical](https://img.shields.io/badge/Classical-OR--Tools-orange)

## ✨ Features

- **🎯 Dual Algorithm Approach**: Compare classical (OR-Tools) and quantum (QAOA) optimization side-by-side
- **🚀 Modern Web Interface**: Clean, responsive React TypeScript frontend
- **⚛️ Quantum Computing**: Utilizes Qiskit's QAOA for quantum optimization
- **📊 Performance Metrics**: Detailed comparison of solution quality and computation time
- **🗺️ Route Visualization**: Clear display of optimized routes
- **📚 Educational Content**: Interactive modal explaining QAOA algorithm
- **🔧 Production Ready**: Well-documented, typed codebase with proper error handling

## 🏗️ Architecture

```
quantum-route-optimizer/
├── quantum-route-optimizer-backend/    # Django REST API
│   ├── quantum_route_optimizer/        # Django project settings
│   ├── route_optimizer/               # Main app with TSP solvers
│   │   ├── tsp_solvers.py            # Classical & Quantum TSP logic
│   │   ├── views.py                  # REST API endpoints
│   │   └── urls.py                   # URL routing
│   ├── requirements.txt              # Python dependencies
│   └── manage.py                     # Django management
└── quantum-route-optimizer-frontend/   # React TypeScript SPA
    ├── src/
    │   ├── components/
    │   │   ├── RouteOptimizer.tsx    # Main optimization component
    │   │   └── RouteOptimizer.css    # Component styling
    │   ├── App.tsx                   # Main app component
    │   └── index.tsx                 # React entry point
    ├── package.json                  # Node.js dependencies
    └── public/                       # Static assets
```

## 🛠️ Technology Stack

### Backend
- **Framework**: Django 4.2 + Django REST Framework 3.15
- **Quantum Computing**: Qiskit 1.2, Qiskit Optimization 0.6, Qiskit Aer 0.17
- **Classical Optimization**: Google OR-Tools 9.11
- **Scientific Computing**: NumPy, SciPy
- **Database**: SQLite (development)

### Frontend
- **Framework**: React 18 with TypeScript
- **Styling**: Custom CSS with modern gradients and animations
- **API Client**: Fetch API for backend communication
- **Build Tool**: React Scripts (Create React App)

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 18+
- Git

### Backend Setup

1. **Clone and navigate to backend**:
   ```bash
   git clone <repository-url>
   cd quantum-route-optimizer/quantum-route-optimizer-backend
   ```

2. **Create virtual environment**:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install system dependencies** (Ubuntu/Debian):
   ```bash
   sudo apt-get install libblas-dev liblapack-dev cmake build-essential gfortran
   ```

4. **Install Python packages**:
   ```bash
   pip install -r requirements.txt
   ```

5. **Run migrations and start server**:
   ```bash
   python manage.py migrate
   python manage.py runserver 8000
   ```

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd ../quantum-route-optimizer-frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm start
   ```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000

## 🎮 Usage

1. **Enter Locations**: Input comma-separated location names (e.g., "New York, Boston, Philadelphia, Washington DC")

2. **Optimize Route**: Click "🚀 Optimize Route" to solve using both algorithms

3. **View Results**: Compare classical vs quantum optimization results:
   - Route order
   - Total cost/distance
   - Computation time
   - Algorithm comparison

4. **Learn More**: Click "ℹ️ Learn about QAOA" for educational content

## 🔬 Algorithm Details

### Classical Optimization (OR-Tools)
- **Algorithm**: Constraint Programming with heuristics
- **Advantages**: Fast, proven performance, scales well
- **Method**: PATH_CHEAPEST_ARC first solution strategy
- **Scalability**: Handles 10+ locations efficiently

### Quantum Optimization (QAOA)
- **Algorithm**: Quantum Approximate Optimization Algorithm
- **Method**: Variational quantum eigenvalue solver
- **Implementation**: Qiskit with Aer simulator
- **Current Limitations**: 
  - Quantum simulators have computational overhead
  - Optimal for 4-6 locations on current hardware
  - Uses heuristic approximation for larger problems

## 📊 API Endpoints

### Health Check
```http
GET /api/health/
```

### Algorithm Information
```http
GET /api/info/
```

### Route Optimization
```http
POST /api/optimize/
Content-Type: application/json

{
  "locations": ["New York", "Boston", "Philadelphia"]
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "locations": ["New York", "Boston", "Philadelphia"],
    "coordinates": {...},
    "classical_result": {
      "success": true,
      "route": ["New York", "Philadelphia", "Boston", "New York"],
      "cost": 287.45,
      "solve_time": 0.023,
      "algorithm": "OR-Tools (Classical)"
    },
    "quantum_result": {
      "success": true,
      "route": ["New York", "Boston", "Philadelphia", "New York"],
      "cost": 295.12,
      "solve_time": 1.247,
      "algorithm": "QAOA (Quantum)"
    },
    "comparison": {
      "comparison_available": true,
      "better_solution": "classical",
      "cost_difference": 7.67,
      "cost_improvement_percentage": -2.7,
      "time_ratio": 54.2
    }
  }
}
```

## 🧪 Testing

### Backend Testing
```bash
cd quantum-route-optimizer-backend
source venv/bin/activate

# Test TSP solvers directly
python -c "
from route_optimizer.tsp_solvers import RouteOptimizer
optimizer = RouteOptimizer()
result = optimizer.optimize_route(['A', 'B', 'C'])
print(result)
"

# Test API endpoints
curl -X GET "http://127.0.0.1:8000/api/health/"
curl -X POST "http://127.0.0.1:8000/api/optimize/" \
     -H "Content-Type: application/json" \
     -d '{"locations": ["New York", "Boston", "Philadelphia"]}'
```

### Frontend Testing
```bash
cd quantum-route-optimizer-frontend
npm test
```

## 🔧 Configuration

### Django Settings
- **CORS**: Configured for React frontend (localhost:3000)
- **Debug Mode**: Enabled for development
- **Database**: SQLite for simplicity
- **API Permissions**: Open for demonstration

### Environment Variables
Create `.env` files for production:

**Backend (.env)**:
```env
DEBUG=False
SECRET_KEY=your-secret-key
ALLOWED_HOSTS=yourdomain.com
DATABASE_URL=your-database-url
```

**Frontend (.env)**:
```env
REACT_APP_API_BASE_URL=https://your-api-domain.com/api
```

## 📈 Performance & Scalability

### Current Limitations
- **Quantum Simulation**: Resource-intensive for >4 locations
- **Classical Optimization**: Handles up to 10 locations for demo
- **Frontend**: No caching of optimization results

### Optimization Opportunities
- Add Redis caching for repeated route calculations
- Implement result persistence with user sessions
- Add map visualization using Leaflet.js
- Batch processing for multiple route optimizations

## 🤝 Contributing

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open Pull Request**

### Development Guidelines
- Follow PEP 8 for Python code
- Use TypeScript strict mode for frontend
- Add docstrings to all functions
- Include error handling and validation
- Write tests for new features

## 📚 Educational Value

This project demonstrates:
- **Quantum Computing Concepts**: QAOA, quantum superposition, variational algorithms
- **Classical Optimization**: Constraint programming, heuristic methods
- **Full-Stack Development**: REST APIs, React components, state management
- **Algorithm Comparison**: Performance metrics, trade-off analysis
- **Modern Web Technologies**: TypeScript, responsive design, API integration

## 🚧 Future Enhancements

### Quantum Features
- [ ] Real quantum hardware integration (IBM Quantum)
- [ ] Multiple quantum algorithms (VQE, Quantum Annealing)
- [ ] Quantum circuit visualization
- [ ] Error mitigation techniques

### Application Features
- [ ] Interactive map with route visualization
- [ ] User authentication and saved routes
- [ ] Batch processing of multiple TSP instances
- [ ] Performance benchmarking dashboard
- [ ] Export results to PDF/CSV

### Technical Improvements
- [ ] Docker containerization
- [ ] CI/CD pipeline setup
- [ ] Comprehensive test coverage
- [ ] Production deployment configuration
- [ ] API rate limiting and authentication

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **IBM Qiskit Team** for quantum computing framework
- **Google OR-Tools Team** for classical optimization library
- **Django & React Communities** for excellent documentation
- **Quantum Computing Researchers** for QAOA algorithm development

## 📞 Support

For questions, issues, or contributions:
- Open an issue on GitHub
- Check the documentation
- Review the educational modal in the app
- Consult Qiskit and OR-Tools documentation

---

**Built with ❤️ for quantum computing education and route optimization research.**