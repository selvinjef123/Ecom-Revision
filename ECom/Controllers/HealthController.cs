using ECom.Services;
using Microsoft.AspNetCore.Mvc;

namespace ECom.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly IHealthService _healthService;

    public HealthController(IHealthService healthService)
    {
        _healthService = healthService;
    }

    [HttpGet]
    public async Task<IActionResult> GetStatus()
    {
        var isDbConnected = await _healthService.CheckDatabaseConnectionAsync();
        if (!isDbConnected)
        {
            return StatusCode(503, new { Status = "Unhealthy", Database = "Disconnected" });
        }

        return Ok(new { Status = "Healthy", Database = "Connected", Timestamp = DateTime.UtcNow });
    }
}