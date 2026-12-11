using ECom.Entities;

namespace ECom.Repositories;

public interface IInventoryRepository
{
    Task<IEnumerable<Inventory>> GetAllWithProductAsync();
    Task<Inventory?> GetByProductIdAsync(int productId);
    Task<Inventory> AddAsync(Inventory inventory);
    Task SaveChangesAsync();
}