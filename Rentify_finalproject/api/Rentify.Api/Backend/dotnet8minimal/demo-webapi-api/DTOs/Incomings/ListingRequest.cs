using System.ComponentModel.DataAnnotations;

namespace demo_webapi_api.DTOs;

public sealed class ListingRequest
{
    [Required, StringLength(200, MinimumLength = 2)]
    public string Title { get; set; } = string.Empty;
    [MaxLength(4000)]
    public string? Description { get; set; }
    [Range(typeof(decimal), "0", "1000000")]
    public decimal Price { get; set; }
    [RegularExpression(@"^(day|week|month)$")]
    public string PricePeriod { get; set; } = "day";
    public int? CategoryId { get; set; }
}
