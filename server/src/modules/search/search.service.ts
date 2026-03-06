import { ProductRepository } from '../products/product.repository';

class SearchService {
    private productRepository: ProductRepository;

    constructor() {
        this.productRepository = new ProductRepository();
    }

    // Global Search Suggestions (Currently Products only, but extensible)
    async getSuggestions(query: string, limit = 5) {
        if (!query || query.trim().length === 0) return [];

        // Delegate to the specialized repository method
        return await this.productRepository.searchProductsSuggestions(query.trim(), limit);
    }
}

export const searchService = new SearchService();
export default searchService;
