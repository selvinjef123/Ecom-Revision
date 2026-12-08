using ECom.DTOs;
using ECom.Entities;
using ECom.Repositories;

namespace ECom.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _repository;

    public CategoryService(ICategoryRepository repository) => _repository = repository;

    public async Task<IEnumerable<CategoryResponse>> GetAllAsync()
    {
        var categories = await _repository.GetAllWithProductsAsync();
        return categories.Select(c => new CategoryResponse(c.Id, c.Name, c.Description, c.Products.Count));
    }

    public async Task<CategoryResponse?> GetByIdAsync(int id)
    {
        var category = await _repository.GetByIdWithProductsAsync(id);
        return category is null
            ? null
            : new CategoryResponse(category.Id, category.Name, category.Description, category.Products.Count);
    }

    public async Task<CategoryResponse> CreateAsync(CreateCategoryRequest request)
    {
        if (await _repository.ExistsByNameAsync(request.Name))
            throw new InvalidOperationException("A category with this name already exists.");

        var category = new Category
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim()
        };

        var created = await _repository.AddAsync(category);
        return new CategoryResponse(created.Id, created.Name, created.Description, 0);
    }

    public async Task<bool> UpdateAsync(int id, CreateCategoryRequest request)
    {
        var category = await _repository.GetByIdWithProductsAsync(id);
        if (category is null) return false;

        if (await _repository.ExistsByNameAsync(request.Name, id))
            throw new InvalidOperationException("A category with this name already exists.");

        category.Name = request.Name.Trim();
        category.Description = request.Description?.Trim();
        category.UpdatedAt = DateTime.UtcNow;

        await _repository.UpdateAsync(category);
        return true;
    }

    public async Task<(bool Success, string? Error)> DeleteAsync(int id)
    {
        var category = await _repository.GetByIdWithProductsAsync(id);
        if (category is null)
            return (false, "Category not found.");

        if (category.Products.Any())
            return (false, "Cannot delete category because it still contains products.");

        await _repository.DeleteAsync(category);
        return (true, null);
    }
}