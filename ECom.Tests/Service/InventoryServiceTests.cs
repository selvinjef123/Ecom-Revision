using System.Reflection;
using ECom.Controllers;
using ECom.DTOs;
using ECom.Entities;
using ECom.Repositories;
using ECom.Services;
using Microsoft.AspNetCore.Authorization;
using Moq;

namespace ECom.Tests.Services;

public class InventoryServiceTests
{
    private readonly Mock<IInventoryRepository> _invRepoMock = new();
    private readonly Mock<IProductRepository> _prodRepoMock = new();
    private readonly InventoryService _service;

    public InventoryServiceTests() =>
        _service = new InventoryService(_invRepoMock.Object, _prodRepoMock.Object);

    [Fact]
    public async Task AdjustStockAsync_WhenPositiveRestock_UpdatesBothInventoryAndProductStock()
    {
        var product = new Product { Id = 1, Name = "Laptop", Price = 1000m, StockQuantity = 4 };
        var inv = new Inventory { InventoryId = 10, ProductId = 1, Product = product, AvailableStock = 4, ReorderLevel = 5 };

        _prodRepoMock.Setup(r => r.GetByIdWithCategoryAsync(1)).ReturnsAsync(product);
        _invRepoMock.Setup(r => r.GetByProductIdAsync(1)).ReturnsAsync(inv);

        var (data, error) = await _service.AdjustStockAsync(1, new AdjustStockRequest { QuantityChange = 6 });

        Assert.Null(error);
        Assert.NotNull(data);
        Assert.Equal(10, data.AvailableStock);
        Assert.Equal(10, product.StockQuantity);
        Assert.False(data.IsLowStock);
    }

    [Fact]
    public async Task AdjustStockAsync_WhenNegativeAdjustmentExceedsAvailable_ReturnsError()
    {
        var product = new Product { Id = 1, Name = "Laptop", Price = 1000m, StockQuantity = 3 };
        var inv = new Inventory { InventoryId = 10, ProductId = 1, Product = product, AvailableStock = 3, ReorderLevel = 5 };

        _prodRepoMock.Setup(r => r.GetByIdWithCategoryAsync(1)).ReturnsAsync(product);
        _invRepoMock.Setup(r => r.GetByProductIdAsync(1)).ReturnsAsync(inv);

        var (data, error) = await _service.AdjustStockAsync(1, new AdjustStockRequest { QuantityChange = -5 });

        Assert.Null(data);
        Assert.Contains("Insufficient stock", error);
        Assert.Equal(3, inv.AvailableStock);
    }

    [Fact]
    public void InventoryAndDashboardControllers_HaveAdminAuthorizeAttribute()
    {
        var invAuth = typeof(InventoryController).GetCustomAttribute<AuthorizeAttribute>();
        var dashAuth = typeof(DashboardController).GetCustomAttribute<AuthorizeAttribute>();

        Assert.NotNull(invAuth);
        Assert.Equal("Admin", invAuth.Roles);

        Assert.NotNull(dashAuth);
        Assert.Equal("Admin", dashAuth.Roles);
    }
}