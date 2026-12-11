using ECom.DTOs;

namespace ECom.Services;

public interface IInventoryService
{
    Task<IEnumerable<InventoryResponse>> GetAllAsync();
    Task<InventoryResponse?> GetByProductIdAsync(int productId);
    Task<IEnumerable<InventoryResponse>> GetLowStockAsync();
    Task<IEnumerable<InventoryResponse>> GetOutOfStockAsync();
    Task<(InventoryResponse? Data, string? Error)> AdjustStockAsync(int productId, AdjustStockRequest request);
}