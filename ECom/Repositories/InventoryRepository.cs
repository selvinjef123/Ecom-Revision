using ECom.Data;
using ECom.Entities;
using Microsoft.EntityFrameworkCore;

namespace ECom.Repositories;

public class InventoryRepository : IInventoryRepository
{
    private readonly AppDbContext _context;
    public InventoryRepository(AppDbContext context) => _context = context;

    public async Task<IEnumerable<Inventory>> GetAllWithProductAsync() =>
        await _context.Inventories
            .Include(i => i.Product)
                .ThenInclude(p => p!.Category)
            .OrderBy(i => i.AvailableStock)
            .ToListAsync();

    public async Task<Inventory?> GetByProductIdAsync(int productId) =>
        await _context.Inventories
            .Include(i => i.Product)
                .ThenInclude(p => p!.Category)
            .FirstOrDefaultAsync(i => i.ProductId == productId);

    public async Task<Inventory> AddAsync(Inventory inventory)
    {
        _context.Inventories.Add(inventory);
        await _context.SaveChangesAsync();
        return inventory;
    }

    public async Task SaveChangesAsync() => await _context.SaveChangesAsync();
}