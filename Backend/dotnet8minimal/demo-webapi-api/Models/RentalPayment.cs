namespace demo_webapi_api.Models;

public sealed class RentalPayment
{
    public int Id { get; set; }
    public int RentalOrderId { get; set; }
    public decimal Amount { get; set; }
    public string? PaymentMethod { get; set; }
    public string Status { get; set; } = "pending";
    public DateTime? PaidAt { get; set; }
}
