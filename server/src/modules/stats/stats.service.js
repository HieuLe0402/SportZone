import { statsRepository } from './stats.repository.js';

export const statsService = {
  async getDashboardStats() {
    return statsRepository.getDashboardStats();
  },
};
