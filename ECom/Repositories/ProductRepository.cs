using ECom.Data;
using ECom.Entities;
using Microsoft.EntityFrameworkCore;

namespace ECom.Repositories;

public class ProductRepository : IProductRepository
{
    private readonly AppDbContext _context;

    public ProductRepository(AppDbContext context) => _context = context;

    public async Task<IEnumerable<Product>> GetAllWithCategoryAsync() =>
        await _context.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .OrderByDescending(p => p.Id)
            .ToListAsync();

    public async Task<Product?> GetByIdWithCategoryAsync(int id) =>
        await _context.Products
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.Id == id);

    public async Task<Product> AddAsync(Product product)
    {
        _context.Products.Add(product);
        await _context.SaveChangesAsync();
        return product;
    }

    public async Task UpdateAsync(Product product)
    {
        _context.Products.Update(product);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Product product)
    {
        _context.Products.Remove(product);
        await _context.SaveChangesAsync();
    }
}