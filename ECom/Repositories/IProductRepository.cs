using ECom.DTOs;
using ECom.Entities;

namespace ECom.Repositories;

public interface IProductRepository
{
    Task<IEnumerable<Product>> GetAllWithCategoryAsync();
    Task<(IEnumerable<Product> Items, int TotalCount)> SearchPagedAsync(ProductQueryParams query);
    Task<Product?> GetByIdWithCategoryAsync(int id);
    Task<Product> AddAsync(Product product);
    Task UpdateAsync(Product product);
    Task DeleteAsync(Product product);
}