namespace demo_webapi_api.Models;

public sealed class Location
{
    public int Id { get; set; }
    public string City { get; set; } = string.Empty;
    public string? State { get; set; }
}
