"""
Django REST API views for Quantum Route Optimizer.
"""

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .tsp_solvers import RouteOptimizer
import json
import logging

logger = logging.getLogger(__name__)


@api_view(['POST'])
def optimize_route(request):
    """
    API endpoint to optimize routes using classical and quantum algorithms.
    
    Expected input:
    {
        "locations": ["Location A", "Location B", "Location C", "Location D"]
    }
    
    Returns:
    {
        "success": true,
        "data": {
            "locations": [...],
            "coordinates": {...},
            "classical_result": {...},
            "quantum_result": {...},
            "comparison": {...}
        }
    }
    """
    try:
        # Parse request data
        locations = request.data.get('locations', [])
        
        # Validate input
        if not locations:
            return Response({
                'success': False,
                'error': 'No locations provided. Please provide a list of locations.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        if not isinstance(locations, list):
            return Response({
                'success': False,
                'error': 'Locations must be provided as a list.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Clean and validate locations
        locations = [str(loc).strip() for loc in locations if str(loc).strip()]
        
        if len(locations) < 2:
            return Response({
                'success': False,
                'error': 'At least 2 locations are required for route optimization.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        if len(locations) > 10:
            return Response({
                'success': False,
                'error': 'Maximum 10 locations supported for demonstration purposes.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Initialize optimizer and solve
        optimizer = RouteOptimizer()
        result = optimizer.optimize_route(locations)
        
        # Check if there was an error in optimization
        if 'error' in result:
            return Response({
                'success': False,
                'error': result['error']
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        # Return successful result
        return Response({
            'success': True,
            'data': result
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"Error in optimize_route: {str(e)}")
        return Response({
            'success': False,
            'error': f'Internal server error: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def health_check(request):
    """Health check endpoint to verify API is running."""
    return Response({
        'status': 'healthy',
        'message': 'Quantum Route Optimizer API is running',
        'supported_algorithms': ['Classical (OR-Tools)', 'Quantum (QAOA)']
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
def algorithm_info(request):
    """Provide information about the optimization algorithms."""
    return Response({
        'algorithms': {
            'classical': {
                'name': 'OR-Tools',
                'description': 'Google\'s optimization tools using classical algorithms',
                'advantages': ['Fast execution', 'Proven performance', 'Scales well'],
                'method': 'Constraint programming with heuristics'
            },
            'quantum': {
                'name': 'QAOA (Quantum Approximate Optimization Algorithm)',
                'description': 'Quantum algorithm for combinatorial optimization problems',
                'advantages': ['Potential quantum speedup', 'Explores solution space differently', 'Future-proof technology'],
                'method': 'Variational quantum eigenvalue solver',
                'limitations': ['Current quantum simulators have overhead', 'Limited to small problems on real quantum hardware']
            }
        },
        'comparison_metrics': {
            'solution_quality': 'Cost of the optimal route found',
            'computation_time': 'Time taken to solve the problem',
            'scalability': 'Performance with increasing problem size'
        }
    }, status=status.HTTP_200_OK)
