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
        return products.Select(p => new ProductResponse(
            p.Id, p.Name, p.Description, p.Price, p.CategoryId, p.Category?.Name ?? string.Empty));
    }

    public async Task<ProductResponse?> GetByIdAsync(int id)
    {
        var p = await _productRepo.GetByIdWithCategoryAsync(id);
        return p is null
            ? null
            : new ProductResponse(p.Id, p.Name, p.Description, p.Price, p.CategoryId, p.Category?.Name ?? string.Empty);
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
            CategoryId = request.CategoryId
        };

        var created = await _productRepo.AddAsync(product);
        var dto = new ProductResponse(created.Id, created.Name, created.Description, created.Price, created.CategoryId, category.Name);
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
        product.CategoryId = request.CategoryId;
        product.UpdatedAt = DateTime.UtcNow;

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
}