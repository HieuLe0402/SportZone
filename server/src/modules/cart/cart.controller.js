import { cartService } from './cart.service.js';

export const cartController = {
  async get(req, res) {
    res.json(await cartService.getCart(req.user.id));
  },
  async addItem(req, res) {
    res.status(201).json(await cartService.addItem(req.user.id, req.body));
  },
  async updateItem(req, res) {
    res.json(await cartService.updateItem(req.user.id, req.params.variantId, req.body));
  },
  async removeItem(req, res) {
    res.json(await cartService.removeItem(req.user.id, req.params.variantId));
  },
  async clear(req, res) {
    res.json(await cartService.clearCart(req.user.id));
  },
};
