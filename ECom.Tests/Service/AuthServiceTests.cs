using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using ECom.DTOs;
using ECom.Entities;
using ECom.Repositories;
using ECom.Services;
using Microsoft.Extensions.Configuration;
using Moq;

namespace ECom.Tests.Services;

public class AuthServiceTests
{
    private readonly Mock<IUserRepository> _userRepoMock = new();
    private readonly AuthService _service;

    public AuthServiceTests()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:Key"] = "SuperSecretTestKeyForUnitTestsThatIsAtLeast64CharactersLong_2026!",
                ["Jwt:Issuer"] = "TestIssuer",
                ["Jwt:Audience"] = "TestAudience",
                ["Jwt:ExpiryMinutes"] = "60"
            })
            .Build();

        _service = new AuthService(_userRepoMock.Object, config);
    }

    [Fact]
    public async Task RegisterAsync_WhenNewUser_GeneratesValidJwtWithRoleClaim()
    {
        _userRepoMock.Setup(r => r.EmailExistsAsync("admin@ecom.com")).ReturnsAsync(false);
        _userRepoMock.Setup(r => r.AddAsync(It.IsAny<User>()))
            .ReturnsAsync((User u) => { u.Id = 1; return u; });

        var (data, error) = await _service.RegisterAsync(new RegisterRequest
        {
            FullName = "Admin User",
            Email = "admin@ecom.com",
            Password = "Password123!",
            Role = "Admin"
        });

        Assert.Null(error);
        Assert.NotNull(data);
        Assert.Equal("Admin", data.Role);

        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(data.Token);
        Assert.Contains(jwt.Claims, c => c.Type == ClaimTypes.Role && c.Value == "Admin");
    }

    [Fact]
    public async Task RegisterAsync_WhenEmailAlreadyExists_ReturnsNegativeError()
    {
        _userRepoMock.Setup(r => r.EmailExistsAsync("dup@ecom.com")).ReturnsAsync(true);

        var (data, error) = await _service.RegisterAsync(new RegisterRequest
        {
            FullName = "Dup User",
            Email = "dup@ecom.com",
            Password = "Password123!"
        });

        Assert.Null(data);
        Assert.Equal("Email is already registered.", error);
    }

    [Fact]
    public async Task LoginAsync_WhenWrongPassword_ReturnsUnauthorizedError()
    {
        User? savedUser = null;
        _userRepoMock.Setup(r => r.EmailExistsAsync("john@ecom.com")).ReturnsAsync(false);
        _userRepoMock.Setup(r => r.AddAsync(It.IsAny<User>()))
            .Callback<User>(u => savedUser = u)
            .ReturnsAsync((User u) => u);

        await _service.RegisterAsync(new RegisterRequest
        {
            FullName = "John",
            Email = "john@ecom.com",
            Password = "CorrectPassword"
        });

        _userRepoMock.Setup(r => r.GetByEmailAsync("john@ecom.com")).ReturnsAsync(savedUser);

        var (data, error) = await _service.LoginAsync(new LoginRequest
        {
            Email = "john@ecom.com",
            Password = "WrongPassword"
        });

        Assert.Null(data);
        Assert.Equal("Invalid email or password.", error);
    }
}