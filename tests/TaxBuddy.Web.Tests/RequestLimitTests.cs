using System.Net;
using TaxBuddy.TestSupport;
using TaxBuddy.Web.Account;
using TaxBuddy.Web.Services;
using TaxBuddy.Web.Tests.Support;
using static TaxBuddy.Web.Tests.Support.FormPosts;

namespace TaxBuddy.Web.Tests;

/// <summary>
/// F19 request limits (RL01–RL10; SDD abuse limits) through the whole app. Each test starts its own site with small limits
/// and the container's forwarded-headers setting, and names its client's address in X-Forwarded-For, as Caddy does.
/// Without a database an allowed directory request answers 503 (FT06), so 429 shows the search never ran.
/// </summary>
public sealed class RequestLimitTests
{
    private const string Unreachable = TaxBuddyAppFactory.UnreachableDatabase;

    [Fact]
    public async Task A_refused_directory_request_never_reaches_the_database_and_logs_no_address()
    {
        await using var site = Site(Unreachable, ("RateLimits:Directory:Permits", "1"));
        var client = ClientFrom(site, "203.0.113.20");

        var searched = await client.GetAsync("/");
        var refused = new List<HttpResponseMessage>();
        for (var i = 0; i < 3; i++)
        {
            refused.Add(await client.GetAsync("/?q=tax"));
        }

        Assert.Equal(HttpStatusCode.ServiceUnavailable, searched.StatusCode);
        Assert.All(refused, response => Assert.Equal(HttpStatusCode.TooManyRequests, response.StatusCode));
        Assert.All(refused, response => Assert.InRange(response.Headers.RetryAfter!.Delta!.Value.TotalSeconds, 1, 60));
        var html = await refused[0].ReadHtmlAsync();
        Assert.Contains("<h2>You're searching quickly</h2>", html);
        Assert.Contains("<p>Wait a moment and try again.</p>", html);
        Assert.Contains("""<a class="btn btn-primary" href="/?q=tax">Try again</a>""", html);
        Assert.Contains("""value="tax" """.Trim(), html); // the search box keeps what was typed
        Assert.DoesNotContain("We couldn't load the accountants", html);

        var logs = site.Logs.Messages.ToList();
        Assert.Single(logs, line => line.Contains("Directory data unavailable")); // one search, for the one allowed request
        Assert.Single(logs, line => line.Contains("Request limit reached: directory")); // one line for three refusals
        Assert.DoesNotContain(logs, line => line.Contains("203.0.113"));
    }

