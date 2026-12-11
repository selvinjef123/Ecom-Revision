using ECom.DTOs;
using ECom.Entities;
using ECom.Repositories;

namespace ECom.Services;

public class OrderService : IOrderService
{
    private readonly IOrderRepository _orderRepo;
    private readonly ICartRepository _cartRepo;
    private readonly IProductRepository _productRepo;

    public OrderService(
        IOrderRepository orderRepo,
        ICartRepository cartRepo,
        IProductRepository productRepo)
    {
        _orderRepo = orderRepo;
        _cartRepo = cartRepo;
        _productRepo = productRepo;
    }

    public async Task<(OrderResponse? Data, string? Error)> CheckoutAsync(int userId, CheckoutRequest request)
    {
        var cart = await _cartRepo.GetByUserIdAsync(userId);
        if (cart is null || !cart.Items.Any())
            return (null, "Your cart is empty.");

        if (request.SimulatePaymentFailure)
            return (null, "Payment authorization declined by payment gateway simulation.");

        await using var transaction = await _orderRepo.BeginTransactionAsync();
        try
        {
            var orderItems = new List<OrderItem>();
            decimal totalAmount = 0m;

            foreach (var cartItem in cart.Items)
            {
                if (cartItem.Quantity <= 0)
                    throw new InvalidOperationException("Cart contains an item with invalid quantity.");

                var product = await _productRepo.GetByIdWithCategoryAsync(cartItem.ProductId)
                    ?? throw new InvalidOperationException($"Product #{cartItem.ProductId} no longer exists.");

                if (product.StockQuantity < cartItem.Quantity)
                    throw new InvalidOperationException($"Insufficient stock for '{product.Name}'. Available: {product.StockQuantity}.");

                // Deduct inventory inside the same DB transaction
                product.StockQuantity -= cartItem.Quantity;
                product.UpdatedAt = DateTime.UtcNow;

                if (product.Inventory is not null)
                {
                    product.Inventory.AvailableStock = product.StockQuantity;
                    product.Inventory.LastUpdated = DateTime.UtcNow;
                }

                // Snapshot historical UnitPrice at the exact moment of checkout
                var unitPrice = product.Price;
                totalAmount += unitPrice * cartItem.Quantity;

                orderItems.Add(new OrderItem
                {
                    ProductId = product.Id,
                    Product = product,
                    Quantity = cartItem.Quantity,
                    UnitPrice = unitPrice
                });
            }

            var isCod = request.PaymentMethod.Equals("COD", StringComparison.OrdinalIgnoreCase);
            var formattedAddress = $"{request.FullName.Trim()}, {request.StreetAddress.Trim()}, {request.City.Trim()} - {request.PostalCode.Trim()} (Ph: {request.PhoneNumber.Trim()})";
            var notes = request.DeliveryInstructions is { Count: > 0 }
                ? string.Join(" | ", request.DeliveryInstructions.Where(x => !string.IsNullOrWhiteSpace(x)))
                : null;

            var order = new Order
            {
                UserId = userId,
                OrderDate = DateTime.UtcNow,
                TotalAmount = totalAmount,
                OrderStatus = isCod ? OrderStatus.Pending : OrderStatus.Confirmed,
                DeliveryAddress = formattedAddress,
                DeliveryNotes = notes,
                OrderItems = orderItems,
                Payment = new Payment
                {
                    PaymentMethod = request.PaymentMethod,
                    Amount = totalAmount,
                    PaymentStatus = isCod ? PaymentStatus.Pending : PaymentStatus.Completed,
                    TransactionReference = isCod ? null : $"TXN-{Guid.NewGuid().ToString("N")[..10].ToUpper()}"
                }
            };

            await _orderRepo.AddAsync(order);
            await _cartRepo.ClearCartAsync(cart);

            await transaction.CommitAsync();
            return (MapToDto(order), null);
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return (null, ex.Message);
        }
    }

    public async Task<IEnumerable<OrderResponse>> GetUserOrdersAsync(int userId)
    {
        var orders = await _orderRepo.GetByUserIdAsync(userId);
        return orders.Select(MapToDto);
    }

