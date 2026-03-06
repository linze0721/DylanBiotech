
import { IProduct } from './models/product.model';
import { IProductVariant } from './models/product-variant.model';
import { AppError } from '../core/errors/AppError';
import { ProductRepository } from './product.repository';
import { ProductVariantRepository } from './product-variant.repository';
import { InventoryRepository } from '../inventory/inventory.repository';
import { TagCategoryRepository } from '../tag-categories/tag-category.repository';

export class ProductService {
  private productRepository: ProductRepository;
  private productVariantRepository: ProductVariantRepository;
  private inventoryRepository: InventoryRepository;
  private tagCategoryRepository: TagCategoryRepository;

  constructor() {
    this.productRepository = new ProductRepository();
    this.productVariantRepository = new ProductVariantRepository();
    this.inventoryRepository = new InventoryRepository();
    this.tagCategoryRepository = new TagCategoryRepository();
  }

  // Create Product
  async createProduct(data: Partial<IProduct>, adminId?: string): Promise<IProduct> {
    // Check for duplicate product (same name, brand)
    if (data.name && data.brand) {
      const existing = await this.productRepository.findByNameAndBrand(data.name, data.brand);
      if (existing) {
        throw new AppError('Product with this name and brand already exists', 400);
      }
    }

    const product = await this.productRepository.create(data);

    // Make an initial stock log if there is starting stock
    if (product.stock > 0) {
      await this.inventoryRepository.create({
        product: product._id as any,
        previousStock: 0,
        newStock: product.stock,
        changeAmount: product.stock,
        reason: 'Initial Stock',
        adminId: adminId as any,
        createdAt: new Date()
      });
    }

    return product;
  }

  // Get Product by ID (with variants & categories)
  async getProductById(id: string): Promise<IProduct> {
    const product = await this.productRepository.findByIdWithDetails(id);
    if (!product) throw new AppError('Product not found', 404);
    return product;
  }

  // Get Product Recommendations (Similar & Complementary)
  async getProductRecommendations(id: string, limit = 4) {
    const product = await this.productRepository.findById(id);
    if (!product) throw new AppError('Product not found', 404);

    return await this.productRepository.getRecommendations(product, limit);
  }

  // List Products (public, with filters & pagination)
  async listProducts(
    filters: Record<string, any> = {},
    page = 1,
    limit = 10,
    isAdmin = false // Admin can see all products including inactive
  ) {
    const query: any = {};

    // Only filter by isActive for non-admin users
    if (!isAdmin) {
      query.isActive = true;
    }

    // Category filter
    if (filters.category) {
      query.$or = [
        { mainCategory: filters.category },
        { subCategory: filters.category },
        { childCategory: filters.category }
      ];
      delete filters.category;
    }

    // Tag category filter by name
    if (filters.tagCategory) {
      const tagCat = await this.tagCategoryRepository.findOne({ name: filters.tagCategory });
      if (tagCat) {
        query.tagCategories = { $in: [tagCat._id] };
      } else {
        query._id = { $in: [] }; // No match
      }
      delete filters.tagCategory;
    }

    // Low Stock filter
    if (filters.lowStock === 'true' || filters.lowStock === true) {
      query.$expr = {
        $lte: ['$stock', { $ifNull: ['$lowStockThreshold', 10] }]
      };
      delete filters.lowStock;
    }

    // Search functionality
    if (filters.search) {
      const searchTerm = filters.search.trim();

      // Create a flexible regex that allows optional spaces or hyphens between characters
      // This ensures "tshirt" matches "T-Shirt", "t shirt", etc.
      const cleanTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '');
      const flexibleRegex = new RegExp(cleanTerm.split('').join('[\\s-]*'), 'i');

      const searchConditions = [
        { name: { $regex: flexibleRegex } },
        { brand: { $regex: flexibleRegex } },
        { description: { $regex: flexibleRegex } },
      ];

      if (query.$or) {
        query.$and = [
          { $or: query.$or },
          { $or: searchConditions }
        ];
        delete query.$or;
      } else {
        query.$or = searchConditions;
      }

      delete filters.search;
    }

    // Size & Color Filter (Variants)
    if (filters.size) {
      query['variants.specifications.Size'] = filters.size;
      delete filters.size;
    }
    if (filters.color) {
      query['variants.specifications.Color'] = filters.color;
      delete filters.color;
    }

    Object.assign(query, filters);

    const { products, total } = await this.productRepository.findAllWithFilters(
      query,
      page,
      limit,
      { createdAt: -1 }
    );

