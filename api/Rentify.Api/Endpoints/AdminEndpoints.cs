using Microsoft.AspNetCore.Antiforgery;
using Microsoft.EntityFrameworkCore;
using Rentify.Api.Contracts;
using Rentify.Api.Data;
using Rentify.Api.Data.Entities;

namespace Rentify.Api.Endpoints;

public static class AdminEndpoints
{
    public static IEndpointRouteBuilder MapAdminEndpoints(this IEndpointRouteBuilder endpoints)
    {
        // ── Items ──────────────────────────────────────────────────────────
        var group = endpoints.MapGroup("/api/admin/items")
            .RequireAuthorization(policy => policy.RequireRole("Admin"));

        group.MapGet("", GetAdminItemsAsync)
            .WithTags("Admin - Items")
            .WithSummary("List all listings (admin)")
            .Produces<IReadOnlyList<ItemResponse>>();

        group.MapPost("", CreateItemAsync)
            .WithTags("Admin - Items")
            .WithSummary("Create a new listing")
            .Produces<ItemResponse>(StatusCodes.Status201Created)
            .ProducesValidationProblem();

        var itemGroup = endpoints.MapGroup("/api/admin/items/{id:int}");
        itemGroup.MapPut("", UpdateItemAsync)
            .WithTags("Admin - Items")
            .WithSummary("Update an existing listing")
            .Produces<ItemResponse>()
            .Produces(StatusCodes.Status404NotFound)
            .ProducesValidationProblem();

        itemGroup.MapDelete("", DeleteItemAsync)
            .WithTags("Admin - Items")
            .WithSummary("Delete a listing")
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status404NotFound);

        // ── Customers ─────────────────────────────────────────────────────
        var customersGroup = endpoints.MapGroup("/api/admin/customers")
            .RequireAuthorization(policy => policy.RequireRole("Admin"))
            .WithTags("Admin - Customers");

        customersGroup.MapGet("", GetAdminCustomersAsync)
            .WithSummary("List all registered customers (admin)")
            .Produces<IReadOnlyList<AdminCustomerResponse>>();

        customersGroup.MapPatch("{id:int}/status", UpdateCustomerStatusAsync)
            .WithSummary("Activate or deactivate a customer account")
            .Produces<AdminCustomerResponse>()
            .Produces(StatusCodes.Status404NotFound);

        // ── Bookings ───────────────────────────────────────────────────────
        var bookingsGroup = endpoints.MapGroup("/api/admin/bookings")
            .RequireAuthorization(policy => policy.RequireRole("Admin"))
            .WithTags("Admin - Bookings");

        bookingsGroup.MapGet("", GetAdminBookingsAsync)
            .WithSummary("List all rental bookings (admin)")
            .Produces<IReadOnlyList<AdminBookingResponse>>();

        bookingsGroup.MapPatch("{id:int}/status", UpdateBookingStatusAsync)
            .WithSummary("Update a booking status (approve / decline)")
            .Produces<AdminBookingResponse>()
            .Produces(StatusCodes.Status404NotFound)
            .ProducesValidationProblem();

