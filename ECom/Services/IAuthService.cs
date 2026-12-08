using ECom.DTOs;

namespace ECom.Services;

public interface IAuthService
{
    Task<(AuthResponse? Data, string? Error)> RegisterAsync(RegisterRequest request);
    Task<(AuthResponse? Data, string? Error)> LoginAsync(LoginRequest request);
}