using ECom.Data;
using ECom.Entities;
using Microsoft.EntityFrameworkCore;

namespace ECom.Repositories;

public class CartRepository : ICartRepository
{
    private readonly AppDbContext _context;
    public CartRepository(AppDbContext context) => _context = context;

    public async Task<Cart?> GetByUserIdAsync(int userId) =>
        await _context.Carts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.UserId == userId);

    public async Task<Cart> CreateForUserAsync(int userId)
    {
        var cart = new Cart { UserId = userId };
        _context.Carts.Add(cart);
        await _context.SaveChangesAsync();
        return cart;
    }

    public async Task SaveChangesAsync() => await _context.SaveChangesAsync();

    public async Task RemoveItemAsync(CartItem item)
    {
        _context.CartItems.Remove(item);
        await _context.SaveChangesAsync();
    }

    public async Task ClearCartAsync(Cart cart)
    {
        _context.CartItems.RemoveRange(cart.Items);
        await _context.SaveChangesAsync();
    }
}