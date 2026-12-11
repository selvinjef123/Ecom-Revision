using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ECom.Entities;

public class Inventory
{
    [Key]
    public int InventoryId { get; set; }

    public int ProductId { get; set; }
    public Product? Product { get; set; }

    [Range(0, int.MaxValue)]
    public int AvailableStock { get; set; }

    [Range(0, int.MaxValue)]
    public int ReorderLevel { get; set; } = 5;

    public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
}