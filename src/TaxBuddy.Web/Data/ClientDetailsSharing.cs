using Microsoft.EntityFrameworkCore;

namespace TaxBuddy.Web.Data;

/// <summary>
/// Who sees a client's details and the accountant's page for that client (PRD R25, BR14; SDD "Client details"):
/// an accountant with a service with the client, and since 2026-12-03 (the owner's choice, F17 CD09) an accountant with a
/// conversation with the client that neither side has blocked. The one place the rule is written, for the client page,
/// the chat's link to it, and the list on the client's Account.
/// </summary>
public static class ClientDetailsSharing
{
    /// <summary>The accountants (account IDs) the client's details are shared with.</summary>
    public static IQueryable<Guid> AccountantsOf(TaxBuddyDbContext db, Guid clientId) =>
        db.ServiceEngagements.Where(e => e.ClientAccountId == clientId).Select(e => e.AccountantAccountId)
            .Union(db.Conversations
                .Where(c => c.ClientAccountId == clientId && c.ClientBlockedAt == null && c.AccountantBlockedAt == null)
                .Select(c => c.AccountantAccountId));

    /// <summary>
    /// Whether the accountant may open their page for the client. Through a conversation only while the client's account
    /// exists; a deleted client's details are gone (BR06), and a service keeps its page as before.
    /// </summary>
    public static async Task<bool> SharesWithAsync(TaxBuddyDbContext db, Guid clientId, Guid accountantId, CancellationToken cancellationToken) =>
        await db.ServiceEngagements.AnyAsync(e => e.ClientAccountId == clientId && e.AccountantAccountId == accountantId, cancellationToken)
        || (await db.Conversations.AnyAsync(c => c.ClientAccountId == clientId && c.AccountantAccountId == accountantId
                && c.ClientBlockedAt == null && c.AccountantBlockedAt == null, cancellationToken)
            && await db.Users.AnyAsync(u => u.Id == clientId && u.DeletedAt == null, cancellationToken));
}