    public async Task<(OrderResponse? Data, string? Error, bool Forbidden)> GetOrderByIdAsync(
        int userId, int orderId, bool isAdmin = false)
    {
        var order = await _orderRepo.GetByIdWithDetailsAsync(orderId);
        if (order is null)
            return (null, "Order not found.", false);

        if (!isAdmin && order.UserId != userId)
            return (null, "You are not authorized to view this order.", true);

        return (MapToDto(order), null, false);
    }

    public async Task<(OrderResponse? Data, string? Error, bool Forbidden)> CancelOrderAsync(int userId, int orderId)
    {
        var order = await _orderRepo.GetByIdWithDetailsAsync(orderId);
        if (order is null)
            return (null, "Order not found.", false);

        if (order.UserId != userId)
            return (null, "You are not authorized to cancel this order.", true);

        if (order.OrderStatus is not (OrderStatus.Pending or OrderStatus.Confirmed))
            return (null, $"Orders in '{order.OrderStatus}' status cannot be cancelled.", false);

        await using var transaction = await _orderRepo.BeginTransactionAsync();
        try
        {
            // Restore stock for each item in the cancelled order
            foreach (var item in order.OrderItems)
            {
                var product = await _productRepo.GetByIdWithCategoryAsync(item.ProductId);
                if (product is not null)
                {
                    product.StockQuantity += item.Quantity;
                    product.UpdatedAt = DateTime.UtcNow;

                    if (product.Inventory is not null)
                    {
                        product.Inventory.AvailableStock = product.StockQuantity;
                        product.Inventory.LastUpdated = DateTime.UtcNow;
                    }
                }
            }

            order.OrderStatus = OrderStatus.Cancelled;
            order.UpdatedAt = DateTime.UtcNow;

            if (order.Payment is not null && order.Payment.PaymentStatus == PaymentStatus.Completed)
            {
                order.Payment.PaymentStatus = PaymentStatus.Refunded;
                order.Payment.UpdatedAt = DateTime.UtcNow;
            }

            await _orderRepo.SaveChangesAsync();
            await transaction.CommitAsync();

            return (MapToDto(order), null, false);
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return (null, ex.Message, false);
        }
    }

    public async Task<(OrderResponse? Data, string? Error)> UpdateOrderStatusAsync(int orderId, string newStatus)
    {
        if (!Enum.TryParse<OrderStatus>(newStatus, true, out var parsedStatus))
            return (null, "Invalid order status.");

        var order = await _orderRepo.GetByIdWithDetailsAsync(orderId);
        if (order is null)
            return (null, "Order not found.");

        if (order.OrderStatus == OrderStatus.Cancelled)
            return (null, "Cancelled orders cannot change status.");

        order.OrderStatus = parsedStatus;
        order.UpdatedAt = DateTime.UtcNow;

        if (parsedStatus == OrderStatus.Delivered && order.Payment?.PaymentStatus == PaymentStatus.Pending)
        {
            order.Payment.PaymentStatus = PaymentStatus.Completed;
            order.Payment.TransactionReference ??= $"COD-{Guid.NewGuid().ToString("N")[..8].ToUpper()}";
        }

        await _orderRepo.SaveChangesAsync();
        return (MapToDto(order), null);
    }

    private static OrderResponse MapToDto(Order o) =>
        new(
            o.Id,
            o.UserId,
            o.OrderDate,
            o.TotalAmount,
            o.OrderStatus.ToString(),
            o.DeliveryAddress,
            o.DeliveryNotes,
            o.OrderItems.Select(oi => new OrderItemResponse(
                oi.Id,
                oi.ProductId,
                oi.Product?.Name ?? $"Product #{oi.ProductId}",
                oi.Quantity,
                oi.UnitPrice,
                oi.UnitPrice * oi.Quantity
            )),
            o.Payment is null
                ? null
                : new PaymentResponse(
                    o.Payment.Id,
                    o.Payment.PaymentMethod,
                    o.Payment.Amount,
                    o.Payment.PaymentStatus.ToString(),
                    o.Payment.TransactionReference
                )
        );
}