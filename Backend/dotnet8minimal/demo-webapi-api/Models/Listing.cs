namespace demo_webapi_api.Models;

public sealed class Listing
{
    public int Id { get; set; }
    public int? OwnerId { get; set; }
    public int? OwnerUserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public string PricePeriod { get; set; } = "day";
    public bool IsFeatured { get; set; }
    public bool IsActive { get; set; } = true;
    public int? CategoryId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
