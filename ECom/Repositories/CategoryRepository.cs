using ECom.Data;
using ECom.Entities;
using Microsoft.EntityFrameworkCore;

namespace ECom.Repositories;

public class CategoryRepository : ICategoryRepository
{
    private readonly AppDbContext _context;

    public CategoryRepository(AppDbContext context) => _context = context;

    public async Task<IEnumerable<Category>> GetAllWithProductsAsync() =>
        await _context.Categories
            .AsNoTracking()
            .Include(c => c.Products)
            .OrderBy(c => c.Name)
            .ToListAsync();

    public async Task<Category?> GetByIdWithProductsAsync(int id) =>
        await _context.Categories
            .Include(c => c.Products)
            .FirstOrDefaultAsync(c => c.Id == id);

    public async Task<bool> ExistsByNameAsync(string name, int? excludeId = null) =>
        await _context.Categories.AnyAsync(c =>
            c.Name.ToLower() == name.Trim().ToLower() &&
            (!excludeId.HasValue || c.Id != excludeId.Value));

    public async Task<Category> AddAsync(Category category)
    {
        _context.Categories.Add(category);
        await _context.SaveChangesAsync();
        return category;
    }

    public async Task UpdateAsync(Category category)
    {
        _context.Categories.Update(category);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Category category)
    {
        _context.Categories.Remove(category);
        await _context.SaveChangesAsync();
    }
}