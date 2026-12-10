using System.Diagnostics;
using Microsoft.AspNetCore.Diagnostics;

namespace TaxBuddy.Web.Services;

/// <summary>
/// The error page's short support code (PRD R18; prototype infoPage('error'), "7F3K-21"). It is the first six
/// characters of the request's trace ID, so the page and the log line written when the error happens show the same code.
/// </summary>
public static class SupportCode
{
    public static string? For(HttpContext? context)
    {
        var trace = Activity.Current?.TraceId.ToHexString();
        var source = string.IsNullOrEmpty(trace) || trace.Trim('0').Length == 0 ? context?.TraceIdentifier : trace;
        if (string.IsNullOrEmpty(source))
        {
            return null;
        }

        var letters = new string(source.Where(char.IsAsciiLetterOrDigit).ToArray()).ToUpperInvariant();
        return letters.Length < 6 ? letters : $"{letters[..4]}-{letters[4..6]}";
    }
}

/// <summary>Logs the support code beside an unhandled error, then lets the error page draw it (SDD diagnostics).</summary>
public sealed class SupportCodeLogger(ILogger<SupportCodeLogger> logger) : IExceptionHandler
{
    private static readonly EventId ErrorShown = new(1801, "ErrorPageSupportCode");

    public ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        // The error type only, as everywhere in the logs; the exception itself is logged by the framework.
        logger.LogError(ErrorShown, "Unhandled error with support code {SupportCode} ({ErrorType})", SupportCode.For(httpContext), exception.GetType().Name);
        return ValueTask.FromResult(false);
    }
}
