using ECom.DTOs;

namespace ECom.Services;

public interface ICartService
{
    Task<CartResponse> GetCartAsync(int userId);
    Task<(CartResponse? Data, string? Error)> AddItemAsync(int userId, AddToCartRequest request);
    Task<(CartResponse? Data, string? Error)> UpdateItemQuantityAsync(int userId, int itemId, int quantity);
    Task<(CartResponse? Data, string? Error)> RemoveItemAsync(int userId, int itemId);
    Task ClearCartAsync(int userId);
}