using ECom.Data;
using ECom.Entities;
using ECom.Services;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace ECom.Tests.Services;

public class DashboardServiceTests
{
    [Fact]
    public async Task GetSummaryAsync_CalculatesSalesOrdersLowStockAndTopProductsCorrectly()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);

        var cat = new Category { Id = 1, Name = "Electronics" };
        var p1 = new Product { Id = 1, Name = "Monitor", Price = 300m, StockQuantity = 2, Category = cat };
        var p2 = new Product { Id = 2, Name = "Cable", Price = 20m, StockQuantity = 0, Category = cat };

        context.Categories.Add(cat);
        context.Products.AddRange(p1, p2);
        context.Inventories.AddRange(
            new Inventory { InventoryId = 1, ProductId = 1, AvailableStock = 2, ReorderLevel = 5 },
            new Inventory { InventoryId = 2, ProductId = 2, AvailableStock = 0, ReorderLevel = 5 }
        );
        context.Users.Add(new User { Id = 1, FullName = "Cust 1", Email = "c1@ecom.com", Role = UserRole.Customer });

        context.Orders.AddRange(
            new Order
            {
                Id = 1,
                UserId = 1,
                TotalAmount = 600m,
                OrderStatus = OrderStatus.Confirmed,
                OrderItems = new List<OrderItem> { new() { ProductId = 1, Quantity = 2, UnitPrice = 300m } }
            },
            new Order
            {
                Id = 2,
                UserId = 1,
                TotalAmount = 300m,
                OrderStatus = OrderStatus.Cancelled, // Excluded from active sales
                OrderItems = new List<OrderItem> { new() { ProductId = 1, Quantity = 1, UnitPrice = 300m } }
            }
        );

        await context.SaveChangesAsync();

        var service = new DashboardService(context);
        var summary = await service.GetSummaryAsync();

        Assert.Equal(600m, summary.TotalSales);
        Assert.Equal(2, summary.TotalOrders);
        Assert.Equal(2, summary.TotalProducts);
        Assert.Equal(1, summary.TotalCustomers);
        Assert.Equal(1, summary.LowStockCount);
        Assert.Equal(1, summary.OutOfStockCount);
        Assert.Single(summary.TopSellingProducts);
        Assert.Equal("Monitor", summary.TopSellingProducts.First().ProductName);
    }
}