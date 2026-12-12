using ECom.Entities;
using Microsoft.EntityFrameworkCore.Storage;

namespace ECom.Repositories;

public interface IOrderRepository
{
    Task<IDbContextTransaction> BeginTransactionAsync();
    Task<Order> AddAsync(Order order);
    Task<IEnumerable<Order>> GetByUserIdAsync(int userId);
    Task<Order?> GetByIdWithDetailsAsync(int orderId);
    Task<IEnumerable<Order>> GetAllWithDetailsAsync();
    Task SaveChangesAsync();
}