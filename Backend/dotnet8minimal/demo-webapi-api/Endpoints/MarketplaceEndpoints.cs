using System.IdentityModel.Tokens.Jwt;
using System.Data;
using demo_webapi_api.Data;
using demo_webapi_api.DTOs;
using demo_webapi_api.Models;
using Microsoft.EntityFrameworkCore;

namespace demo_webapi_api.Endpoints;

public static class MarketplaceEndpoints
{
    private static readonly string[] BlockedStatuses = ["submitted", "under_review", "ready", "active"];
    private static readonly HashSet<string> PaymentMethods = new(StringComparer.OrdinalIgnoreCase)
        { "gcash", "paymaya", "gotyme", "cod" };
    private static readonly HashSet<string> RevenueStatuses = new(StringComparer.OrdinalIgnoreCase)
        { "paid", "processed", "settled", "completed", "cleared", "captured" };

    public static void MapMarketplaceEndpoints(this IEndpointRouteBuilder routes)
    {
        var listings = routes.MapGroup("/api/listings").WithTags("Listings");
        listings.MapGet("/", GetListings)
            .WithSummary("Browse rental listings")
            .WithDescription("Searches by category, keyword, and linked city/state location.")
            .Produces<List<ListingResponse>>(200);
        listings.MapGet("/{id:int}", GetListing)
            .WithSummary("Get listing details")
            .Produces<ListingResponse>(200)
            .Produces(404);
        listings.MapPost("/", CreateListing)
            .RequireAuthorization("UserOrAdmin")
            .WithSummary("Create a rental listing")
            .Produces<ListingResponse>(201)
            .Produces(401);
        listings.MapPut("/{id:int}", UpdateListing)
            .RequireAuthorization("UserOrAdmin")
            .WithSummary("Update a rental listing")
            .Produces<ListingResponse>(200)
            .Produces(403)
            .Produces(404);
        listings.MapDelete("/{id:int}", DeleteListing)
            .RequireAuthorization("UserOrAdmin")
            .WithSummary("Delete a rental listing")
            .Produces(204)
            .Produces(403)
            .Produces(404);

        var favorites = routes.MapGroup("/api/favorites")
            .RequireAuthorization("UserOrAdmin")
            .WithTags("Favorites");
        favorites.MapGet("/", GetFavorites)
            .WithSummary("Get current user's favorite listings")
            .Produces<List<ListingResponse>>(200);
        favorites.MapPost("/{listingId:int}", AddFavorite)
            .WithSummary("Save a favorite listing")
            .Produces(204)
            .Produces(404);
        favorites.MapDelete("/{listingId:int}", RemoveFavorite)
            .WithSummary("Remove a favorite listing")
            .Produces(204);

        var rentals = routes.MapGroup("/api/rentals")
            .RequireAuthorization("UserOrAdmin")
            .WithTags("Rentals");
        rentals.MapGet("/my", GetMyRentals)
            .WithSummary("Get current user's rentals")
            .Produces<List<RentalResponse>>(200);
        rentals.MapPost("/", CreateRental)
            .WithSummary("Submit an atomic cart checkout")
            .WithDescription("Calculates prices and fees from SQL listings and creates pending payment records.")
            .Produces<List<RentalResponse>>(201)
            .Produces(400)
            .Produces(409);
        rentals.MapPost("/{id:int}/cancel", CancelRental)
            .WithSummary("Cancel an eligible rental")
            .Produces<RentalResponse>(200)
            .Produces(400)
            .Produces(403)
            .Produces(404);

        routes.MapGet("/api/admin/dashboard", AdminDashboard)
            .RequireAuthorization("AdminOnly")
            .WithTags("Administration")
            .WithSummary("Get real admin metrics")
            .Produces<object>(200)
            .Produces(403);
    }

    private static int? UserId(System.Security.Claims.ClaimsPrincipal principal)
        => int.TryParse(principal.FindFirst(JwtRegisteredClaimNames.Sub)?.Value, out var id) ? id : null;

