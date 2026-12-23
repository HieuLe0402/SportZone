import { ordersService } from './orders.service.js';

export const ordersController = {
  async create(req, res) {
    const result = await ordersService.create(req.user.id, req.body);
    res.status(result.duplicate ? 200 : 201).json(result);
  },
  async listMine(req, res) {
    res.json(await ordersService.listMine(req.user.id, req.validatedQuery));
  },
  async listAll(req, res) {
    res.json(await ordersService.listAll(req.validatedQuery));
  },
  async get(req, res) {
    res.json({ order: await ordersService.getById(req.user, req.params.id) });
  },
  async cancel(req, res) {
    res.json({ order: await ordersService.cancel(req.user, req.params.id, req.body?.note) });
  },
  async adminUpdateStatus(req, res) {
    res.json({ order: await ordersService.adminUpdateStatus(req.user.id, req.params.id, req.body) });
  },
};
