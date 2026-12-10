using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ECom.Entities;

public enum PaymentStatus
{
    Pending = 0,
    Completed = 1,
    Failed = 2,
    Refunded = 3
}

public class Payment : BaseEntity
{
    public int OrderId { get; set; }
    public Order? Order { get; set; }

    [Required, MaxLength(50)]
    public string PaymentMethod { get; set; } = string.Empty; // Card | UPI | NetBanking | COD

    [Column(TypeName = "decimal(18,2)")]
    public decimal Amount { get; set; }

    [Required]
    public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Pending;

    [MaxLength(100)]
    public string? TransactionReference { get; set; }
}