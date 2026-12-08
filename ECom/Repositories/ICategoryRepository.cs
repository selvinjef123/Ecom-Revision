using ECom.Entities;

namespace ECom.Repositories;

public interface ICategoryRepository
{
    Task<IEnumerable<Category>> GetAllWithProductsAsync();
    Task<Category?> GetByIdWithProductsAsync(int id);
    Task<bool> ExistsByNameAsync(string name, int? excludeId = null);
    Task<Category> AddAsync(Category category);
    Task UpdateAsync(Category category);
    Task DeleteAsync(Category category);
}