    [Fact]
    public async Task Another_address_and_other_pages_are_not_affected()
    {
        await using var site = Site(Unreachable, ("RateLimits:Directory:Permits", "1"));
        var client = ClientFrom(site, "203.0.113.25");
        await client.GetAsync("/");

        Assert.Equal(HttpStatusCode.TooManyRequests, (await client.GetAsync("/")).StatusCode);
        Assert.Equal(HttpStatusCode.ServiceUnavailable, (await ClientFrom(site, "203.0.113.26").GetAsync("/")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/about")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/signin")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync(DeploymentSetup.HealthPath)).StatusCode);
    }

    [Fact]
    public async Task When_the_window_ends_the_address_can_search_again()
    {
        await using var site = Site(Unreachable, ("RateLimits:Directory:Permits", "1"), ("RateLimits:Directory:WindowSeconds", "2"));
        var client = ClientFrom(site, "203.0.113.30");
        await client.GetAsync("/");
        var refused = await client.GetAsync("/");
        Assert.Equal(HttpStatusCode.TooManyRequests, refused.StatusCode);
        Assert.InRange(refused.Headers.RetryAfter!.Delta!.Value.TotalSeconds, 1, 2);

        // Refused requests use nothing up, so asking again while waiting doesn't make the wait longer.
        var deadline = DateTime.UtcNow.AddSeconds(15);
        var status = HttpStatusCode.TooManyRequests;
        while (status == HttpStatusCode.TooManyRequests && DateTime.UtcNow < deadline)
        {
            await Task.Delay(250);
            status = (await client.GetAsync("/")).StatusCode;
        }

        Assert.Equal(HttpStatusCode.ServiceUnavailable, status);
    }

    [Fact]
    public async Task Addresses_in_one_IPv6_network_share_a_count()
    {
        await using var site = Site(Unreachable, ("RateLimits:Directory:Permits", "1"));

        Assert.Equal(HttpStatusCode.ServiceUnavailable, (await ClientFrom(site, "2001:db8:1:2::1").GetAsync("/")).StatusCode);
        Assert.Equal(HttpStatusCode.TooManyRequests, (await ClientFrom(site, "2001:db8:1:2:ffff:0:0:9").GetAsync("/")).StatusCode);
        Assert.Equal(HttpStatusCode.ServiceUnavailable, (await ClientFrom(site, "2001:db8:1:3::1").GetAsync("/")).StatusCode);
    }

    [Fact]
    public async Task Requests_that_arrive_with_no_address_share_one_count()
    {
        // No forwarded headers: the in-memory host gives a request no address, as a server on a Unix socket would.
        await using var site = new TaxBuddyAppFactory(Unreachable,
            settings: new Dictionary<string, string> { ["RateLimits:Directory:Permits"] = "2" });

        Assert.Equal(HttpStatusCode.ServiceUnavailable, (await site.CreateHttpsClient().GetAsync("/")).StatusCode);
        Assert.Equal(HttpStatusCode.ServiceUnavailable, (await site.CreateHttpsClient().GetAsync("/")).StatusCode);
        Assert.Equal(HttpStatusCode.TooManyRequests, (await site.CreateHttpsClient().GetAsync("/")).StatusCode);
    }

    [Fact]
    public async Task Continue_with_Google_past_the_limit_returns_to_the_sign_in_page_with_a_request_to_wait()
    {
        await using var site = Site(Unreachable, ("RateLimits:SignIn:Permits", "2"));
        var client = ClientFrom(site, "203.0.113.40");
        var token = Token(await client.GetHtmlAsync("/signin"));

        for (var i = 0; i < 2; i++)
        {
            Assert.StartsWith("https://accounts.google.com/", (await StartAsync(client, token, "/chats")).Headers.Location!.AbsoluteUri);
        }

        var refused = await StartAsync(client, token, "/chats");
        Assert.Equal(HttpStatusCode.Redirect, refused.StatusCode);
        Assert.Equal(AccountEndpoints.SignInPageAddress("/chats", AccountEndpoints.WaitError), Target(refused));

        var page = await client.GetHtmlAsync(Target(refused)!);
        Assert.Matches("""<div class="banner warn inline" role="alert"><svg[\s\S]*?</svg>\s*<div>Too many sign-in attempts\. Wait a moment and try again\.</div></div>""", page);
        Assert.DoesNotContain("We couldn't sign you in", page);
        Assert.Contains("Continue with Google", page);
        Assert.Contains("""name="returnUrl" value="/chats" """.Trim(), page); // the next try still returns to the starting page

        // An off-site return address goes home, as everywhere (GS07), and another address still reaches Google.
        Assert.Equal(AccountEndpoints.SignInPageAddress("/", AccountEndpoints.WaitError), Target(await StartAsync(client, token, "https://example.test/x")));
        var other = ClientFrom(site, "203.0.113.41");
        var started = await StartAsync(other, Token(await other.GetHtmlAsync("/signin")), "/chats");
        Assert.StartsWith("https://accounts.google.com/", started.Headers.Location!.AbsoluteUri);
        Assert.DoesNotContain(site.Logs.Messages, line => line.Contains("203.0.113"));
    }

    [Fact]
    public async Task The_providers_return_address_is_limited_before_the_provider_is_asked()
    {
        await using var site = Site(Unreachable, withMicrosoft: true, ("RateLimits:SignIn:Permits", "2"));
        var client = ClientFrom(site, "203.0.113.50");
        var failed = AccountEndpoints.SignInPageAddress("/", AccountEndpoints.FailedError);
        var wait = AccountEndpoints.SignInPageAddress("/", AccountEndpoints.WaitError);

        // A made-up state value: the handler refuses it and shows the sign-in failure (GS04).
        Assert.Equal(failed, Target(await client.GetAsync("/signin-google?code=x&state=y")));
        Assert.Equal(failed, Target(await client.GetAsync("/signin-google?code=x&state=y")));

        // Past the limit the handler isn't reached, in any letter case, and archived Microsoft's address counts with it.
        Assert.Equal(wait, Target(await client.GetAsync("/signin-google?code=x&state=y")));
        Assert.Equal(wait, Target(await client.GetAsync("/SignIn-Google?code=x&state=y")));
        Assert.Equal(wait, Target(await client.GetAsync("/signin-microsoft?code=x&state=y")));
        Assert.Equal(2, site.Logs.Messages.Count(line => line.Contains("External sign-in failed:")));
    }

    [Fact]
    public async Task One_whole_sign_in_uses_one_of_each_step_and_a_second_of_any_step_is_refused()
    {
        await using var site = Site(Unreachable, ("RateLimits:SignIn:Permits", "1"));
        var client = ClientFrom(site, "203.0.113.60");
        var token = Token(await client.GetHtmlAsync("/signin"));
        var callback = AccountEndpoints.CallbackPath + "?returnUrl=%2Fterms";

        Assert.StartsWith("https://accounts.google.com/", (await StartAsync(client, token, "/terms")).Headers.Location!.AbsoluteUri);
        Assert.Equal(AccountEndpoints.SignInPageAddress("/", AccountEndpoints.FailedError), Target(await client.GetAsync("/signin-google?code=x&state=y")));
        Assert.Equal(AccountEndpoints.SignInPageAddress("/terms", AccountEndpoints.FailedError), Target(await client.GetAsync(callback)));

        Assert.Equal(AccountEndpoints.SignInPageAddress("/terms", AccountEndpoints.WaitError), Target(await StartAsync(client, token, "/terms")));
        Assert.Equal(AccountEndpoints.SignInPageAddress("/", AccountEndpoints.WaitError), Target(await client.GetAsync("/signin-google?code=x&state=y")));
        Assert.Equal(AccountEndpoints.SignInPageAddress("/terms", AccountEndpoints.WaitError), Target(await client.GetAsync(callback)));
        Assert.Equal(AccountEndpoints.SignInPageAddress("/terms", AccountEndpoints.WaitError), Target(await client.GetAsync(callback + "&x=1")));
        Assert.Single(site.Logs.Messages, line => line.Contains("Request limit reached: sign-in"));
    }

    [Theory]
    [InlineData("203.0.113.7", "203.0.113.7")]
    [InlineData("::ffff:203.0.113.7", "203.0.113.7")]
    [InlineData("2001:db8:12:34:aaaa:bbbb:cccc:dddd", "2001:db8:12:34::/64")]
    [InlineData("2001:db8:12:34::1", "2001:db8:12:34::/64")]
    [InlineData(null, RequestLimits.UnknownClient)]
    public void An_address_is_counted_as_itself_or_as_its_IPv6_network(string? address, string key)
    {
        Assert.Equal(key, RequestLimits.ClientKey(address is null ? null : IPAddress.Parse(address)));
    }

    [Fact]
    public async Task Without_settings_the_working_values_apply()
    {
        // The test host's own values are out of reach, so this reads the limits from an empty configuration.
        using var limits = new RequestLimits(
            new Microsoft.Extensions.Configuration.ConfigurationBuilder().Build(),
            Microsoft.Extensions.Logging.Abstractions.NullLogger<RequestLimits>.Instance);

        Assert.Equal(new RequestLimit(Permits: 60, WindowSeconds: 60), limits.Directory);
        Assert.Equal(new RequestLimit(Permits: 10, WindowSeconds: 60), limits.SignIn);

        await using var site = Site(Unreachable, ("RateLimits:SignIn:Permits", "7"), ("RateLimits:Directory:WindowSeconds", "30"));
        var read = (RequestLimits)site.Services.GetService(typeof(RequestLimits))!;
        Assert.Equal(new RequestLimit(Permits: 7, WindowSeconds: 60), read.SignIn);
        Assert.Equal(30, read.Directory.WindowSeconds);
    }

    [Theory]
    [InlineData("RateLimits:Directory:Permits", "0")]
    [InlineData("RateLimits:Directory:WindowSeconds", "soon")]
    [InlineData("RateLimits:SignIn:Permits", "-1")]
    [InlineData("RateLimits:SignIn:WindowSeconds", "1.5")]
    public async Task A_limit_that_is_not_a_whole_number_of_1_or_more_stops_the_site_at_start_up(string key, string value)
    {
        await using var site = new TaxBuddyAppFactory(Unreachable, settings: new Dictionary<string, string> { [key] = value });

        var error = Record.Exception(() => site.CreateHttpsClient());

        Assert.NotNull(error);
        Assert.Contains($"{key} must be a whole number of 1 or more", error.ToString());
    }

    private static TaxBuddyAppFactory Site(string connection, params (string Key, string Value)[] limits) =>
        Site(connection, withMicrosoft: false, limits);

    private static TaxBuddyAppFactory Site(string connection, bool withMicrosoft, params (string Key, string Value)[] limits) =>
        new(connection, withMicrosoft: withMicrosoft,
            settings: new Dictionary<string, string>(limits.Select(l => KeyValuePair.Create(l.Key, l.Value)))
            {
                ["ForwardedHeaders_Enabled"] = "true", // as the container (ADR 012): X-Forwarded-For is the client's address
            });

    private static HttpClient ClientFrom(TaxBuddyAppFactory site, string address)
    {
        var client = site.CreateHttpsClient();
        client.DefaultRequestHeaders.Add("X-Forwarded-For", address);
        return client;
    }

    private static Task<HttpResponseMessage> StartAsync(HttpClient client, string token, string returnUrl) =>
        client.PostAsync(AccountEndpoints.ExternalSignInPath, Form(token, ("provider", "Google"), ("returnUrl", returnUrl)));
}

