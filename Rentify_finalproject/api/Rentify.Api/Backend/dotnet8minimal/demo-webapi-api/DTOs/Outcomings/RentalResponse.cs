namespace demo_webapi_api.DTOs;

public sealed class RentalResponse
{
    public int Id { get; set; }
    public int ItemId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Image { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string Status { get; set; } = "submitted";
    public string PaymentMethod { get; set; } = "cod";
    public decimal Subtotal { get; set; }
    public decimal ServiceFee { get; set; }
    public decimal DamageInsurance { get; set; }
    public decimal Total { get; set; }
}
