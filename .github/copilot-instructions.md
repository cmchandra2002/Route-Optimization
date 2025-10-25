# Quantum Route Optimizer Project

## Project Overview
This project demonstrates quantum-based route optimization using both classical (OR-Tools) and quantum (QAOA) algorithms. It consists of a Django REST API backend and a React TypeScript frontend.

## Architecture
- **Backend**: Django + Django REST Framework with Qiskit quantum computing libraries and Google OR-Tools for classical optimization
- **Frontend**: React TypeScript SPA with modern responsive design
- **Quantum Computing**: Qiskit QAOA implementation for TSP solving
- **Classical Optimization**: OR-Tools constraint programming for TSP solving

## Key Features
- Dual algorithm comparison (Classical vs Quantum)
- REST API with comprehensive error handling
- Modern responsive web interface
- Educational QAOA information modal
- Performance metrics and comparison
- Route visualization and optimization results

## Development Status
✅ Backend Django API with TSP solvers implemented
✅ React frontend with complete UI components
✅ Classical TSP solver working (OR-Tools)
✅ Quantum TSP solver framework (QAOA via Qiskit)
✅ API endpoints for optimization and health checks
✅ CORS configuration for frontend-backend communication
✅ Comprehensive documentation and README

## API Endpoints
- `GET /api/health/` - Health check
- `GET /api/info/` - Algorithm information
- `POST /api/optimize/` - Route optimization

## Running the Project
1. **Backend**: `cd quantum-route-optimizer-backend && source venv/bin/activate && python manage.py runserver 8000`
2. **Frontend**: `cd quantum-route-optimizer-frontend && npm start`
3. **Access**: Frontend at http://localhost:3000, Backend at http://localhost:8002

## Educational Value
This project demonstrates quantum computing concepts, classical optimization, full-stack development, and algorithm comparison for educational purposes.

## Future Enhancements
- Real quantum hardware integration
- Interactive map visualization
- User authentication and saved routes
- Performance benchmarking dashboard
- Docker containerization