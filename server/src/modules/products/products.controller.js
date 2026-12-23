import { productsService } from './products.service.js';

export const productsController = {
  async list(req, res) {
    const isAdmin = req.user?.role === 'admin';
    res.json(await productsService.list(req.validatedQuery, isAdmin));
  },
  async get(req, res) {
    const isAdmin = req.user?.role === 'admin';
    res.json(await productsService.get(req.params.id, isAdmin));
  },
  async create(req, res) {
    res.status(201).json(await productsService.create(req.body));
  },
  async update(req, res) {
    res.json(await productsService.update(req.params.id, req.body));
  },
  async remove(req, res) {
    await productsService.remove(req.params.id);
    res.status(204).end();
  },
  async createVariant(req, res) {
    res.status(201).json(await productsService.createVariant(req.params.id, req.body));
  },
  async updateVariant(req, res) {
    res.json(await productsService.updateVariant(req.params.id, req.params.variantId, req.body));
  },
  async removeVariant(req, res) {
    await productsService.removeVariant(req.params.id, req.params.variantId);
    res.status(204).end();
  },
};
