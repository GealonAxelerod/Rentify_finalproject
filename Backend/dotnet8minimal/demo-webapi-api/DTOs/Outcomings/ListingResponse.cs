namespace demo_webapi_api.DTOs;

public sealed class ListingResponse
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Category { get; set; } = "other";
    public decimal Price { get; set; }
    public string PricePeriod { get; set; } = "day";
    public string? Image { get; set; }
    public IReadOnlyList<string> Images { get; set; } = [];
    public string? Location { get; set; }
    public bool Available { get; set; }
}