    private static async Task<IResult> GetListings(
        string? category,
        string? search,
        string? location,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var query = db.Listings.AsNoTracking().Where(listing => listing.IsActive);
        if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(listing => db.Categories.Any(candidate =>
                candidate.Id == listing.CategoryId
                && candidate.Slug.ToLower() == category.Trim().ToLower()));
        }
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(listing =>
                listing.Title.ToLower().Contains(term)
                || (listing.Description != null && listing.Description.ToLower().Contains(term)));
        }
        if (!string.IsNullOrWhiteSpace(location))
        {
            var term = location.Trim().ToLower();
            query = query.Where(listing => db.ListingLocations
                .Where(link => link.ListingId == listing.Id)
                .Join(db.Locations, link => link.LocationId, linked => linked.Id, (_, linked) => linked)
                .Any(linked => (linked.City + " " + (linked.State ?? "")).ToLower().Contains(term)));
        }

        var listings = await query.OrderByDescending(listing => listing.IsFeatured).ThenBy(listing => listing.Title).ToListAsync(cancellationToken);
        var listingIds = listings.Select(listing => listing.Id).ToList();
        var categories = await db.Categories.AsNoTracking().ToDictionaryAsync(category => category.Id, cancellationToken);
        var images = await db.ListingImages.AsNoTracking()
            .Where(image => listingIds.Contains(image.ListingId))
            .OrderByDescending(image => image.IsPrimary).ThenBy(image => image.SortOrder)
            .ToListAsync(cancellationToken);
        var locations = await db.ListingLocations.AsNoTracking()
            .Where(link => listingIds.Contains(link.ListingId))
            .Join(db.Locations.AsNoTracking(), link => link.LocationId, location => location.Id,
                (link, location) => new { link.ListingId, location.City, location.State })
            .ToListAsync(cancellationToken);

        var responses = listings.Select(listing =>
        {
            categories.TryGetValue(listing.CategoryId ?? 0, out var categoryEntity);
            var listingImages = images.Where(image => image.ListingId == listing.Id).Select(image => image.ImageUrl).ToList();
            var listingLocation = locations.FirstOrDefault(location => location.ListingId == listing.Id);
            var locationText = listingLocation is null
                ? null
                : string.Join(", ", new[] { listingLocation.City, listingLocation.State }.Where(value => !string.IsNullOrWhiteSpace(value)));
            return new ListingResponse
            {
                Id = listing.Id,
                Title = listing.Title,
                Description = listing.Description,
                Category = categoryEntity?.Slug ?? "other",
                Price = listing.Price,
                PricePeriod = listing.PricePeriod,
                Image = listingImages.FirstOrDefault(),
                Images = listingImages,
                Location = locationText,
                Available = listing.IsActive
            };
        }).ToList();
        return Results.Ok(responses);
    }

    private static async Task<IResult> GetListing(int id, AppDbContext db, CancellationToken cancellationToken)
    {
        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (listing is null) return Results.NotFound();
        var category = listing.CategoryId is null ? null : await db.Categories.AsNoTracking().FirstOrDefaultAsync(candidate => candidate.Id == listing.CategoryId, cancellationToken);
        var images = await db.ListingImages.AsNoTracking().Where(image => image.ListingId == id).OrderByDescending(image => image.IsPrimary).ThenBy(image => image.SortOrder).Select(image => image.ImageUrl).ToListAsync(cancellationToken);
        var location = await db.ListingLocations.AsNoTracking()
            .Where(link => link.ListingId == id)
            .Join(db.Locations.AsNoTracking(), link => link.LocationId, linked => linked.Id,
                (_, linked) => string.Join(", ", new[] { linked.City, linked.State }.Where(value => !string.IsNullOrWhiteSpace(value))))
            .FirstOrDefaultAsync(cancellationToken);
        return Results.Ok(new ListingResponse
        {
            Id = listing.Id,
            Title = listing.Title,
            Description = listing.Description,
            Category = category?.Slug ?? "other",
            Price = listing.Price,
            PricePeriod = listing.PricePeriod,
            Image = images.FirstOrDefault(),
            Images = images,
            Location = location,
            Available = listing.IsActive
        });
    }

    private static async Task<IResult> CreateListing(
        ListingRequest request,
        System.Security.Claims.ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var userId = UserId(principal);
        if (userId is null) return Results.Unauthorized();
        var listing = new Listing
        {
            OwnerUserId = userId,
            Title = request.Title.Trim(),
            Description = request.Description?.Trim(),
            Price = decimal.Round(request.Price, 2, MidpointRounding.AwayFromZero),
            PricePeriod = request.PricePeriod,
            CategoryId = request.CategoryId,
            IsActive = true
        };
        db.Listings.Add(listing);
        await db.SaveChangesAsync(cancellationToken);
        return await GetListing(listing.Id, db, cancellationToken);
    }

    private static async Task<IResult> UpdateListing(
        int id,
        ListingRequest request,
        System.Security.Claims.ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var userId = UserId(principal);
        var listing = await db.Listings.FirstOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (listing is null) return Results.NotFound();
        if (listing.OwnerUserId != userId && principal.FindFirst("role")?.Value != "Admin")
            return Results.Forbid();

        listing.Title = request.Title.Trim();
        listing.Description = request.Description?.Trim();
        listing.Price = decimal.Round(request.Price, 2, MidpointRounding.AwayFromZero);
        listing.PricePeriod = request.PricePeriod;
        listing.CategoryId = request.CategoryId;
        listing.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(cancellationToken);
        return await GetListing(id, db, cancellationToken);
    }

    private static async Task<IResult> DeleteListing(
        int id,
        System.Security.Claims.ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var userId = UserId(principal);
        var listing = await db.Listings.FirstOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (listing is null) return Results.NotFound();
        if (listing.OwnerUserId != userId && principal.FindFirst("role")?.Value != "Admin")
            return Results.Forbid();
        listing.IsActive = false;
        listing.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(cancellationToken);
        return Results.NoContent();
    }

    private static async Task<IResult> GetFavorites(
        System.Security.Claims.ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var userId = UserId(principal);
        if (userId is null) return Results.Unauthorized();
        var listingIds = await db.Favorites.AsNoTracking()
            .Where(favorite => favorite.UserId == userId)
            .Select(favorite => favorite.ListingId)
            .ToListAsync(cancellationToken);
        if (listingIds.Count == 0) return Results.Ok(new List<ListingResponse>());

        var listings = await db.Listings.AsNoTracking()
            .Where(listing => listingIds.Contains(listing.Id) && listing.IsActive)
            .ToListAsync(cancellationToken);
        var responses = new List<ListingResponse>();
        foreach (var listing in listings)
        {
            var get = await GetListing(listing.Id, db, cancellationToken);
            if (get is IValueHttpResult value && value.Value is ListingResponse listingResponse)
                responses.Add(listingResponse);
        }
        return Results.Ok(responses);
    }

    private static async Task<IResult> AddFavorite(
        int listingId,
        System.Security.Claims.ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var userId = UserId(principal);
        if (userId is null) return Results.Unauthorized();
        if (!await db.Listings.AsNoTracking().AnyAsync(listing =>
            listing.Id == listingId && listing.IsActive, cancellationToken))
            return Results.NotFound();

        if (!await db.Favorites.AsNoTracking().AnyAsync(favorite =>
            favorite.UserId == userId && favorite.ListingId == listingId, cancellationToken))
        {
            db.Favorites.Add(new Favorite
            {
                UserId = userId.Value,
                ListingId = listingId,
                CreatedAt = DateTime.UtcNow
            });
            await db.SaveChangesAsync(cancellationToken);
        }
        return Results.NoContent();
    }

    private static async Task<IResult> RemoveFavorite(
        int listingId,
        System.Security.Claims.ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var userId = UserId(principal);
        if (userId is null) return Results.Unauthorized();
        var favorite = await db.Favorites.FirstOrDefaultAsync(candidate =>
            candidate.UserId == userId && candidate.ListingId == listingId, cancellationToken);
        if (favorite is not null)
        {
            db.Favorites.Remove(favorite);
            await db.SaveChangesAsync(cancellationToken);
        }
        return Results.NoContent();
    }

    private static async Task<IResult> GetMyRentals(
        System.Security.Claims.ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var userId = UserId(principal);
        if (userId is null) return Results.Unauthorized();

        var bookings = await db.RentalBookings.AsNoTracking()
            .Where(booking => booking.RenterId == userId)
            .OrderByDescending(booking => booking.CreatedAt)
            .ToListAsync(cancellationToken);
        var listingIds = bookings.Select(booking => booking.ListingId).Distinct().ToList();
        var listings = await db.Listings.AsNoTracking().Where(listing => listingIds.Contains(listing.Id))
            .ToDictionaryAsync(listing => listing.Id, cancellationToken);
        var images = await db.ListingImages.AsNoTracking()
            .Where(image => listingIds.Contains(image.ListingId))
            .OrderByDescending(image => image.IsPrimary).ThenBy(image => image.SortOrder)
            .ToListAsync(cancellationToken);

        var responses = bookings.Select(booking =>
        {
            listings.TryGetValue(booking.ListingId, out var listing);
            var image = images.FirstOrDefault(candidate => candidate.ListingId == booking.ListingId)?.ImageUrl;
            return new RentalResponse
            {
                Id = booking.Id,
                ItemId = booking.ListingId,
                Title = listing?.Title ?? "Listing",
                Image = image,
                StartDate = booking.StartDate,
                EndDate = booking.EndDate,
                Status = booking.Status,
                PaymentMethod = booking.PaymentMethod,
                Subtotal = booking.Subtotal,
                ServiceFee = booking.ServiceFee,
                DamageInsurance = booking.DamageInsurance,
                Total = booking.Total
            };
        }).ToList();
        return Results.Ok(responses);
    }

    private static async Task<IResult> CreateRental(
        CreateRentalRequest request,
        System.Security.Claims.ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var userId = UserId(principal);
        if (userId is null) return Results.Unauthorized();
        var paymentMethod = request.PaymentMethod.Trim().ToLowerInvariant();
        if (!PaymentMethods.Contains(paymentMethod))
            return Results.BadRequest(new { message = "Unsupported payment method." });
        if (request.Items.Count == 0)
            return Results.BadRequest(new { message = "Add at least one rental item." });
        if (request.Items.Select(item => item.ItemId).Distinct().Count() != request.Items.Count)
            return Results.BadRequest(new { message = "An item may only appear once." });

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        if (request.Items.Any(item =>
            item.StartDate < today || item.EndDate <= item.StartDate))
            return Results.BadRequest(new { message = "Rental dates must start today or later and end after they start." });

        await using var transaction = db.Database.IsRelational()
            ? await db.Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken)
            : null;

        var listingIds = request.Items.Select(item => item.ItemId).ToArray();
        var listings = await db.Listings.AsNoTracking()
            .Where(listing => listingIds.Contains(listing.Id) && listing.IsActive)
            .ToDictionaryAsync(listing => listing.Id, cancellationToken);
        if (listings.Count != listingIds.Length)
            return Results.BadRequest(new { message = "One or more listings are unavailable." });

        var earliest = request.Items.Min(item => item.StartDate);
        var latest = request.Items.Max(item => item.EndDate);
        var overlapping = await db.RentalBookings.AsNoTracking()
            .Where(booking =>
                listingIds.Contains(booking.ListingId)
                && BlockedStatuses.Contains(booking.Status)
                && booking.StartDate < latest
                && earliest < booking.EndDate)
            .ToListAsync(cancellationToken);
        if (request.Items.Any(item => overlapping.Any(booking =>
            booking.ListingId == item.ItemId
            && booking.StartDate < item.EndDate
            && item.StartDate < booking.EndDate)))
            return Results.Conflict(new { message = "One or more items are unavailable for those dates." });

        var bookings = new List<RentalBooking>();
        var payments = new List<RentalPayment>();
        foreach (var item in request.Items)
        {
            var listing = listings[item.ItemId];
            var days = item.EndDate.DayNumber - item.StartDate.DayNumber;
            var subtotal = decimal.Round(listing.Price * days, 2, MidpointRounding.AwayFromZero);
            var serviceFee = paymentMethod == "cod"
                ? 0m
                : decimal.Round(subtotal * 0.10m, 2, MidpointRounding.AwayFromZero);
            var insuranceRate = paymentMethod == "cod" ? 0.05m : 0.08m;
            var damageInsurance = decimal.Round(subtotal * insuranceRate, 2, MidpointRounding.AwayFromZero);
            var total = decimal.Round(subtotal + serviceFee + damageInsurance, 2, MidpointRounding.AwayFromZero);
            var booking = new RentalBooking
            {
                RenterId = userId.Value,
                ListingId = item.ItemId,
                StartDate = item.StartDate,
                EndDate = item.EndDate,
                Status = "submitted",
                PaymentMethod = paymentMethod,
                Subtotal = subtotal,
                ServiceFee = serviceFee,
                DamageInsurance = damageInsurance,
                Total = total,
                CreatedAt = DateTime.UtcNow
            };
            bookings.Add(booking);
        }
        db.RentalBookings.AddRange(bookings);
        await db.SaveChangesAsync(cancellationToken);

        foreach (var booking in bookings)
        {
            payments.Add(new RentalPayment
            {
                RentalOrderId = booking.Id,
                Amount = booking.Total,
                PaymentMethod = booking.PaymentMethod,
                Status = "pending"
            });
        }
        db.RentalPayments.AddRange(payments);
        await db.SaveChangesAsync(cancellationToken);
        if (transaction is not null)
            await transaction.CommitAsync(cancellationToken);

        var response = new List<RentalResponse>();
        foreach (var booking in bookings)
        {
            var listing = listings[booking.ListingId];
            var image = await db.ListingImages.AsNoTracking()
                .Where(candidate => candidate.ListingId == booking.ListingId)
                .OrderByDescending(candidate => candidate.IsPrimary).ThenBy(candidate => candidate.SortOrder)
                .Select(candidate => candidate.ImageUrl)
                .FirstOrDefaultAsync(cancellationToken);
            response.Add(new RentalResponse
            {
                Id = booking.Id,
                ItemId = booking.ListingId,
                Title = listing.Title,
                Image = image,
                StartDate = booking.StartDate,
                EndDate = booking.EndDate,
                Status = booking.Status,
                PaymentMethod = booking.PaymentMethod,
                Subtotal = booking.Subtotal,
                ServiceFee = booking.ServiceFee,
                DamageInsurance = booking.DamageInsurance,
                Total = booking.Total
            });
        }
        return Results.Created("/api/rentals/my", response);
    }

    private static async Task<IResult> CancelRental(
        int id,
        System.Security.Claims.ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var userId = UserId(principal);
        if (userId is null) return Results.Unauthorized();
        var booking = await db.RentalBookings.FirstOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (booking is null) return Results.NotFound();
        if (booking.RenterId != userId) return Results.Forbid();
        if (!new[] { "submitted", "under_review", "ready" }.Contains(booking.Status, StringComparer.OrdinalIgnoreCase))
            return Results.BadRequest(new { message = "This rental can no longer be cancelled." });

        booking.Status = "cancelled";
        await db.SaveChangesAsync(cancellationToken);
        return await GetMyRental(id, db, cancellationToken);
    }

    private static async Task<IResult> GetMyRental(int id, AppDbContext db, CancellationToken cancellationToken)
    {
        var booking = await db.RentalBookings.AsNoTracking().FirstOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (booking is null) return Results.NotFound();
        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(candidate => candidate.Id == booking.ListingId, cancellationToken);
        var image = await db.ListingImages.AsNoTracking()
            .Where(candidate => candidate.ListingId == booking.ListingId)
            .OrderByDescending(candidate => candidate.IsPrimary).ThenBy(candidate => candidate.SortOrder)
            .Select(candidate => candidate.ImageUrl).FirstOrDefaultAsync(cancellationToken);
        return Results.Ok(new RentalResponse
        {
            Id = booking.Id,
            ItemId = booking.ListingId,
            Title = listing?.Title ?? "Listing",
            Image = image,
            StartDate = booking.StartDate,
            EndDate = booking.EndDate,
            Status = booking.Status,
            PaymentMethod = booking.PaymentMethod,
            Subtotal = booking.Subtotal,
            ServiceFee = booking.ServiceFee,
            DamageInsurance = booking.DamageInsurance,
            Total = booking.Total
        });
    }

    private static async Task<IResult> AdminDashboard(AppDbContext db, CancellationToken cancellationToken)
    {
        var totalUsers = await db.Users.CountAsync(cancellationToken);
        var totalListings = await db.Listings.CountAsync(listing => listing.IsActive, cancellationToken);
        var activeRentals = await db.RentalBookings.CountAsync(booking =>
            booking.Status.ToLower() == "active", cancellationToken);
        var revenue = await db.RentalPayments.AsNoTracking()
            .Where(payment => RevenueStatuses.Contains(payment.Status))
            .SumAsync(payment => (decimal?)payment.Amount, cancellationToken) ?? 0m;
        return Results.Ok(new
        {
            totalUsers,
            totalListings,
            activeRentals,
            totalRevenue = decimal.Round(revenue, 2, MidpointRounding.AwayFromZero)
        });
    }
}
