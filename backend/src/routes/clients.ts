import { Router, Response } from 'express';
import { auth } from '../middleware/auth';
import { clientService } from '../services';
import { AuthRequest } from '../types';

const router = Router();

// Search clients (for quick lookup)
router.get('/search', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { q } = req.query;
    const clients = await clientService.searchClients(q as string);
    return res.json({ clients });
  } catch (error) {
    console.error('Search clients error:', error);
    return res.status(500).json({ error: 'Could not search clients' });
  }
});

// Get clients with dues
router.get('/with-dues', auth, async (_req: AuthRequest, res: Response) => {
  try {
    const clients = await clientService.getClientsWithDues();
    return res.json({ clients });
  } catch (error) {
    console.error('Get clients with dues error:', error);
    return res.status(500).json({ error: 'Could not fetch clients' });
  }
});

// Get top clients
router.get('/top', auth, async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const clients = await clientService.getTopClients(limit);
    return res.json({ clients });
  } catch (error) {
    console.error('Get top clients error:', error);
    return res.status(500).json({ error: 'Could not fetch clients' });
  }
});

// Get client stats
router.get('/stats', auth, async (_req: AuthRequest, res: Response) => {
  try {
    const stats = await clientService.getClientStats();
    return res.json(stats);
  } catch (error) {
    console.error('Get client stats error:', error);
    return res.status(500).json({ error: 'Could not fetch stats' });
  }
});

// Get all clients
router.get('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { search, withDues, limit } = req.query;
    const clients = await clientService.getAllClients({
      search: search as string,
      withDues: withDues === 'true',
      limit: limit ? parseInt(limit as string) : undefined
    });
    return res.json({ clients });
  } catch (error) {
    console.error('Get clients error:', error);
    return res.status(500).json({ error: 'Could not fetch clients' });
  }
});

// Get single client with history
router.get('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    const result = await clientService.getClientById(req.params.id);
    return res.json(result);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Client not found') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Get client error:', error);
    return res.status(500).json({ error: 'Could not fetch client' });
  }
});

// Get client history
router.get('/:id/history', auth, async (req: AuthRequest, res: Response) => {
  try {
    const history = await clientService.getClientHistory(req.params.id);
    return res.json({ history });
  } catch (error) {
    console.error('Get client history error:', error);
    return res.status(500).json({ error: 'Could not fetch history' });
  }
});

// Create client
router.post('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    const client = await clientService.createClient(req.body);
    return res.status(201).json({
      message: 'Client created successfully',
      client
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message.includes('already exists')) {
      return res.status(400).json({ error: error.message });
    }
    console.error('Create client error:', error);
    return res.status(500).json({ error: 'Could not create client' });
  }
});

// Update client
router.patch('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    const client = await clientService.updateClient(req.params.id, req.body);
    return res.json({
      message: 'Client updated successfully',
      client
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Client not found') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Update client error:', error);
    return res.status(500).json({ error: 'Could not update client' });
  }
});

// Add advance payment
router.post('/:id/advance', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { amount } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Valid amount is required' });
    }

    const client = await clientService.addAdvancePayment(req.params.id, amount);
    return res.json({
      message: 'Advance payment added',
      client
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Client not found') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Add advance error:', error);
    return res.status(500).json({ error: 'Could not add advance payment' });
  }
});

export default router;
