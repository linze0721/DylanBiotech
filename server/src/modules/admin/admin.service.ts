
import { UserRepository } from '../../modules/users/user.repository';
import { ProductRepository } from '../../modules/products/product.repository';
import { CategoryRepository } from '../categories/category.repository';

export interface AdminStats {
  users: {
    total: number;
    totalAdmins: number;
    totalRegularUsers: number;
    deletedUsers: number;
    newUsersThisMonth: number;
    newUsersThisWeek: number;
    usersWithPhone: number;
    usersWithoutPhone: number;
  };
  products: {
    total: number;
    active: number;
    inactive: number;
    featured: number;
    lowStock: number; // stock < 10
  };
  categories: {
    total: number;
    active: number;
    mainCategories: number;
    subCategories: number;
  };
  recentActivity: {
    usersCreatedLast7Days: number;
    usersCreatedLast30Days: number;
  };
  inventory: {
    totalProducts: number;
    totalStock: number;
    stockValueAtCost: number;
    stockValueAtSelling: number;
  };
}

export class AdminService {
  private userRepository: UserRepository;
  private productRepository: ProductRepository;
  private categoryRepository: CategoryRepository;

  constructor() {
    this.userRepository = new UserRepository();
    this.productRepository = new ProductRepository();
    this.categoryRepository = new CategoryRepository();
  }

  /**
   * Get comprehensive admin dashboard statistics
   */
  async getDashboardStats(): Promise<AdminStats> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - 7);
    const startOfLast30Days = new Date(now);
    startOfLast30Days.setDate(now.getDate() - 30);

    // User statistics
    const [
      totalUsers,
      totalAdmins,
      totalRegularUsers,
      deletedUsers,
      newUsersThisMonth,
      newUsersThisWeek,
      usersCreatedLast30Days,
      usersWithPhone,
      usersWithoutPhone,
    ] = await Promise.all([
      this.userRepository.count({ isDeleted: { $ne: true } }),
      this.userRepository.count({ role: 'admin', isDeleted: { $ne: true } }),
      this.userRepository.count({ role: 'user', isDeleted: { $ne: true } }),
      this.userRepository.count({ isDeleted: true }),
      this.userRepository.count({
        createdAt: { $gte: startOfMonth },
        isDeleted: { $ne: true },
      }),
      this.userRepository.count({
        createdAt: { $gte: startOfWeek },
        isDeleted: { $ne: true },
      }),
      this.userRepository.count({
        createdAt: { $gte: startOfLast30Days },
        isDeleted: { $ne: true },
      }),
      this.userRepository.count({
        $and: [
          { phone: { $exists: true, $ne: null } },
          { phone: { $ne: '' } },
          { isDeleted: { $ne: true } },
        ],
      }),
      this.userRepository.count({
        $and: [
          {
            $or: [
              { phone: { $exists: false } },
              { phone: null },
              { phone: '' },
            ],
          },
          { isDeleted: { $ne: true } },
        ],
      }),
    ]);

    // Product statistics
    const [
      totalProducts,
      activeProducts,
      inactiveProducts,
      featuredProducts,
      lowStockProducts,
    ] = await Promise.all([
      this.productRepository.count(),
      this.productRepository.count({ isActive: true }),
      this.productRepository.count({ isActive: false }),
      this.productRepository.count({ featured: true, isActive: true }),
      this.productRepository.count({
        $expr: { $lte: ['$stock', { $ifNull: ['$lowStockThreshold', 10] }] },
        isActive: true
      }),
    ]);

    // Category statistics
    const [
      totalCategories,
      activeCategories,
      mainCategories,
      subCategories,
    ] = await Promise.all([
      this.categoryRepository.count(),
      this.categoryRepository.count({ isActive: true }),
      this.categoryRepository.count({ isMain: true, isActive: true }),
      this.categoryRepository.count({ isMain: false, isActive: true }),
    ]);

    // Inventory statistics calculation using Repository method
    const inventoryStats = await this.productRepository.getInventoryAggregates();

    const inventoryData = inventoryStats[0] || { totalStock: 0, stockValueAtSelling: 0, stockValueAtCost: 0 };

    return {
      users: {
        total: totalUsers,
        totalAdmins,
        totalRegularUsers,
        deletedUsers,
        newUsersThisMonth,
        newUsersThisWeek,
        usersWithPhone,
        usersWithoutPhone,
      },
      products: {
        total: totalProducts,
        active: activeProducts,
        inactive: inactiveProducts,
        featured: featuredProducts,
        lowStock: lowStockProducts,
      },
      categories: {
        total: totalCategories,
        active: activeCategories,
        mainCategories,
        subCategories,
      },
      recentActivity: {
        usersCreatedLast7Days: newUsersThisWeek,
        usersCreatedLast30Days,
      },
      inventory: {
        totalProducts,
        totalStock: inventoryData.totalStock,
        stockValueAtCost: inventoryData.stockValueAtCost,
        stockValueAtSelling: inventoryData.stockValueAtSelling
      }
    };
  }
}
