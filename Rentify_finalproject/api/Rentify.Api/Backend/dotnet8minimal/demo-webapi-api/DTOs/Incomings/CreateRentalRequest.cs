using System.ComponentModel.DataAnnotations;

namespace demo_webapi_api.DTOs;

public sealed class CreateRentalRequest
{
    [Required]
    public string PaymentMethod { get; set; } = "cod";
    [Required, MinLength(1)]
    public List<CreateRentalItemRequest> Items { get; set; } = [];
}

public sealed class CreateRentalItemRequest
{
    [Range(1, int.MaxValue)]
    public int ItemId { get; set; }
    [Required]
    public DateOnly StartDate { get; set; }
    [Required]
    public DateOnly EndDate { get; set; }
}
