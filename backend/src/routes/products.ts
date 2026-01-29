import { Router, Response } from 'express';
import { Types } from 'mongoose';
import { auth } from '../middleware/auth';
import { inventoryService } from '../services';
import { AuthRequest } from '../types';

const router = Router();

// Get all products
router.get('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { category, lowStock } = req.query;
    const products = await inventoryService.getAllProducts({
      category: category as string,
      lowStock: lowStock === 'true'
    });
    return res.json({ products });
  } catch (error) {
    console.error('Get products error:', error);
    return res.status(500).json({ error: 'Could not fetch products' });
  }
});

// Get low stock products
router.get('/low-stock', auth, async (_req: AuthRequest, res: Response) => {
  try {
    const products = await inventoryService.getLowStockProducts();
    return res.json({ products });
  } catch (error) {
    console.error('Get low stock error:', error);
    return res.status(500).json({ error: 'Could not fetch low stock products' });
  }
});

// Get inventory stats
router.get('/stats', auth, async (_req: AuthRequest, res: Response) => {
  try {
    const stats = await inventoryService.getInventoryStats();
    return res.json(stats);
  } catch (error) {
    console.error('Get stats error:', error);
    return res.status(500).json({ error: 'Could not fetch inventory stats' });
  }
});

// Get single product
router.get('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    const product = await inventoryService.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    return res.json({ product });
  } catch (error) {
    console.error('Get product error:', error);
    return res.status(500).json({ error: 'Could not fetch product' });
  }
});

// Create product
router.post('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    const product = await inventoryService.createProduct(req.body);
    return res.status(201).json({
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    console.error('Create product error:', error);
    return res.status(500).json({ error: 'Could not create product' });
  }
});

// Update product
router.patch('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    const product = await inventoryService.updateProduct(req.params.id, req.body);
    return res.json({
      message: 'Product updated successfully',
      product
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Product not found') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Update product error:', error);
    return res.status(500).json({ error: 'Could not update product' });
  }
});

// Restock product
router.post('/:id/restock', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { quantity, price, notes } = req.body;
    
    if (!quantity || !price) {
      return res.status(400).json({ error: 'Quantity and price are required' });
    }

    const product = await inventoryService.restockProduct(
      req.params.id,
      quantity,
      price,
      notes,
      req.user?._id as Types.ObjectId
    );
    
    return res.json({
      message: 'Product restocked successfully',
      product
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Product not found') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Restock error:', error);
    return res.status(500).json({ error: 'Could not restock product' });
  }
});

// Adjust stock (wastage, correction, etc.)
router.post('/:id/adjust', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { type, quantity, reason } = req.body;
    
    if (!type || quantity === undefined) {
      return res.status(400).json({ error: 'Type and quantity are required' });
    }

    const product = await inventoryService.adjustStock(
      req.params.id,
      type,
      quantity,
      reason,
      req.user?._id as Types.ObjectId
    );
    
    return res.json({
      message: 'Stock adjusted successfully',
      product
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Product not found') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Adjust stock error:', error);
    return res.status(500).json({ error: 'Could not adjust stock' });
  }
});

// Get adjustment history
router.get('/:id/adjustments', auth, async (req: AuthRequest, res: Response) => {
  try {
    const adjustments = await inventoryService.getAdjustmentHistory(req.params.id);
    return res.json({ adjustments });
  } catch (error) {
    console.error('Get adjustments error:', error);
    return res.status(500).json({ error: 'Could not fetch adjustments' });
  }
});

export default router;
