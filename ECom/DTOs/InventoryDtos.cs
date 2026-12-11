using System.ComponentModel.DataAnnotations;

namespace ECom.DTOs;

public record InventoryResponse(
    int InventoryId,
    int ProductId,
    string ProductName,
    string CategoryName,
    decimal UnitPrice,
    int AvailableStock,
    int ReorderLevel,
    bool IsLowStock,
    bool IsOutOfStock,
    DateTime LastUpdated
);

public class AdjustStockRequest
{
   
    [Required]
    public int QuantityChange { get; set; }

    [Range(0, 100000)]
    public int? ReorderLevel { get; set; }

    [MaxLength(200)]
    public string? Reason { get; set; }
}