/// <summary>F19 RL01 against the real database: allowed searches answer as usual, then the address is asked to wait.</summary>
public sealed class RequestLimitDatabaseTests(SchemaFixture schema) : IClassFixture<SchemaFixture>
{
    [DatabaseFact]
    public async Task The_directory_answers_up_to_the_limit_then_asks_the_address_to_wait()
    {
        await using var site = new TaxBuddyAppFactory(schema.Schema.ConnectionString, settings: new Dictionary<string, string>
        {
            ["ForwardedHeaders_Enabled"] = "true",
            ["RateLimits:Directory:Permits"] = "3",
        });
        var client = site.CreateHttpsClient();
        client.DefaultRequestHeaders.Add("X-Forwarded-For", "203.0.113.10");

        for (var i = 0; i < 3; i++)
        {
            var allowed = await client.GetAsync("/?q=tax&page=1");
            Assert.Equal(HttpStatusCode.OK, allowed.StatusCode);
            Assert.Contains("No accountants listed yet", await allowed.ReadHtmlAsync());
        }

        // A chip press on a wide screen sends two service values; the redirect to the one-value address isn't counted.
        var chip = await client.GetAsync("/?service=Payroll&service=Audit");
        Assert.Equal(HttpStatusCode.Redirect, chip.StatusCode);

        var refused = await client.GetAsync("/?q=tax&sort=rating");
        var html = await refused.ReadHtmlAsync();
        Assert.Equal(HttpStatusCode.TooManyRequests, refused.StatusCode);
        Assert.Contains("<h2>You're searching quickly</h2>", html);
        Assert.Contains("""<a class="btn btn-primary" href="/?q=tax&sort=rating">Try again</a>""", html);
        Assert.DoesNotContain("No accountants listed yet", html);
        Assert.Contains("<title>Find an accountant · Tax Buddy</title>", html);

        var other = site.CreateHttpsClient();
        other.DefaultRequestHeaders.Add("X-Forwarded-For", "203.0.113.11");
        Assert.Equal(HttpStatusCode.OK, (await other.GetAsync("/?q=tax")).StatusCode);
    }
}
