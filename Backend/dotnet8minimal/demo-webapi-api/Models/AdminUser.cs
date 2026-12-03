namespace demo_webapi_api.Models;

public sealed class AdminUser
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Status { get; set; }
}
