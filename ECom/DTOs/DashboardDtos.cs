namespace ECom.DTOs;

public record OrderStatusSummaryDto(
    string Status,
    int OrderCount,
    decimal TotalRevenue
);

public record ProductSalesDto(
    int ProductId,
    string ProductName,
    int UnitsSold,
    decimal Revenue
);

public record DashboardSummaryResponse(
    decimal TotalSales,
    int TotalOrders,
    int TotalProducts,
    int TotalCustomers,
    int LowStockCount,
    int OutOfStockCount,
    IEnumerable<OrderStatusSummaryDto> OrdersByStatus,
    IEnumerable<ProductSalesDto> TopSellingProducts
);