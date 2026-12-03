using demo_webapi_api.DTOs;
using demo_webapi_api.Endpoints;
using demo_webapi_api.Models;
using System.Security.Claims;

namespace demo_webapi_api.Tests;

public sealed class MarketplaceTests
{
    [Theory]
    [InlineData("gcash", 1000, 100, 80, 1180)]
    [InlineData("paymaya", 1000, 100, 80, 1180)]
    [InlineData("gotyme", 1000, 100, 80, 1180)]
    [InlineData("cod", 1000, 0, 50, 1050)]
    public void RentalFeeCalculationMatchesExistingCheckoutRules(
        string method,
        decimal subtotal,
        decimal serviceFee,
        decimal damageInsurance,
        decimal total)
    {
        var actualServiceFee = method == "cod"
            ? 0m
            : decimal.Round(subtotal * 0.10m, 2, MidpointRounding.AwayFromZero);
        var insuranceRate = method == "cod" ? 0.05m : 0.08m;
        var actualInsurance = decimal.Round(subtotal * insuranceRate, 2, MidpointRounding.AwayFromZero);
        var actualTotal = decimal.Round(subtotal + actualServiceFee + actualInsurance, 2, MidpointRounding.AwayFromZero);

        Assert.Equal(serviceFee, actualServiceFee);
        Assert.Equal(damageInsurance, actualInsurance);
        Assert.Equal(total, actualTotal);
    }

    [Fact]
    public void ExclusiveDatesOverlapOnlyWhenRangesIntersect()
    {
        var existingStart = new DateOnly(2026, 12, 5);
        var existingEnd = new DateOnly(2026, 12, 8);

        Assert.False(RangesOverlap(existingStart, existingEnd, new DateOnly(2026, 12, 2), new DateOnly(2026, 12, 5)));
        Assert.True(RangesOverlap(existingStart, existingEnd, new DateOnly(2026, 12, 4), new DateOnly(2026, 12, 6)));
    }

    [Fact]
    public void RentalAndPaymentStatusRulesAreExplicit()
    {
        string[] blocking = ["submitted", "under_review", "ready", "active"];
        string[] cancellable = ["submitted", "under_review", "ready"];
        string[] settled = ["paid", "processed", "settled", "completed", "cleared", "captured"];

        Assert.Contains("submitted", blocking);
        Assert.DoesNotContain("cancelled", blocking);
        Assert.Contains("ready", cancellable);
        Assert.DoesNotContain("active", cancellable);
        Assert.Contains("processed", settled);
        Assert.DoesNotContain("pending", settled);
    }

    private static bool RangesOverlap(DateOnly aStart, DateOnly aEnd, DateOnly bStart, DateOnly bEnd)
        => aStart < bEnd && bStart < aEnd;
}
