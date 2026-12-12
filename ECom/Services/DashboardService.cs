using ECom.Data;
using ECom.DTOs;
using ECom.Entities;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace ECom.Services;

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _context;
    public DashboardService(AppDbContext context) => _context = context;

    public async Task<DashboardSummaryResponse> GetSummaryAsync()
    {
        var orders = await _context.Orders
            .AsNoTracking()
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .ToListAsync();

        var activeOrders = orders.Where(o => o.OrderStatus != OrderStatus.Cancelled).ToList();

        var totalSales = activeOrders.Sum(o => o.TotalAmount);
        var totalOrders = orders.Count;
        var totalProducts = await _context.Products.CountAsync();
        var totalCustomers = await _context.Users.CountAsync(u => u.Role == UserRole.Customer); 

        var inventories = await _context.Inventories.AsNoTracking().ToListAsync();
        var lowStockCount = inventories.Count(i => i.AvailableStock > 0 && i.AvailableStock <= i.ReorderLevel);
        var outOfStockCount = inventories.Count(i => i.AvailableStock == 0);

        // LINQ GroupBy for Order Status Summary
        var ordersByStatus = orders
            .GroupBy(o => o.OrderStatus.ToString())
            .Select(g => new OrderStatusSummaryDto(
                g.Key,
                g.Count(),
                g.Sum(o => o.TotalAmount)
            ))
            .OrderByDescending(s => s.OrderCount)
            .ToList();

        // LINQ GroupBy for Product-Wise Sales Aggregation
        var topProducts = activeOrders
            .SelectMany(o => o.OrderItems)
            .GroupBy(oi => new { oi.ProductId, Name = oi.Product?.Name ?? $"Product #{oi.ProductId}" })
            .Select(g => new ProductSalesDto(
                g.Key.ProductId,
                g.Key.Name,
                g.Sum(x => x.Quantity),
                g.Sum(x => x.Quantity * x.UnitPrice)
            ))
            .OrderByDescending(p => p.Revenue)
            .Take(5)
            .ToList();

        return new DashboardSummaryResponse(
            totalSales,
            totalOrders,
            totalProducts,
            totalCustomers,
            lowStockCount,
            outOfStockCount,
            ordersByStatus,
            topProducts
        );
    }
}