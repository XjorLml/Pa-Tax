using TaxBuddy.Web.Application.Reviews;
using TaxBuddy.Web.Domain;

namespace TaxBuddy.Web.Application.Directory;

/// <summary>
/// Public directory and profile reads (PRD R01–R03, F01). Reads are open to everyone and return only listed profiles (BR01).
/// </summary>
public sealed class DirectoryService(IDirectoryStore store, IClock clock)
{
    /// <summary>
    /// Accountants a page: 12, PRD D05 (decided 2026-12-04; 6 before, a working value), so the two-column grid shows six
    /// rows. The prototype's <c>PAGE</c> matches. Change it here only.
    /// </summary>
    public const int PageSize = 12;

    /// <exception cref="DataUnavailableException">The database could not be read.</exception>
    public async Task<DirectoryResult> SearchAsync(DirectoryQuery query, CancellationToken cancellationToken = default)
    {
        var rows = await store.SearchAsync(query, PageSize, cancellationToken);
        var today = ManilaTime.Today(clock);
        var cards = rows.Rows.Select(r => ToCard(r, today)).ToList();
        var pageCount = Math.Max(1, (rows.MatchCount + PageSize - 1) / PageSize);

        return new DirectoryResult(
            query with { Page = rows.Page },
            cards,
            rows.MatchCount,
            pageCount,
            DirectoryIsEmpty: rows.MatchCount == 0 && !rows.AnyListed);
    }

    /// <summary>The listed profile for an address value; null for a malformed, unknown, deleted or incomplete profile (FT05).</summary>
    /// <exception cref="DataUnavailableException">The database could not be read.</exception>
    public async Task<AccountantProfileView?> GetProfileAsync(string? id, CancellationToken cancellationToken = default)
    {
        if (!AccountantId.TryParse(id, out var accountantId))
        {
            return null;
        }

        var profile = await store.FindListedAsync(accountantId, cancellationToken);
        return profile is null
            ? null
            : AccountantProfileView.From(profile, ManilaTime.Today(clock)) with
            {
                PictureAddress = await store.PictureAddressAsync(profile, cancellationToken),
            };
    }

    /// <summary>
    /// One listed profile's card, the same as on a directory page; null when it isn't listed. The profile editor shows it
    /// beside the form, as last saved (F05; F02 BD16).
    /// </summary>
    /// <exception cref="DataUnavailableException">The database could not be read.</exception>
    public async Task<AccountantCard?> GetCardAsync(AccountantId id, CancellationToken cancellationToken = default)
    {
        var row = await store.FindCardAsync(id, cancellationToken);
        return row is null ? null : ToCard(row, ManilaTime.Today(clock));
    }

    private static AccountantCard ToCard(CardRow r, DateOnly today) => new(
        r.Id, r.Name, r.Title, r.City, ExperienceYears.Calculate(r.ExperienceStarts, today), r.Services, r.Summary, r.PictureAddress,
        r.HighlightCount, new RatingSummary(r.ReviewCount, r.StarTotal));
}
