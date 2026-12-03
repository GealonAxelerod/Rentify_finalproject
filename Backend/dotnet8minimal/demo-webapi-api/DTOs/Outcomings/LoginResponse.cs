using System;

namespace demo_webapi_api.DTOs.Outcomings;

public class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTime Expiration { get; set; } = DateTime.UtcNow;
    public string Role { get; set; } = string.Empty;

}
