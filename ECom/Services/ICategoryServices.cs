using ECom.DTOs;

namespace ECom.Services;

public interface ICategoryService
{
    Task<IEnumerable<CategoryResponse>> GetAllAsync();
    Task<CategoryResponse?> GetByIdAsync(int id);
    Task<CategoryResponse> CreateAsync(CreateCategoryRequest request);
    Task<bool> UpdateAsync(int id, CreateCategoryRequest request);
    Task<(bool Success, string? Error)> DeleteAsync(int id);
}