        return endpoints;
    }

    private static async Task<IResult> GetAdminItemsAsync(RentifyDbContext db, CancellationToken ct)
    {
        var listings = await db.Listings.AsNoTracking()
            .OrderByDescending(x => x.IsActive)
            .ThenByDescending(x => x.CreatedAt)
            .ToListAsync(ct);

        if (listings.Count == 0) return Results.Ok(Array.Empty<ItemResponse>());

        var responses = await CatalogEndpoints.BuildResponsesAsync(db, listings, ct);
        return Results.Ok(responses);
    }

    private static async Task<IResult> CreateItemAsync(
        CreateItemRequest request,
        HttpContext httpContext,
        IAntiforgery antiforgery,
        RentifyDbContext db,
        CancellationToken ct)
    {
        var csrfError = await ValidateCsrf(httpContext, antiforgery);
        if (csrfError is not null) return csrfError;

        if (request is null
            || string.IsNullOrWhiteSpace(request.Title)
            || request.Title.Length > 200
            || request.Price <= 0
            || string.IsNullOrWhiteSpace(request.PricePeriod))
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["request"] = ["Title, price (>0), and pricePeriod are required."]
            });
        }

        var ownerIds = await db.Users.Where(u => u.Role == "user" && u.Status == "active").Select(u => u.Id).ToListAsync(ct);
        int ownerId = request.OwnerId.HasValue && ownerIds.Contains(request.OwnerId.Value)
            ? request.OwnerId.Value
            : (ownerIds.Count > 0 ? ownerIds[0] : 0);

        if (ownerId == 0 && ownerIds.Count == 0)
        {
            return Results.Problem(detail: "No active owner found.", statusCode: StatusCodes.Status409Conflict);
        }

        var now = DateTime.UtcNow;
        var listing = new LegacyListing
        {
            OwnerId = ownerId,
            Title = request.Title.Trim(),
            Description = request.Description?.Trim(),
            Price = request.Price ?? 0m,
            PricePeriod = request.PricePeriod.Trim(),
            IsFeatured = request.IsFeatured ?? false,
            IsActive = true,
            CategoryId = request.CategoryId,
            CreatedAt = now,
            UpdatedAt = now
        };

        db.Listings.Add(listing);
        await db.SaveChangesAsync(ct);

        // Save images
        if (request.ImageUrls != null && request.ImageUrls.Count > 0)
        {
            for (int i = 0; i < request.ImageUrls.Count; i++)
            {
                db.ItemImages.Add(new LegacyItemImage
                {
                    ItemId = listing.Id,
                    ImageUrl = request.ImageUrls[i].Trim(),
                    IsPrimary = i == 0,
                    SortOrder = i
                });
            }
        }

        // Save item features
        if (request.FeatureIds != null)
        {
            foreach (var fid in request.FeatureIds.Distinct())
            {
                db.ItemFeatures.Add(new LegacyItemFeature { ItemId = listing.Id, FeatureId = fid });
            }
        }

        // Save item location
        if (request.LocationId.HasValue)
        {
            db.ItemLocations.Add(new LegacyItemLocation
            {
                ItemId = listing.Id,
                LocationId = request.LocationId.Value
            });
        }

        await db.SaveChangesAsync(ct);
        return Results.Created($"/api/admin/items/{listing.Id}", Results.Ok(await BuildSingleResponse(db, listing, ct)));
    }

    private static async Task<IResult> UpdateItemAsync(
        int id,
        UpdateItemRequest? request,
        HttpContext httpContext,
        IAntiforgery antiforgery,
        RentifyDbContext db,
        CancellationToken ct)
    {
        var csrfError = await ValidateCsrf(httpContext, antiforgery);
        if (csrfError is not null) return csrfError;

        var listing = await db.Listings.FindAsync([id], ct);
        if (listing is null) return Results.NotFound();

        if (request?.Title is { Length: > 200 } || string.IsNullOrWhiteSpace(request?.Title))
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["request"] = ["Title is required and must be 200 characters or fewer."]
            });

        listing.Title = request!.Title.Trim();
        listing.Description = request.Description?.Trim();
        listing.Price = request.Price ?? listing.Price;
        listing.PricePeriod = request.PricePeriod?.Trim() ?? listing.PricePeriod;
        listing.IsFeatured = request.IsFeatured ?? listing.IsFeatured;
        listing.CategoryId = request.CategoryId ?? listing.CategoryId;
        listing.IsActive = request.IsActive.GetValueOrDefault(listing.IsActive);
        listing.UpdatedAt = DateTime.UtcNow;

        // Replace images
        if (request.ImageUrls != null)
        {
            db.ItemImages.RemoveRange(db.ItemImages.Where(img => img.ItemId == id));
            for (int i = 0; i < request.ImageUrls.Count; i++)
            {
                db.ItemImages.Add(new LegacyItemImage
                {
                    ItemId = id,
                    ImageUrl = request.ImageUrls[i].Trim(),
                    IsPrimary = i == 0,
                    SortOrder = i
                });
            }
        }

        // Replace features
        if (request.FeatureIds != null)
        {
            db.ItemFeatures.RemoveRange(db.ItemFeatures.Where(f => f.ItemId == id));
            foreach (var fid in request.FeatureIds.Distinct())
                db.ItemFeatures.Add(new LegacyItemFeature { ItemId = id, FeatureId = fid });
        }

        // Replace location
        if (request.LocationId.HasValue)
        {
            db.ItemLocations.RemoveRange(db.ItemLocations.Where(l => l.ItemId == id));
            db.ItemLocations.Add(new LegacyItemLocation { ItemId = id, LocationId = request.LocationId.Value });
        }

        await db.SaveChangesAsync(ct);
        return Results.Ok(await BuildSingleResponse(db, listing, ct));
    }

    private static async Task<IResult> DeleteItemAsync(int id, HttpContext httpContext, IAntiforgery antiforgery, RentifyDbContext db, CancellationToken ct)
    {
        var csrfError = await ValidateCsrf(httpContext, antiforgery);
        if (csrfError is not null) return csrfError;

        var listing = await db.Listings.FindAsync([id], ct);
        if (listing is null) return Results.NotFound();

        db.Listings.Remove(listing);
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }

    #region Helpers

    private static async Task<IResult?> ValidateCsrf(HttpContext ctx, IAntiforgery af)
    {
        try
        {
            await af.ValidateRequestAsync(ctx);
            return null;
        }
        catch (Microsoft.AspNetCore.Antiforgery.AntiforgeryValidationException)
        {
            return Results.BadRequest(new { error = "A valid antiforgery token is required." });
        }
    }

    private static async Task<ItemResponse> BuildSingleResponse(RentifyDbContext db, LegacyListing listing, CancellationToken ct)
    {
        return (await CatalogEndpoints.BuildResponsesAsync(db, [listing], ct))[0];
    }

    #endregion

    #region Request Types

    private sealed record CreateItemRequest(
        string? Title,
        string? Description,
        decimal? Price,
        string? PricePeriod,
        int? CategoryId,
        bool? IsFeatured,
        int? OwnerId,
        List<string>? ImageUrls,
        List<int>? FeatureIds,
        int? LocationId);

    private sealed record UpdateItemRequest(
        string? Title,
        string? Description,
        decimal? Price,
        string? PricePeriod,
        int? CategoryId,
        bool? IsFeatured,
        bool? IsActive,
        List<string>? ImageUrls,
        List<int>? FeatureIds,
        int? LocationId);

    #endregion

    // ── Admin Bookings handlers ────────────────────────────────────────────

    private static async Task<IResult> GetAdminBookingsAsync(RentifyDbContext db, CancellationToken ct)
    {
        var bookings = await db.RentalBookings.AsNoTracking()
            .OrderByDescending(b => b.CreatedAt)
            .ToListAsync(ct);

        if (bookings.Count == 0) return Results.Ok(Array.Empty<AdminBookingResponse>());

        var listingIds = bookings.Select(b => b.ListingId).Distinct().ToArray();
        var renterIds  = bookings.Select(b => b.RenterId).Distinct().ToArray();

        var listings = await db.Listings.AsNoTracking()
            .Where(l => listingIds.Contains(l.Id))
            .ToDictionaryAsync(l => l.Id, ct);

        var renters = await db.Users.AsNoTracking()
            .Where(u => renterIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, ct);

        var responses = bookings.Select(b =>
        {
            listings.TryGetValue(b.ListingId, out var listing);
            renters.TryGetValue(b.RenterId, out var renter);
            return new AdminBookingResponse(
                b.Id,
                renter?.FullName ?? "Unknown",
                renter?.Email ?? "",
                listing?.Title ?? "Unknown Item",
                b.StartDate,
                b.EndDate,
                b.Status,
                b.PaymentMethod,
                b.Total,
                b.CreatedAt);
        }).ToArray();

        return Results.Ok(responses);
    }

    private static async Task<IResult> UpdateBookingStatusAsync(
        int id,
        UpdateBookingStatusRequest? request,
        HttpContext httpContext,
        IAntiforgery antiforgery,
        RentifyDbContext db,
        CancellationToken ct)
    {
        var csrfError = await ValidateCsrf(httpContext, antiforgery);
        if (csrfError is not null) return csrfError;

        var allowed = new[] { "submitted", "under_review", "ready", "active", "completed", "cancelled" };
        if (request?.Status is null || !allowed.Contains(request.Status))
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["status"] = [$"Status must be one of: {string.Join(", ", allowed)}"]
            });

        var booking = await db.RentalBookings.FindAsync([id], ct);
        if (booking is null) return Results.NotFound();

        booking.Status = request.Status;
        await db.SaveChangesAsync(ct);

        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == booking.ListingId, ct);
        var renter  = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == booking.RenterId, ct);

        return Results.Ok(new AdminBookingResponse(
            booking.Id,
            renter?.FullName ?? "Unknown",
            renter?.Email ?? "",
            listing?.Title ?? "Unknown Item",
            booking.StartDate,
            booking.EndDate,
            booking.Status,
            booking.PaymentMethod,
            booking.Total,
            booking.CreatedAt));
    }

    private sealed record AdminBookingResponse(
        int Id,
        string RenterName,
        string RenterEmail,
        string ItemTitle,
        DateOnly StartDate,
        DateOnly EndDate,
        string Status,
        string PaymentMethod,
        decimal Total,
        DateTime CreatedAt);

    private sealed record UpdateBookingStatusRequest(string? Status);

    // ── Admin Customers handlers ──────────────────────────────────────────

    private static async Task<IResult> GetAdminCustomersAsync(RentifyDbContext db, CancellationToken ct)
    {
        var users = await db.Users.AsNoTracking()
            .Where(u => u.Role == "user")
            .OrderByDescending(u => u.CreatedAt)
            .ToListAsync(ct);

        var responses = users.Select(u => new AdminCustomerResponse(
            u.Id,
            u.FullName,
            u.Email,
            u.Phone,
            u.Status,
            u.JoinedDate.ToDateTime(TimeOnly.MinValue)
        )).ToArray();

        return Results.Ok(responses);
    }

    private static async Task<IResult> UpdateCustomerStatusAsync(
        int id,
        UpdateCustomerStatusRequest? request,
        HttpContext httpContext,
        IAntiforgery antiforgery,
        RentifyDbContext db,
        CancellationToken ct)
    {
        var csrfError = await ValidateCsrf(httpContext, antiforgery);
        if (csrfError is not null) return csrfError;

        var allowed = new[] { "active", "inactive" };
        if (request?.Status is null || !allowed.Contains(request.Status))
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["status"] = ["Status must be 'active' or 'inactive'."]
            });

        var user = await db.Users.FindAsync([id], ct);
        if (user is null) return Results.NotFound();

        user.Status = request.Status;
        user.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return Results.Ok(new AdminCustomerResponse(
            user.Id, user.FullName, user.Email, user.Phone,
            user.Status, user.JoinedDate.ToDateTime(TimeOnly.MinValue)));
    }

    private sealed record AdminCustomerResponse(
        int Id,
        string Name,
        string Email,
        string? Phone,
        string Status,
        DateTime JoinedDate);

    private sealed record UpdateCustomerStatusRequest(string? Status);
}
