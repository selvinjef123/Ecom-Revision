using ECom.DTOs;
using ECom.Services;
using Microsoft.AspNetCore.Mvc;

namespace ECom.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    public AuthController(IAuthService authService) => _authService = authService;

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request)
    {
        var (data, error) = await _authService.RegisterAsync(request);
        if (error is not null)
            return Conflict(new { message = error });

        return Ok(data);
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
    {
        var (data, error) = await _authService.LoginAsync(request);
        if (error is not null)
            return Unauthorized(new { message = error });

        return Ok(data);
    }
}