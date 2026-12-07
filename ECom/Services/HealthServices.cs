using ECom.Data;

namespace ECom.Services;

public class HealthService : IHealthService
{
    private readonly AppDbContext _context;

    public HealthService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<bool> CheckDatabaseConnectionAsync()
    {
        return await _context.Database.CanConnectAsync();
    }
}