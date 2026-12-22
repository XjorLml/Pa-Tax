using Microsoft.AspNetCore.WebUtilities;

namespace TaxBuddy.Web.Services;

/// <summary>
/// The prototype's toasts after an action that ends on another page ("Signed out.", "Signed in as Maria."). A static
/// site has no page script to carry them, so the action adds <c>notice=&lt;key&gt;</c> to its redirect address, as the
/// site's other results do (<c>?saved=</c>, <c>?done=</c>), and the layout shows the matching line once
/// (<c>NoticeToast</c>). The address holds only a key, never text or personal data, and no cookie is used.
/// </summary>
public static class Notice
{
    public const string Parameter = "notice";

    public const string SignedInClient = "signed-in";
    public const string NewAccountant = "new-accountant";
    public const string NewAccountantFromChat = "new-accountant-chat";
    public const string SignedOut = "signed-out";
    public const string EmailsOn = "emails-on";
    public const string EmailsOff = "emails-off";
    public const string Agreed = "agreed";
    public const string AccountantAdded = "added";
    public const string ReportSent = "report-sent";

    /// <summary>The line for a key (prototype wording), or null for an unknown one. <paramref name="name"/> is the user's name.</summary>
    public static string? Text(string? key, string? name) => key switch
    {
        SignedInClient => string.IsNullOrWhiteSpace(name) ? "Signed in." : $"Signed in as {name}.",
        NewAccountant => "Signed in. Create your profile so clients can find you.",
        NewAccountantFromChat => "Accountants can't start chats. Create your profile so clients can find you.",
        SignedOut => "Signed out.",
        EmailsOn => "Email notifications are on.",
        EmailsOff => "Email notifications are off.",
        Agreed => "Thanks. You can carry on.",
        AccountantAdded => "Accountant added to your private list.",
        ReportSent => "Thanks. Your report was sent to the Tax Buddy team.",
        _ => null,
    };

    /// <summary>The local address with the notice added, before any fragment; an earlier notice is replaced.</summary>
    public static string Add(string address, string key)
    {
        var hash = address.IndexOf('#');
        var fragment = hash < 0 ? "" : address[hash..];
        var rest = hash < 0 ? address : address[..hash];
        var question = rest.IndexOf('?');
        var path = question < 0 ? rest : rest[..question];
        var query = QueryHelpers.ParseQuery(question < 0 ? "" : rest[question..]);
        var kept = query.Where(p => !string.Equals(p.Key, Parameter, StringComparison.OrdinalIgnoreCase))
            .SelectMany(p => p.Value.Select(v => new KeyValuePair<string, string?>(p.Key, v)))
            .Append(new KeyValuePair<string, string?>(Parameter, key));
        return QueryHelpers.AddQueryString(path, kept) + fragment;
    }
}
