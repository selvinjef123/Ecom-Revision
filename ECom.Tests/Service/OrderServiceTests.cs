using ECom.DTOs;
using ECom.Entities;
using ECom.Repositories;
using ECom.Services;
using Microsoft.EntityFrameworkCore.Storage;
using Moq;

namespace ECom.Tests.Services;

public class OrderServiceTests
{
    private readonly Mock<IOrderRepository> _orderRepoMock = new();
    private readonly Mock<ICartRepository> _cartRepoMock = new();
    private readonly Mock<IProductRepository> _productRepoMock = new();
    private readonly Mock<IDbContextTransaction> _txMock = new();
    private readonly OrderService _service;

    public OrderServiceTests()
    {
        _orderRepoMock.Setup(r => r.BeginTransactionAsync()).ReturnsAsync(_txMock.Object);
        _service = new OrderService(_orderRepoMock.Object, _cartRepoMock.Object, _productRepoMock.Object);
    }

    [Fact]
    public async Task CheckoutAsync_WhenValidCart_CreatesOrderDeductsStockAndCommitsTransaction()
    {
        var product = new Product { Id = 1, Name = "Mechanical Keyboard", Price = 120m, StockQuantity = 10 };
        var cart = new Cart
        {
            Id = 5,
            UserId = 7,
            Items = new List<CartItem>
            {
                new() { Id = 1, CartId = 5, ProductId = 1, Product = product, Quantity = 2 }
            }
        };

        _cartRepoMock.Setup(r => r.GetByUserIdAsync(7)).ReturnsAsync(cart);
        _productRepoMock.Setup(r => r.GetByIdWithCategoryAsync(1)).ReturnsAsync(product);
        _orderRepoMock.Setup(r => r.AddAsync(It.IsAny<Order>())).ReturnsAsync((Order o) => { o.Id = 99; return o; });

        var (data, error) = await _service.CheckoutAsync(7, new CheckoutRequest
        {
            FullName = "Alice",
            PhoneNumber = "9876543210",
            StreetAddress = "12 Anna Salai",
            City = "Chennai",
            PostalCode = "600002",
            PaymentMethod = "Card"
        });

        Assert.Null(error);
        Assert.NotNull(data);
        Assert.Equal(240m, data.TotalAmount);
        Assert.Equal("Confirmed", data.OrderStatus);
        Assert.Equal("Completed", data.Payment?.PaymentStatus);
        Assert.Equal(8, product.StockQuantity); // 10 - 2

        _cartRepoMock.Verify(r => r.ClearCartAsync(cart), Times.Once);
        _txMock.Verify(t => t.CommitAsync(default), Times.Once);
        _txMock.Verify(t => t.RollbackAsync(default), Times.Never);
    }

    [Fact]
    public async Task CheckoutAsync_WhenCartIsEmpty_ReturnsErrorWithoutStartingTransaction()
    {
        _cartRepoMock.Setup(r => r.GetByUserIdAsync(7)).ReturnsAsync(new Cart { UserId = 7 });

        var (data, error) = await _service.CheckoutAsync(7, new CheckoutRequest());

        Assert.Null(data);
        Assert.Equal("Your cart is empty.", error);
        _orderRepoMock.Verify(r => r.BeginTransactionAsync(), Times.Never);
    }

    [Fact]
    public async Task CheckoutAsync_WhenInsufficientStock_RollsBackTransactionAndPreservesStock()
    {
        var product = new Product { Id = 1, Name = "4K Monitor", Price = 400m, StockQuantity = 1 };
        var cart = new Cart
        {
            Id = 5,
            UserId = 7,
            Items = new List<CartItem>
            {
                new() { Id = 1, CartId = 5, ProductId = 1, Product = product, Quantity = 3 }
            }
        };

        _cartRepoMock.Setup(r => r.GetByUserIdAsync(7)).ReturnsAsync(cart);
        _productRepoMock.Setup(r => r.GetByIdWithCategoryAsync(1)).ReturnsAsync(product);

        var (data, error) = await _service.CheckoutAsync(7, new CheckoutRequest
        {
            FullName = "Alice",
            PhoneNumber = "9876543210",
            StreetAddress = "12 Anna Salai",
            City = "Chennai",
            PostalCode = "600002"
        });

        Assert.Null(data);
        Assert.Contains("Insufficient stock", error);
        Assert.Equal(1, product.StockQuantity);

        _txMock.Verify(t => t.RollbackAsync(default), Times.Once);
        _txMock.Verify(t => t.CommitAsync(default), Times.Never);
        _cartRepoMock.Verify(r => r.ClearCartAsync(It.IsAny<Cart>()), Times.Never);
    }

    [Fact]
    public async Task GetOrderByIdAsync_WhenDifferentCustomer_ReturnsForbidden()
    {
        _orderRepoMock.Setup(r => r.GetByIdWithDetailsAsync(50))
            .ReturnsAsync(new Order { Id = 50, UserId = 999 });

        var (data, _, forbidden) = await _service.GetOrderByIdAsync(userId: 7, orderId: 50, isAdmin: false);

        Assert.Null(data);
        Assert.True(forbidden);
    }

    [Fact]
    public async Task CancelOrderAsync_WhenEligible_CancelsRestoresStockAndRefunds()
    {
        var product = new Product { Id = 1, Name = "Mouse", Price = 50m, StockQuantity = 4 };
        var order = new Order
        {
            Id = 10,
            UserId = 7,
            OrderStatus = OrderStatus.Confirmed,
            OrderItems = new List<OrderItem> { new() { ProductId = 1, Quantity = 2, UnitPrice = 50m } },
            Payment = new Payment { PaymentStatus = PaymentStatus.Completed, Amount = 100m }
        };

        _orderRepoMock.Setup(r => r.GetByIdWithDetailsAsync(10)).ReturnsAsync(order);
        _productRepoMock.Setup(r => r.GetByIdWithCategoryAsync(1)).ReturnsAsync(product);

        var (data, error, forbidden) = await _service.CancelOrderAsync(7, 10);

        Assert.False(forbidden);
        Assert.Null(error);
        Assert.Equal("Cancelled", data?.OrderStatus);
        Assert.Equal("Refunded", data?.Payment?.PaymentStatus);
        Assert.Equal(6, product.StockQuantity); // 4 + 2 restored
        _txMock.Verify(t => t.CommitAsync(default), Times.Once);
    }

    [Fact]
    public async Task CancelOrderAsync_WhenAlreadyShipped_ReturnsIneligibleError()
    {
        var order = new Order { Id = 10, UserId = 7, OrderStatus = OrderStatus.Shipped };
        _orderRepoMock.Setup(r => r.GetByIdWithDetailsAsync(10)).ReturnsAsync(order);

        var (data, error, _) = await _service.CancelOrderAsync(7, 10);

        Assert.Null(data);
        Assert.Contains("cannot be cancelled", error);
        _txMock.Verify(t => t.CommitAsync(default), Times.Never);
    }
}