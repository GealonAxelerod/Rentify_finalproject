namespace demo_webapi_api.DTOs;

public sealed class UserProfileResponse
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Location { get; set; }
    public string? AvatarUrl { get; set; }
    public string Role { get; set; } = "User";
    public int RentalCount { get; set; }
    public int FavoriteCount { get; set; }
}
