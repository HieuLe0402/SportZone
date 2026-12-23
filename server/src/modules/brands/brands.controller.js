import { brandsService } from './brands.service.js';

export const brandsController = {
  async list(req, res) {
    const isAdmin = req.user?.role === 'admin';
    res.json(await brandsService.list(req.validatedQuery, isAdmin));
  },
  async get(req, res) {
    res.json(await brandsService.get(req.params.id));
  },
  async create(req, res) {
    res.status(201).json(await brandsService.create(req.body));
  },
  async update(req, res) {
    res.json(await brandsService.update(req.params.id, req.body));
  },
  async remove(req, res) {
    await brandsService.remove(req.params.id);
    res.status(204).end();
  },
};
