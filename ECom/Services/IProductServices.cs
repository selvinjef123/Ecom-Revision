using ECom.DTOs;

namespace ECom.Services;

public interface IProductService
{
    Task<IEnumerable<ProductResponse>> GetAllAsync();
    Task<ProductResponse?> GetByIdAsync(int id);
    Task<(ProductResponse? Data, string? Error)> CreateAsync(CreateProductRequest request);
    Task<(bool Success, string? Error)> UpdateAsync(int id, CreateProductRequest request);
    Task<bool> DeleteAsync(int id);
}