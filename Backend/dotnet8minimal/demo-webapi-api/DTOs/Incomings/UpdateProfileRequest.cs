using System.ComponentModel.DataAnnotations;

namespace demo_webapi_api.DTOs;

public sealed class UpdateProfileRequest
{
    [Required, StringLength(200, MinimumLength = 2)]
    public string FullName { get; set; } = string.Empty;
    [Required, EmailAddress, MaxLength(255)]
    public string Email { get; set; } = string.Empty;
    [MaxLength(50)]
    public string? Phone { get; set; }
    [MaxLength(255)]
    public string? Location { get; set; }
    [MaxLength(500)]
    public string? AvatarUrl { get; set; }
}
