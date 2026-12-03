namespace demo_webapi_api.Models;

public sealed class AvailabilityBlock
{
    public int Id { get; set; }
    public int ListingId { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
}
