using ECom.DTOs;
using ECom.Entities;
using ECom.Repositories;

namespace ECom.Services;

public class CartService : ICartService
{
    private readonly ICartRepository _cartRepo;
    private readonly IProductRepository _productRepo;

    public CartService(ICartRepository cartRepo, IProductRepository productRepo)
    {
        _cartRepo = cartRepo;
        _productRepo = productRepo;
    }

    public async Task<CartResponse> GetCartAsync(int userId)
    {
        var cart = await _cartRepo.GetByUserIdAsync(userId) ?? await _cartRepo.CreateForUserAsync(userId);
        return MapToDto(cart);
    }

    public async Task<(CartResponse? Data, string? Error)> AddItemAsync(int userId, AddToCartRequest request)
    {
        var product = await _productRepo.GetByIdWithCategoryAsync(request.ProductId);
        if (product is null)
            return (null, "Product not found.");

        if (product.StockQuantity <= 0)
            return (null, "Product is out of stock.");

        var cart = await _cartRepo.GetByUserIdAsync(userId) ?? await _cartRepo.CreateForUserAsync(userId);
        var existingItem = cart.Items.FirstOrDefault(i => i.ProductId == request.ProductId);

        var desiredQty = (existingItem?.Quantity ?? 0) + request.Quantity;
        if (desiredQty > product.StockQuantity)
            return (null, $"Only {product.StockQuantity} unit(s) available in stock.");

        if (existingItem is not null)
        {
            existingItem.Quantity = desiredQty;
            existingItem.UpdatedAt = DateTime.UtcNow;
        }
        else
        {
            cart.Items.Add(new CartItem
            {
                CartId = cart.Id,
                ProductId = product.Id,
                Product = product,
                Quantity = request.Quantity
            });
        }

        await _cartRepo.SaveChangesAsync();
        return (MapToDto(cart), null);
    }

    public async Task<(CartResponse? Data, string? Error)> UpdateItemQuantityAsync(int userId, int itemId, int quantity)
    {
        var cart = await _cartRepo.GetByUserIdAsync(userId);
        if (cart is null)
            return (null, "Cart not found.");

        var item = cart.Items.FirstOrDefault(i => i.Id == itemId);
        if (item is null)
            return (null, "Cart item not found.");

        var availableStock = item.Product?.StockQuantity ?? 0;
        if (quantity > availableStock)
            return (null, $"Only {availableStock} unit(s) available in stock.");

        item.Quantity = quantity;
        item.UpdatedAt = DateTime.UtcNow;
        await _cartRepo.SaveChangesAsync();

        return (MapToDto(cart), null);
    }

    public async Task<(CartResponse? Data, string? Error)> RemoveItemAsync(int userId, int itemId)
    {
        var cart = await _cartRepo.GetByUserIdAsync(userId);
        if (cart is null)
            return (null, "Cart not found.");

        var item = cart.Items.FirstOrDefault(i => i.Id == itemId);
        if (item is null)
            return (null, "Cart item not found.");

        cart.Items.Remove(item);
        await _cartRepo.RemoveItemAsync(item);
        return (MapToDto(cart), null);
    }

    public async Task ClearCartAsync(int userId)
    {
        var cart = await _cartRepo.GetByUserIdAsync(userId);
        if (cart is not null && cart.Items.Any())
            await _cartRepo.ClearCartAsync(cart);
    }

    private static CartResponse MapToDto(Cart cart)
    {
        var items = cart.Items.Select(i =>
        {
            var price = i.Product?.Price ?? 0m;
            return new CartItemResponse(
                i.Id,
                i.ProductId,
                i.Product?.Name ?? string.Empty,
                price,
                i.Quantity,
                i.Product?.StockQuantity ?? 0,
                price * i.Quantity
            );
        }).ToList();

        return new CartResponse(
            cart.Id,
            items,
            items.Sum(i => i.Quantity),
            items.Sum(i => i.LineTotal)
        );
    }
}