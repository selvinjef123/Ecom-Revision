using ECom.DTOs;
using ECom.Entities;
using ECom.Repositories;
using ECom.Services;
using Moq;

namespace ECom.Tests.Services;

public class CartServiceTests
{
    private readonly Mock<ICartRepository> _cartRepoMock = new();
    private readonly Mock<IProductRepository> _productRepoMock = new();
    private readonly CartService _service;

    public CartServiceTests() =>
        _service = new CartService(_cartRepoMock.Object, _productRepoMock.Object);

    [Fact]
    public async Task AddItemAsync_WhenDuplicateProduct_MergesQuantityAndRecalculatesSubtotal()
    {
        var product = new Product { Id = 10, Name = "Headphones", Price = 100m, StockQuantity = 5 };
        var cart = new Cart
        {
            Id = 1,
            UserId = 42,
            Items = new List<CartItem>
            {
                new() { Id = 100, CartId = 1, ProductId = 10, Product = product, Quantity = 2 }
            }
        };

        _productRepoMock.Setup(r => r.GetByIdWithCategoryAsync(10)).ReturnsAsync(product);
        _cartRepoMock.Setup(r => r.GetByUserIdAsync(42)).ReturnsAsync(cart);

        var (data, error) = await _service.AddItemAsync(42, new AddToCartRequest { ProductId = 10, Quantity = 2 });

        Assert.Null(error);
        Assert.NotNull(data);
        Assert.Single(data.Items);
        Assert.Equal(4, data.TotalItems);
        Assert.Equal(400m, data.Subtotal);
    }

    [Fact]
    public async Task AddItemAsync_WhenExceedsStock_ReturnsValidationError()
    {
        var product = new Product { Id = 10, Name = "GPU", Price = 700m, StockQuantity = 3 };
        var cart = new Cart
        {
            Id = 1,
            UserId = 42,
            Items = new List<CartItem>
            {
                new() { Id = 100, CartId = 1, ProductId = 10, Product = product, Quantity = 2 }
            }
        };

        _productRepoMock.Setup(r => r.GetByIdWithCategoryAsync(10)).ReturnsAsync(product);
        _cartRepoMock.Setup(r => r.GetByUserIdAsync(42)).ReturnsAsync(cart);

        var (data, error) = await _service.AddItemAsync(42, new AddToCartRequest { ProductId = 10, Quantity = 2 });

        Assert.Null(data);
        Assert.Equal("Only 3 unit(s) available in stock.", error);
        _cartRepoMock.Verify(r => r.SaveChangesAsync(), Times.Never);
    }
}