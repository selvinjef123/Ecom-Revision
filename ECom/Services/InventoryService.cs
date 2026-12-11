using ECom.DTOs;
using ECom.Entities;
using ECom.Repositories;

namespace ECom.Services;

public class InventoryService : IInventoryService
{
    private readonly IInventoryRepository _inventoryRepo;
    private readonly IProductRepository _productRepo;

    public InventoryService(IInventoryRepository inventoryRepo, IProductRepository productRepo)
    {
        _inventoryRepo = inventoryRepo;
        _productRepo = productRepo;
    }

    public async Task<IEnumerable<InventoryResponse>> GetAllAsync()
    {
        await EnsureInventoryRecordsExistAsync();
        var items = await _inventoryRepo.GetAllWithProductAsync();
        return items.Select(MapToDto);
    }

    public async Task<InventoryResponse?> GetByProductIdAsync(int productId)
    {
        var inv = await _inventoryRepo.GetByProductIdAsync(productId);
        if (inv is null)
        {
            var product = await _productRepo.GetByIdWithCategoryAsync(productId);
            if (product is null) return null;

            inv = await _inventoryRepo.AddAsync(new Inventory
            {
                ProductId = product.Id,
                Product = product,
                AvailableStock = product.StockQuantity,
                ReorderLevel = 5,
                LastUpdated = DateTime.UtcNow
            });
        }
        return MapToDto(inv);
    }

    public async Task<IEnumerable<InventoryResponse>> GetLowStockAsync()
    {
        var all = await GetAllAsync();
        return all.Where(i => i.AvailableStock > 0 && i.AvailableStock <= i.ReorderLevel);
    }

    public async Task<IEnumerable<InventoryResponse>> GetOutOfStockAsync()
    {
        var all = await GetAllAsync();
        return all.Where(i => i.AvailableStock == 0);
    }

    public async Task<(InventoryResponse? Data, string? Error)> AdjustStockAsync(int productId, AdjustStockRequest request)
    {
        if (request.QuantityChange == 0 && request.ReorderLevel is null)
            return (null, "Quantity change cannot be zero unless updating reorder level.");

        var product = await _productRepo.GetByIdWithCategoryAsync(productId);
        if (product is null)
            return (null, "Product not found.");

        var inv = await _inventoryRepo.GetByProductIdAsync(productId);
        if (inv is null)
        {
            inv = new Inventory
            {
                ProductId = product.Id,
                Product = product,
                AvailableStock = product.StockQuantity,
                ReorderLevel = request.ReorderLevel ?? 5
            };
            await _inventoryRepo.AddAsync(inv);
        }

        var updatedStock = inv.AvailableStock + request.QuantityChange;
        if (updatedStock < 0)
            return (null, $"Insufficient stock for adjustment. Current stock is {inv.AvailableStock}.");

        inv.AvailableStock = updatedStock;
        if (request.ReorderLevel.HasValue)
            inv.ReorderLevel = request.ReorderLevel.Value;
        inv.LastUpdated = DateTime.UtcNow;

        // Keep Product.StockQuantity synchronized with Inventory.AvailableStock
        product.StockQuantity = updatedStock;
        product.UpdatedAt = DateTime.UtcNow;

        await _inventoryRepo.SaveChangesAsync();
        return (MapToDto(inv), null);
    }

    private async Task EnsureInventoryRecordsExistAsync()
    {
        var products = await _productRepo.GetAllWithCategoryAsync();
        var existing = (await _inventoryRepo.GetAllWithProductAsync()).Select(i => i.ProductId).ToHashSet();

        foreach (var p in products.Where(p => !existing.Contains(p.Id)))
        {
            await _inventoryRepo.AddAsync(new Inventory
            {
                ProductId = p.Id,
                AvailableStock = p.StockQuantity,
                ReorderLevel = 5,
                LastUpdated = DateTime.UtcNow
            });
        }
    }

    private static InventoryResponse MapToDto(Inventory i) =>
        new(
            i.InventoryId,
            i.ProductId,
            i.Product?.Name ?? string.Empty,
            i.Product?.Category?.Name ?? string.Empty,
            i.Product?.Price ?? 0m,
            i.AvailableStock,
            i.ReorderLevel,
            i.AvailableStock > 0 && i.AvailableStock <= i.ReorderLevel,
            i.AvailableStock == 0,
            i.LastUpdated
        );
}