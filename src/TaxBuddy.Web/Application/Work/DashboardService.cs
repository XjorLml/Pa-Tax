using TaxBuddy.Web.Application.Chat;
using TaxBuddy.Web.Application.Directory;
using TaxBuddy.Web.Application.Profiles;
using TaxBuddy.Web.Application.Reviews;
using TaxBuddy.Web.Domain;

namespace TaxBuddy.Web.Application.Work;

/// <summary>The accountant dashboard's data (prototype dashData), all of it the signed-in accountant's own.</summary>
public sealed record DashboardView(
    IReadOnlyList<AccountantServiceRow> Requests,
    IReadOnlyList<AccountantServiceRow> WaitingForClient,
    IReadOnlyList<AccountantServiceRow> InProgress,
    IReadOnlyList<AccountantServiceRow> Completed,
    IReadOnlyList<ConversationSummary> ToReply,
    int Unread,
    RatingSummary Rating,
    IReadOnlyList<ReviewView> Unreplied,
    AccountantId? ProfileId,
    bool Listed,
    IReadOnlyList<ListingStep> Steps)
{
    public int Active => WaitingForClient.Count + InProgress.Count;

    public bool HasServices => Active + Completed.Count > 0;

    public int StepsDone => Steps.Count(s => s.Done);
}

/// <summary>
/// F20 (PRD R26, D38): what needs the accountant today and how their listing is doing, from existing data only. Every
/// read is for the session's account (BR15); nothing comes from the address.
/// </summary>
public sealed class DashboardService(IWorkStore work, ChatService chat, ReviewService reviews, ProfileEditorService profiles)
{
    /// <summary>The dashboard, or null for anyone but an accountant.</summary>
    /// <exception cref="DataUnavailableException">The database could not be read.</exception>
    public async Task<DashboardView?> LoadAsync(ChatViewer? viewer, string? accountName, CancellationToken cancellationToken = default)
    {
        if (!WorkService.IsAccountant(viewer))
        {
            return null;
        }

        var id = viewer!.AccountId;
        var services = await work.AccountantServicesAsync(id, cancellationToken);
        var chats = await chat.ListAsync(id, cancellationToken);
        var (form, status) = await profiles.LoadAsync(id, accountName, cancellationToken);
        var own = status is null ? ProfileReviews.Empty : await reviews.ForProfileAsync(viewer, status.Id, cancellationToken);

        // Prototype dashData's groups: "Not started" counts as in progress.
        List<AccountantServiceRow> Active(params ServiceTaskStatus[] statuses) =>
            services.Where(s => s.Phase == ServicePhase.Active && statuses.Any(x => WorkRules.Label(x) == s.StatusText)).ToList();

        return new DashboardView(
            services.Where(s => s.Phase == ServicePhase.Requested).ToList(),
            Active(ServiceTaskStatus.WaitingForClient),
            Active(ServiceTaskStatus.InProgress, ServiceTaskStatus.NotStarted),
            Active(ServiceTaskStatus.Completed),
            chats.Where(c => c.LastAt is not null && !c.LastIsMine).ToList(),
            chats.Sum(c => c.Unread),
            own.Rating,
            own.Reviews.Where(r => r.ReplyText is null).ToList(),
            status?.Id,
            status?.IsListed == true,
            form.ListingSteps());
    }
}
