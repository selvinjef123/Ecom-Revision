using ECom.Data;
using ECom.Entities;
using ECom.Services;
using Microsoft.EntityFrameworkCore;

namespace ECom.Tests;

public class FoundationTests
{
    private AppDbContext GetInMemoryDbContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    [Fact]
    public async Task HealthService_ReturnsTrue_WhenDatabaseIsReachable()
    {
        using var context = GetInMemoryDbContext();
        var healthService = new HealthService(context);

        var result = await healthService.CheckDatabaseConnectionAsync();

        Assert.True(result);
    }

    [Fact]
    public void DbContext_ConfiguresCategoryAndProductRelationships()
    {
        using var context = GetInMemoryDbContext();

        var productEntity = context.Model.FindEntityType(typeof(Product));
        var foreignKey = productEntity?.GetForeignKeys()
            .FirstOrDefault(fk => fk.PrincipalEntityType.ClrType == typeof(Category));

        Assert.NotNull(productEntity);
        Assert.NotNull(foreignKey);
        Assert.Equal(DeleteBehavior.Restrict, foreignKey.DeleteBehavior);
    }
}