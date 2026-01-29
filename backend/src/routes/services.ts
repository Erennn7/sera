import { Router, Response } from 'express';
import { auth } from '../middleware/auth';
import { serviceService } from '../services';
import { AuthRequest } from '../types';

const router = Router();

// Get all services
router.get('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { category } = req.query;
    const services = await serviceService.getAllServices({
      category: category as string
    });
    return res.json({ services });
  } catch (error) {
    console.error('Get services error:', error);
    return res.status(500).json({ error: 'Could not fetch services' });
  }
});

// Get services by category
router.get('/by-category', auth, async (_req: AuthRequest, res: Response) => {
  try {
    const categories = await serviceService.getServicesByCategory();
    return res.json({ categories });
  } catch (error) {
    console.error('Get by category error:', error);
    return res.status(500).json({ error: 'Could not fetch services' });
  }
});

// Get popular services
router.get('/popular', auth, async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 5;
    const services = await serviceService.getPopularServices(limit);
    return res.json({ services });
  } catch (error) {
    console.error('Get popular error:', error);
    return res.status(500).json({ error: 'Could not fetch services' });
  }
});

// Get all services profitability
router.get('/profitability', auth, async (_req: AuthRequest, res: Response) => {
  try {
    const profitability = await serviceService.getAllServicesProfitability();
    return res.json({ services: profitability });
  } catch (error) {
    console.error('Get profitability error:', error);
    return res.status(500).json({ error: 'Could not fetch profitability data' });
  }
});

// Get single service
router.get('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    const service = await serviceService.getServiceById(req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }
    return res.json({ service });
  } catch (error) {
    console.error('Get service error:', error);
    return res.status(500).json({ error: 'Could not fetch service' });
  }
});

// Get service profitability
router.get('/:id/profitability', auth, async (req: AuthRequest, res: Response) => {
  try {
    const profitability = await serviceService.getServiceProfitability(req.params.id);
    return res.json(profitability);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Service not found') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Get profitability error:', error);
    return res.status(500).json({ error: 'Could not fetch profitability data' });
  }
});

// Create service
router.post('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    const service = await serviceService.createService(req.body);
    return res.status(201).json({
      message: 'Service created successfully',
      service
    });
  } catch (error) {
    console.error('Create service error:', error);
    return res.status(500).json({ error: 'Could not create service' });
  }
});

// Update service
router.patch('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    const service = await serviceService.updateService(req.params.id, req.body);
    return res.json({
      message: 'Service updated successfully',
      service
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Service not found') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Update service error:', error);
    return res.status(500).json({ error: 'Could not update service' });
  }
});

// Delete service (soft delete)
router.delete('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    const service = await serviceService.updateService(req.params.id, { isActive: false });
    return res.json({
      message: 'Service deleted successfully',
      service
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Service not found') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Delete service error:', error);
    return res.status(500).json({ error: 'Could not delete service' });
  }
});

export default router;
