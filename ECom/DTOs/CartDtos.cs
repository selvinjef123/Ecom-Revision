using System.ComponentModel.DataAnnotations;

namespace ECom.DTOs;

public class AddToCartRequest
{
    [Range(1, int.MaxValue)]
    public int ProductId { get; set; }

    [Range(1, 100)]
    public int Quantity { get; set; } = 1;
}

public class UpdateCartItemRequest
{
    [Range(1, 100)]
    public int Quantity { get; set; }
}

public record CartItemResponse(
    int Id,
    int ProductId,
    string ProductName,
    decimal UnitPrice,
    int Quantity,
    int AvailableStock,
    decimal LineTotal
);

public record CartResponse(
    int Id,
    IEnumerable<CartItemResponse> Items,
    int TotalItems,
    decimal Subtotal
);