    return {
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Update Product
  async updateProduct(
    id: string,
    data: Partial<IProduct>,
    adminId?: string
  ): Promise<IProduct> {
    // Duplicate check if names are changing
    if (data.name || data.brand) {
      // Need current product to fallback if only one field changed
      const current = await this.productRepository.findById(id);
      if (!current) throw new AppError('Product not found', 404);

      const checkName = data.name || current.name;
      const checkBrand = data.brand || current.brand;

      const existing = await this.productRepository.findByNameAndBrand(checkName, checkBrand, id);
      if (existing) {
        throw new AppError('Product with this name and brand already exists', 400);
      }
    }

    // Fetch original product for stock comparison
    const originalProduct = await this.productRepository.findById(id);
    if (!originalProduct) throw new AppError('Product not found', 404);

    const product = await this.productRepository.update(id, data);
    if (!product) throw new AppError('Product not found', 404);

    // Check for stock changes and log (Repository usually handles just data, logs are business logic)
    if (data.stock !== undefined && data.stock !== originalProduct.stock) {
      const changeAmount = data.stock - originalProduct.stock;

      await this.inventoryRepository.create({
        product: id as any,
        previousStock: originalProduct.stock,
        newStock: data.stock,
        changeAmount,
        reason: 'Manual Adjustment',
        adminId: adminId as any,
        createdAt: new Date()
      });
    }

    return product;
  }


  // Delete Product
  async deleteProduct(id: string): Promise<void> {
    const result = await this.productRepository.delete(id);
    if (!result) throw new AppError('Product not found', 404);
  }

  // === Variants ===

  public async syncProductStock(productId: string): Promise<void> {
    const variants = await this.productVariantRepository.findByProductId(productId);
    if (variants.length > 0) {
      const totalStock = variants.reduce((sum, v) => sum + (v.stock || 0), 0);
      await this.productRepository.update(productId, { stock: totalStock });
    }
  }

  async createVariant(data: Partial<IProductVariant>, adminId?: string): Promise<IProductVariant> {
    if (data.sku) {
      const existing = await this.productVariantRepository.findBySku(data.sku);
      if (existing) throw new AppError('Variant with this SKU already exists', 400);
    }

    const variant = await this.productVariantRepository.create(data);

    // Make an initial stock log if there is starting stock
    if (variant.stock > 0 && variant.product) {
      await this.inventoryRepository.create({
        product: variant.product as any,
        variantSku: variant.sku,
        previousStock: 0,
        newStock: variant.stock,
        changeAmount: variant.stock,
        reason: 'Initial Stock',
        adminId: adminId as any,
        createdAt: new Date()
      });
    }

    if (variant.product) {
      await this.syncProductStock(variant.product.toString());
    }

    return variant;
  }

  async updateVariant(
    id: string,
    data: Partial<IProductVariant>,
    adminId?: string
  ): Promise<IProductVariant> {
    if (data.sku) {
      const existing = await this.productVariantRepository.findBySku(data.sku, id);
      if (existing) throw new AppError('Variant with this SKU already exists', 400);
    }

    // Fetch original variant for stock comparison
    const originalVariant = await this.productVariantRepository.findById(id);
    if (!originalVariant) throw new AppError('Variant not found', 404);

    const variant = await this.productVariantRepository.update(id, data);
    if (!variant) throw new AppError('Variant not found', 404);

    // Check for stock changes and log
    if (data.stock !== undefined && data.stock !== originalVariant.stock) {
      const changeAmount = data.stock - originalVariant.stock;

      await this.inventoryRepository.create({
        product: variant.product as any,
        variantSku: variant.sku,
        previousStock: originalVariant.stock,
        newStock: data.stock,
        changeAmount,
        reason: 'Manual Adjustment',
        adminId: adminId as any,
        createdAt: new Date()
      });
    }

    if (variant.product) {
      await this.syncProductStock(variant.product.toString());
    }

    return variant;
  }

  async deleteVariant(id: string): Promise<void> {
    // Need to get variant first to know the productId
    const variant = await this.productVariantRepository.findById(id);
    if (!variant) throw new AppError('Variant not found', 404);

    const result = await this.productVariantRepository.delete(id);
    if (!result) throw new AppError('Variant not found', 404);

    if (variant.product) {
      await this.syncProductStock(variant.product.toString());
    }
  }

  async getVariantsByProduct(productId: string) {
    return await this.productVariantRepository.findByProductId(productId);
  }

  // === Bulk Operations ===

  async bulkProductOperations(
    ids: string[],
    action: 'delete' | 'activate' | 'deactivate',
    adminId?: string
  ) {
    if (!ids || ids.length === 0) {
      throw new AppError('No product IDs provided', 400);
    }

    // Implementation using Model directly for now to be safe with types, 
    // or cast repository.model
    const model = (this.productRepository as any).model;

    if (action === 'delete') {
      const result = await model.deleteMany({ _id: { $in: ids } });
      return { count: result.deletedCount, message: `Successfully deleted ${result.deletedCount} products` };
    } else if (action === 'activate') {
      const result = await model.updateMany({ _id: { $in: ids } }, { isActive: true });
      return { count: result.modifiedCount, message: `Successfully activated ${result.modifiedCount} products` };
    } else if (action === 'deactivate') {
      const result = await model.updateMany({ _id: { $in: ids } }, { isActive: false });
      return { count: result.modifiedCount, message: `Successfully deactivated ${result.modifiedCount} products` };
    }

    throw new AppError('Invalid action', 400);
  }

  // === Cart Validation ===

  async validateCartItems(items: { productId: string; variantId?: string; quantity: number }[]) {
    const validatedItems = [];

    for (const item of items) {
      const product = await this.productRepository.findById(item.productId);

      if (!product || !product.isActive) {
        continue;
      }

      let price = product.price;
      let stock = product.stock;
      let variantInfo = undefined;

      // Handle Variant
      if (item.variantId) {
        const variant = await this.productVariantRepository.findActiveVariant(item.variantId, item.productId);

        if (!variant) {
          continue;
        }

        price = variant.price;
        stock = variant.stock;
        variantInfo = {
          _id: variant._id,
          name: variant.name,
          image: variant.image
        };
      }

      validatedItems.push({
        product: {
          _id: product._id,
          name: product.name,
          price: product.price,
          image: product.image
        },
        variant: variantInfo,
        quantity: item.quantity,
        price: price,
        stock: stock
      });
    }

    return validatedItems;
  }
}