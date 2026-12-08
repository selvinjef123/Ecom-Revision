using System.ComponentModel.DataAnnotations;

namespace ECom.Entities;

public enum UserRole
{
    Customer = 0,
    Admin = 1
}

public class User : BaseEntity
{
    [Required]
    [MaxLength(100)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public byte[] PasswordHash { get; set; } = Array.Empty<byte>();

    [Required]
    public byte[] PasswordSalt { get; set; } = Array.Empty<byte>();

    [Required]
    public UserRole Role { get; set; } = UserRole.Customer;
}