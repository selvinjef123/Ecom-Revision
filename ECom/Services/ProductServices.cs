using ECom.DTOs;
using ECom.Entities;
using ECom.Repositories;

namespace ECom.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepo;
    private readonly ICategoryRepository _categoryRepo;

    public ProductService(IProductRepository productRepo, ICategoryRepository categoryRepo)
    {
        _productRepo = productRepo;
        _categoryRepo = categoryRepo;
    }

    public async Task<IEnumerable<ProductResponse>> GetAllAsync()
    {
        var products = await _productRepo.GetAllWithCategoryAsync();
        return products.Select(MapToDto);
    }

    public async Task<PagedResult<ProductResponse>> SearchAsync(ProductQueryParams query)
    {
        var page = Math.Max(1, query.Page);
        var pageSize = Math.Clamp(query.PageSize, 1, 50);

        var (items, totalCount) = await _productRepo.SearchPagedAsync(query);
        var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

        return new PagedResult<ProductResponse>(
            items.Select(MapToDto),
            totalCount,
            page,
            pageSize,
            totalPages
        );
    }

    public async Task<ProductResponse?> GetByIdAsync(int id)
    {
        var p = await _productRepo.GetByIdWithCategoryAsync(id);
        return p is null ? null : MapToDto(p);
    }

    public async Task<(ProductResponse? Data, string? Error)> CreateAsync(CreateProductRequest request)
    {
        var category = await _categoryRepo.GetByIdWithProductsAsync(request.CategoryId);
        if (category is null)
            return (null, "Selected category does not exist.");

        var product = new Product
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            Price = request.Price,
            StockQuantity = request.StockQuantity,
            CategoryId = request.CategoryId,
            Inventory = new Inventory
            {
                AvailableStock = request.StockQuantity,
                ReorderLevel = 5,
                LastUpdated = DateTime.UtcNow
            }
        };

        var created = await _productRepo.AddAsync(product);
        var dto = new ProductResponse(
            created.Id,
            created.Name,
            created.Description,
            created.Price,
            created.StockQuantity,
            created.CategoryId,
            category.Name
        );
        return (dto, null);
    }

    public async Task<(bool Success, string? Error)> UpdateAsync(int id, CreateProductRequest request)
    {
        var product = await _productRepo.GetByIdWithCategoryAsync(id);
        if (product is null)
            return (false, "Product not found.");

        var category = await _categoryRepo.GetByIdWithProductsAsync(request.CategoryId);
        if (category is null)
            return (false, "Selected category does not exist.");

        product.Name = request.Name.Trim();
        product.Description = request.Description?.Trim();
        product.Price = request.Price;
        product.StockQuantity = request.StockQuantity;
        product.CategoryId = request.CategoryId;
        product.UpdatedAt = DateTime.UtcNow;

        if (product.Inventory is not null)
        {
            product.Inventory.AvailableStock = request.StockQuantity;
            product.Inventory.LastUpdated = DateTime.UtcNow;
        }
        else
        {
            product.Inventory = new Inventory
            {
                ProductId = product.Id,
                AvailableStock = request.StockQuantity,
                ReorderLevel = 5,
                LastUpdated = DateTime.UtcNow
            };
        }

        await _productRepo.UpdateAsync(product);
        return (true, null);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var product = await _productRepo.GetByIdWithCategoryAsync(id);
        if (product is null) return false;

        await _productRepo.DeleteAsync(product);
        return true;
    }

    private static ProductResponse MapToDto(Product p) =>
        new(p.Id, p.Name, p.Description, p.Price, p.StockQuantity, p.CategoryId, p.Category?.Name ?? string.Empty);
}