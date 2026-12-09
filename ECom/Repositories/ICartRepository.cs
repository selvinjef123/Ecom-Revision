using ECom.Entities;

namespace ECom.Repositories;

public interface ICartRepository
{
    Task<Cart?> GetByUserIdAsync(int userId);
    Task<Cart> CreateForUserAsync(int userId);
    Task SaveChangesAsync();
    Task RemoveItemAsync(CartItem item);
    Task ClearCartAsync(Cart cart);
}