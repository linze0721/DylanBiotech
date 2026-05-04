
import { OrderRepository } from '../orders/order.repository';
import { ProductRepository } from '../../modules/products/product.repository';
import { UserRepository } from '../users/user.repository';

export class AnalyticsService {
    private orderRepository: OrderRepository;
    private productRepository: ProductRepository;
    private userRepository: UserRepository;

    constructor() {
        this.orderRepository = new OrderRepository();
        this.productRepository = new ProductRepository();
        this.userRepository = new UserRepository();
    }

    async getFinancialStats(period: 'daily' | 'weekly' | 'monthly' = 'monthly') {
        const now = new Date();
        let startDate = new Date();

        switch (period) {
            case 'daily':
                startDate.setDate(now.getDate() - 30); // Last 30 days
                break;
            case 'weekly':
                startDate.setDate(now.getDate() - 90); // Last 12 weeks roughly
                break;
            case 'monthly':
                startDate.setFullYear(now.getFullYear() - 1); // Last 12 months
                break;
        }

        return await this.orderRepository.getFinancialStats(startDate, period);
    }

    async getInventoryAnalytics() {
        // 1. Category Distribution
        const categoryDistribution = await this.productRepository.getCategoryDistribution();

        // 2. Stock Status (Active vs Low Stock vs Out of Stock)
        const stockStats = await this.productRepository.getStockStatusStats();

        return {
            categoryDistribution,
            stockStatus: [
                { name: 'In Stock', value: stockStats.inStock, fill: '#10B981' }, // green
                { name: 'Low Stock', value: stockStats.lowStock, fill: '#F59E0B' }, // amber
                { name: 'Out of Stock', value: stockStats.outOfStock, fill: '#EF4444' } // red
            ]
        };
    }

    async getUserAnalytics() {
        return await this.userRepository.getUserAnalytics();
    }

    async getOrderOverview() {
        return await this.orderRepository.getOrderOverviewStats();
    }
}
