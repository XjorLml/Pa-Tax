using System.Security.Claims;
using TaxBuddy.Web.Application.Chat;
using TaxBuddy.Web.Application.Directory;

namespace TaxBuddy.Web.Services;

/// <summary>
/// The unread-message count for the navigation (F07; prototype <c>totalUnread</c>): read once per request and shared by
/// the site bar and the phone tab bar. Zero for visitors, and when it can't be read: a count never breaks a page. On a
/// conversation's page that conversation isn't counted, since opening it marks it read (prototype: the count is worked
/// out after the open thread is cleared).
/// </summary>
public sealed class UnreadChats(ChatService chat)
{
    private Task<int>? count;

    public Task<int> CountAsync(HttpContext? context) => count ??= ReadAsync(context?.User, OpenConversation(context?.Request.Path.Value));

    /// <summary>The conversation a <c>/chats/{id}</c> address opens, if any.</summary>
    public static Guid? OpenConversation(string? path)
    {
        var parts = (path ?? "").Trim('/').Split('/');
        return parts.Length == 2 && string.Equals(parts[0], "chats", StringComparison.OrdinalIgnoreCase) && Guid.TryParse(parts[1], out var id) ? id : null;
    }

    private async Task<int> ReadAsync(ClaimsPrincipal? user, Guid? open)
    {
        if (user?.Identity?.IsAuthenticated != true || !Guid.TryParse(user.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var id))
        {
            return 0;
        }

        try
        {
            return await chat.UnreadTotalAsync(id, open);
        }
        catch (DataUnavailableException)
        {
            return 0;
        }
    }
}
