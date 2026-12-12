using ECom.DTOs;

namespace ECom.Services;

public interface IOrderService
{
    Task<(OrderResponse? Data, string? Error)> CheckoutAsync(int userId, CheckoutRequest request);
    Task<IEnumerable<OrderResponse>> GetUserOrdersAsync(int userId);
    Task<(OrderResponse? Data, string? Error, bool Forbidden)> GetOrderByIdAsync(int userId, int orderId, bool isAdmin = false);
    Task<(OrderResponse? Data, string? Error, bool Forbidden)> CancelOrderAsync(int userId, int orderId);
    Task<(OrderResponse? Data, string? Error)> UpdateOrderStatusAsync(int orderId, string newStatus);
    Task<IEnumerable<OrderResponse>> GetAllOrdersAsync();
}