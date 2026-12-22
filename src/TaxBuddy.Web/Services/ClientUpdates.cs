using TaxBuddy.Web.Application.Chat;
using TaxBuddy.Web.Application.Directory;
using TaxBuddy.Web.Application.Work;
using TaxBuddy.Web.Components.Chat;

namespace TaxBuddy.Web.Services;

/// <summary>
/// How many of a client's services changed since the client last opened them (F21, PRD R27), for the count beside
/// "My accountants". Read once per request, like <see cref="UnreadChats"/>: zero for visitors and accountants, and when
/// it can't be read, so a count never breaks a page. On a service's page that service isn't counted, since opening it
/// marks it seen.
/// </summary>
public sealed class ClientUpdates(WorkService work)
{
    private Task<int>? count;

    public Task<int> CountAsync(HttpContext? context) => count ??= ReadAsync(ChatDisplay.ViewerOf(context?.User), OpenService(context?.Request.Path.Value));

    /// <summary>The service a <c>/work/{id}</c> address opens, if any.</summary>
    public static Guid? OpenService(string? path)
    {
        var parts = (path ?? "").Trim('/').Split('/');
        return parts.Length == 2 && string.Equals(parts[0], "work", StringComparison.OrdinalIgnoreCase) && Guid.TryParse(parts[1], out var id) ? id : null;
    }

    private async Task<int> ReadAsync(ChatViewer? viewer, Guid? open)
    {
        if (!WorkService.IsClient(viewer))
        {
            return 0;
        }

        try
        {
            return await work.ClientUpdateCountAsync(viewer!, open);
        }
        catch (DataUnavailableException)
        {
            return 0;
        }
    }
}
