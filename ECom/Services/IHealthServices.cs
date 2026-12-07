namespace ECom.Services;

public interface IHealthService
{
    Task<bool> CheckDatabaseConnectionAsync();
}