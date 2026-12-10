using System.ComponentModel.DataAnnotations;

namespace ECom.DTOs;

public class CheckoutRequest
{
    [Required, StringLength(100, MinimumLength = 2)]
    public string FullName { get; set; } = string.Empty;

    [Required, RegularExpression(@"^\d{10}$", ErrorMessage = "Phone number must be 10 digits.")]
    public string PhoneNumber { get; set; } = string.Empty;

    [Required, StringLength(250, MinimumLength = 5)]
    public string StreetAddress { get; set; } = string.Empty;

    [Required, StringLength(100, MinimumLength = 2)]
    public string City { get; set; } = string.Empty;

    [Required, RegularExpression(@"^\d{5,6}$", ErrorMessage = "Postal code must be 5 or 6 digits.")]
    public string PostalCode { get; set; } = string.Empty;

    [Required]
    public string PaymentMethod { get; set; } = "Card"; // Card | UPI | NetBanking | COD

    public bool SimulatePaymentFailure { get; set; } = false;

    public List<string>? DeliveryInstructions { get; set; }
}

public class UpdateOrderStatusRequest
{
    [Required]
    public string Status { get; set; } = string.Empty;
}

public record PaymentResponse(
    int PaymentId,
    string PaymentMethod,
    decimal Amount,
    string PaymentStatus,
    string? TransactionReference
);

public record OrderItemResponse(
    int OrderItemId,
    int ProductId,
    string ProductName,
    int Quantity,
    decimal UnitPrice,
    decimal LineTotal
);

public record OrderResponse(
    int OrderId,
    int UserId,
    DateTime OrderDate,
    decimal TotalAmount,
    string OrderStatus,
    string DeliveryAddress,
    string? DeliveryNotes,
    IEnumerable<OrderItemResponse> Items,
    PaymentResponse? Payment
);