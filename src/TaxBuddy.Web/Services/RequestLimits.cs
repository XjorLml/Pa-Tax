using System.Globalization;
using System.Net;
using System.Net.Sockets;
using System.Threading.RateLimiting;

namespace TaxBuddy.Web.Services;

/// <summary>How many requests one network address may make in a window (F19).</summary>
public sealed record RequestLimit(int Permits, int WindowSeconds);

/// <summary>
/// SDD abuse limits (F19): directory requests and sign-in steps are counted per network address, in this server's memory,
/// in fixed windows. One instance serves the site (STATUS G18), so the counts are the site's. The limit on sending
/// messages is per account and lives with chat (F07 CH09).
/// <para>
/// The address is the one Caddy forwards (SDD "Behind the proxy"). It is held only while its window runs, and it is never
/// stored or logged: the log line names the limit and a count.
/// </para>
/// </summary>
public sealed class RequestLimits : IDisposable
{
    public const string Section = "RateLimits";

    /// <summary>Working values (F19), for the owner to confirm. Each can be changed in the settings without a new build.</summary>
    public static readonly RequestLimit DefaultDirectory = new(Permits: 60, WindowSeconds: 60);

    public static readonly RequestLimit DefaultSignIn = new(Permits: 10, WindowSeconds: 60);

    /// <summary>The key for a request that reaches the app with no address. Such requests share one count.</summary>
    public const string UnknownClient = "unknown";

    private static readonly EventId LimitReached = new(1901, "RequestLimitReached");

    /// <summary>At most one log line a minute for each limit, however many requests are refused.</summary>
    private const long LogEveryMilliseconds = 60_000;

    private readonly ILogger<RequestLimits> logger;
    private readonly PartitionedRateLimiter<string> directory;
    private readonly PartitionedRateLimiter<string> signIn;
    private readonly RefusalCount directoryRefusals = new("directory");
    private readonly RefusalCount signInRefusals = new("sign-in");

    public RequestLimits(IConfiguration configuration, ILogger<RequestLimits> logger)
    {
        this.logger = logger;
        Directory = Read(configuration, "Directory", DefaultDirectory);
        SignIn = Read(configuration, "SignIn", DefaultSignIn);
        directory = Create(Directory);
        signIn = Create(SignIn);
    }

    public RequestLimit Directory { get; }

    public RequestLimit SignIn { get; }

    /// <summary>
    /// False when this request's address has used up its directory requests for the window. The response then carries
    /// Retry-After, and the page shows a request to wait instead of searching.
    /// </summary>
    public bool AllowsDirectory(HttpContext? context) =>
        context is null || Allows(directory, directoryRefusals, ClientKey(context.Connection.RemoteIpAddress), context);

    /// <summary>
    /// False when this request's address has used up <paramref name="step"/> of sign-in for the window. Each step has its
    /// own count, so one whole sign-in uses one of each.
    /// </summary>
    public bool AllowsSignIn(HttpContext context, SignInStep step) =>
        Allows(signIn, signInRefusals, step + ":" + ClientKey(context.Connection.RemoteIpAddress), context);

    /// <summary>
    /// What a request is counted under: its IPv4 address, or the /64 network of its IPv6 address, because one subscriber
    /// usually holds a whole /64 and could otherwise use a new address for every request.
    /// </summary>
    public static string ClientKey(IPAddress? address)
    {
        if (address is null)
        {
            return UnknownClient;
        }

        if (address.IsIPv4MappedToIPv6)
        {
            address = address.MapToIPv4();
        }

        if (address.AddressFamily != AddressFamily.InterNetworkV6)
        {
            return address.ToString();
        }

        var bytes = address.GetAddressBytes();
        Array.Clear(bytes, 8, 8);
        return new IPAddress(bytes) + "/64";
    }

    public void Dispose()
    {
        directory.Dispose();
        signIn.Dispose();
    }

    private bool Allows(PartitionedRateLimiter<string> limiter, RefusalCount refusals, string key, HttpContext context)
    {
        using var lease = limiter.AttemptAcquire(key);
        if (lease.IsAcquired)
        {
            return true;
        }

        if (!context.Response.HasStarted && lease.TryGetMetadata(MetadataName.RetryAfter, out var wait))
        {
            var seconds = Math.Max(1, (int)Math.Ceiling(wait.TotalSeconds));
            context.Response.Headers.RetryAfter = seconds.ToString(CultureInfo.InvariantCulture);
        }

        if (refusals.Add() is { } refused)
        {
            // SDD diagnostics: the limit and a count only, never the address.
            logger.LogWarning(LimitReached, "Request limit reached: {Limit}; {Refused} refused since the last line", refusals.Name, refused);
        }

        return false;
    }

    private static PartitionedRateLimiter<string> Create(RequestLimit limit) =>
        PartitionedRateLimiter.Create<string, string>(key => RateLimitPartition.GetFixedWindowLimiter(key, _ =>
            new FixedWindowRateLimiterOptions
            {
                PermitLimit = limit.Permits,
                Window = TimeSpan.FromSeconds(limit.WindowSeconds),
                QueueLimit = 0, // a refused request is answered at once, never held
            }));

    private static RequestLimit Read(IConfiguration configuration, string name, RequestLimit fallback) =>
        new(Number(configuration, $"{Section}:{name}:Permits", fallback.Permits),
            Number(configuration, $"{Section}:{name}:WindowSeconds", fallback.WindowSeconds));

    private static int Number(IConfiguration configuration, string key, int fallback)
    {
        if (configuration[key] is not { Length: > 0 } text)
        {
            return fallback;
        }

        return int.TryParse(text, NumberStyles.None, CultureInfo.InvariantCulture, out var value) && value >= 1
            ? value
            : throw new InvalidOperationException($"{key} must be a whole number of 1 or more; it is '{text}'.");
    }

    /// <summary>Counts refusals between log lines, so a flood of refused requests writes one line a minute.</summary>
    private sealed class RefusalCount(string name)
    {
        private long refused;
        private long nextLineAt;

        public string Name => name;

        /// <summary>Counts one refusal. Returns the number since the last line when a line is due, otherwise null.</summary>
        public long? Add()
        {
            Interlocked.Increment(ref refused);
            var now = Environment.TickCount64;
            var due = Interlocked.Read(ref nextLineAt);
            if (now < due || Interlocked.CompareExchange(ref nextLineAt, now + LogEveryMilliseconds, due) != due)
            {
                return null;
            }

            return Interlocked.Exchange(ref refused, 0);
        }
    }
}

/// <summary>The three requests of one sign-in, each counted on its own (F19).</summary>
public enum SignInStep
{
    /// <summary>"Continue with Google": the post that sends the browser to the provider.</summary>
    Start,

    /// <summary>The provider's own return address, where the site exchanges the code with the provider.</summary>
    ProviderReturn,

    /// <summary>The site's callback, which signs the person in or sends them to registration.</summary>
    Callback,
}
