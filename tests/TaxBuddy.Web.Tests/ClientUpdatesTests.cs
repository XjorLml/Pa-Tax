using System.Net;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using TaxBuddy.TestSupport;
using TaxBuddy.Web.Domain;
using TaxBuddy.Web.Tests.Support;

namespace TaxBuddy.Web.Tests;

/// <summary>
/// F21 client updates (CU01–CU07, CU09; PRD R27, D39): what an accountant changed in a client's services since the
/// client last opened them, as a count on "My accountants" and a section first on that page.
/// </summary>
public sealed class ClientUpdatesTests(EmptyAppFixture app) : IClassFixture<EmptyAppFixture>
{
    private static readonly DateTimeOffset Start = DateTimeOffset.UtcNow.AddDays(-10);

    [DatabaseFact]
    public async Task CU01_CU02_An_accountants_change_shows_until_the_client_opens_the_service()
    {
        var nina = await RegisterAsync(AccountRole.Accountant, "Nina Ocampo");
        var olive = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        var service = await SeedServiceAsync(olive.Id, nina.Id, "Tax filing",
            (nina.Id, "Accepted the request."), (nina.Id, "Marked Gather documents as Completed."));

        var html = await olive.Client.GetHtmlAsync("/workspace");

        // The section comes before the page's figures, with the newest change and its count.
        Assert.Contains("""<section class="work-new" aria-labelledby="work-new-t"><h2 id="work-new-t">New since your last visit</h2>""", html);
        Assert.True(html.IndexOf("work-new-t", StringComparison.Ordinal) < html.IndexOf("work-stats", StringComparison.Ordinal));
        Assert.Contains($"<a class=\"dash-row\" href=\"/work/{service}\">", html);
        Assert.Matches("""<strong>Tax filing</strong><small>Nina Ocampo · [^<]+</small><small class="work-new-text">Marked Gather documents as Completed.</small></span>\s*<span class="badge">2<span class="sr-only"> new</span></span>""", html);

        // The count of services with news, on "My accountants" in the rail and the tab bar.
        Assert.Matches(RailCount(1), html);
        Assert.Matches(TabCount(1), html);

        // Opening the service marks it seen: its own page already shows no count, and nothing comes back on reload.
        var version = await VersionAsync(service);
        Assert.DoesNotMatch(RailCount(1), await olive.Client.GetHtmlAsync($"/work/{service}"));
        var after = await olive.Client.GetHtmlAsync("/workspace");
        Assert.DoesNotContain("work-new", after);
        Assert.DoesNotContain("<span class=\"sr-only\"> new</span>", after);

        // Seeing it is not a change to the service: its version, the token an accountant's open form is checked against, stays.
        Assert.Equal(version, await VersionAsync(service));
    }

    private async Task<int> VersionAsync(Guid service)
    {
        await using var db = app.Schema.CreateContext();
        return (await db.ServiceEngagements.AsNoTracking().SingleAsync(e => e.Id == service)).Version;
    }

    [DatabaseFact]
    public async Task CU03_The_clients_own_changes_are_not_new()
    {
        var nina = await RegisterAsync(AccountRole.Accountant, "Nina Ocampo");
        var olive = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        await SeedServiceAsync(olive.Id, nina.Id, "Payroll", (olive.Id, "Uploaded receipts.pdf."), (olive.Id, "Removed receipts.pdf."));

        var html = await olive.Client.GetHtmlAsync("/workspace");

        Assert.DoesNotContain("work-new", html);
        Assert.DoesNotMatch(RailCount(1), html);
    }

    [DatabaseFact]
    public async Task CU04_CU05_The_count_is_of_services_newest_first_and_a_declined_request_is_news()
    {
        var nina = await RegisterAsync(AccountRole.Accountant, "Nina Ocampo");
        var olive = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        var older = await SeedServiceAsync(olive.Id, nina.Id, "Bookkeeping", (nina.Id, "Accepted the request."), (nina.Id, "Added a note."));
        var newer = await SeedServiceAsync(olive.Id, nina.Id, "Audit", (nina.Id, "Declined the request."));
        await using (var db = app.Schema.CreateContext())
        {
            // The audit's change is the latest.
            var update = await db.ServiceUpdates.SingleAsync(u => u.EngagementId == newer && u.AuthorAccountId == nina.Id);
            db.Entry(update).Property(u => u.CreatedAt).CurrentValue = Start.AddDays(5);
            await db.SaveChangesAsync();
        }

        var html = await olive.Client.GetHtmlAsync("/workspace");

        Assert.Matches(RailCount(2), html);
        Assert.Matches(TabCount(2), html);
        Assert.True(html.IndexOf($"/work/{newer}", StringComparison.Ordinal) < html.IndexOf($"/work/{older}", StringComparison.Ordinal));
        Assert.Contains("""<small class="work-new-text">Declined the request.</small>""", html);
        Assert.Matches("""<small class="work-new-text">Added a note.</small></span>\s*<span class="badge">2<""", html);
    }

    [DatabaseFact]
    public async Task CU06_Each_client_sees_only_their_own_and_accountants_and_visitors_see_none()
    {
        var nina = await RegisterAsync(AccountRole.Accountant, "Nina Ocampo");
        var olive = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        var paula = await RegisterAsync(AccountRole.Client, "Paula Mercado");
        var service = await SeedServiceAsync(olive.Id, nina.Id, "Tax filing", (nina.Id, "Accepted the request."));

        var other = await paula.Client.GetHtmlAsync("/workspace");
        Assert.DoesNotContain("work-new", other);
        Assert.DoesNotContain(service.ToString(), other);
        Assert.DoesNotContain("<span class=\"sr-only\"> new</span>", other);

        var accountant = await nina.Client.GetHtmlAsync("/workspace");
        Assert.DoesNotContain("work-new", accountant);
        Assert.DoesNotContain("<span class=\"sr-only\"> new</span>", accountant);

        var visitor = await app.Factory.CreateHttpsClient().GetHtmlAsync("/");
        Assert.DoesNotContain("<span class=\"sr-only\"> new</span>", visitor);

        // An accountant opening the client's service doesn't mark it seen for the client.
        await nina.Client.GetHtmlAsync($"/work/{service}");
        Assert.Matches(RailCount(1), await olive.Client.GetHtmlAsync("/workspace"));
    }

    [DatabaseFact]
    public async Task CU07_A_failed_load_hides_the_count_and_shows_the_usual_error()
    {
        var session = await TestAccounts.RegisterAsync(app.Factory.CreateHttpsClient(), AccountRole.Client, "Olive Reyes", $"{Guid.NewGuid():N}@example.test");
        await using var broken = new TaxBuddyAppFactory(TaxBuddyAppFactory.UnreachableDatabase);
        var client = broken.CreateClient(new WebApplicationFactoryClientOptions
        {
            AllowAutoRedirect = false,
            BaseAddress = new Uri("https://localhost"),
            HandleCookies = false,
        });
        var request = new HttpRequestMessage(HttpMethod.Get, "/workspace");
        request.Headers.Add("Cookie", session);

        var response = await client.SendAsync(request);
        var html = await response.ReadHtmlAsync();

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        Assert.Contains("Could not load your workspace", html);
        Assert.Contains("""<a class="btn btn-primary" href="/workspace">Try again</a>""", html);
        Assert.DoesNotContain("work-new", html);
        Assert.DoesNotContain("<span class=\"sr-only\"> new</span>", html);
    }

    [DatabaseFact]
    public async Task CU09_Services_that_exist_when_the_change_ships_start_as_seen()
    {
        await using var schema = await TestDatabase.CreateSchemaAsync();
        var client = Guid.NewGuid();
        var accountant = Guid.NewGuid();
        await using (var db = schema.CreateContext())
        {
            foreach (var (id, role) in new[] { (client, AccountRole.Client), (accountant, AccountRole.Accountant) })
            {
                db.Users.Add(new TaxBuddy.Web.Data.TaxBuddyUser
                {
                    Id = id, UserName = id.ToString("N"), Email = $"{id:N}@example.test", DisplayName = "Synthetic", Role = role,
                    AgreedToTermsAt = Start, AgreedTermsVersion = "test", CreatedAt = Start,
                });
            }

            var engagement = ServiceEngagement.Request(client, accountant, "Tax filing", Start);
            engagement.Accept(Start.AddHours(1));
            db.ServiceEngagements.Add(engagement);
            db.ServiceUpdates.Add(new ServiceUpdate(Guid.NewGuid(), engagement.Id, accountant, "Accepted the request.", false, Start.AddHours(1)));
            await db.SaveChangesAsync();

            // Back to the schema before F21, then forward again, as when the release with this migration is deployed.
            var migrator = db.GetService<IMigrator>();
            await migrator.MigrateAsync("20261125113011_AddUpdateFormKeys");
            await migrator.MigrateAsync();
        }

        await using (var db = schema.CreateContext())
        {
            Assert.All(await db.ServiceEngagements.ToListAsync(), e => Assert.NotNull(e.ClientSeenAt));
            var store = new TaxBuddy.Web.Data.WorkStore(schema, Microsoft.Extensions.Logging.Abstractions.NullLogger<TaxBuddy.Web.Data.WorkStore>.Instance);
            Assert.Equal(0, await store.ClientUpdateCountAsync(client, null, CancellationToken.None));
            Assert.Empty(await store.ClientUpdatesAsync(client, CancellationToken.None));
        }
    }

    private static Regex RailCount(int n) =>
        new($"""<span class="badge">{n}<span class="sr-only"> new</span></span></span>\s*<span class="rail-label">My accountants</span>""");

    private static Regex TabCount(int n) =>
        new($"""<span>My accountants</span><span class="badge">{n}<span class="sr-only"> new</span></span>""");

    private sealed record Person(HttpClient Client, Guid Id);

    private async Task<Person> RegisterAsync(AccountRole role, string name)
    {
        var email = $"{Guid.NewGuid():N}@example.test";
        var client = app.Factory.CreateHttpsClient();
        await TestAccounts.RegisterAsync(client, role, name, email);
        await using var db = app.Schema.CreateContext();
        return new Person(client, (await db.Users.SingleAsync(u => u.Email == email)).Id);
    }

    /// <summary>A service the client requested (their own update, never new), then these updates, a minute apart.</summary>
    private async Task<Guid> SeedServiceAsync(Guid client, Guid accountant, string service, params (Guid By, string Text)[] updates)
    {
        var engagement = ServiceEngagement.Request(client, accountant, service, Start);
        await using var db = app.Schema.CreateContext();
        db.ServiceEngagements.Add(engagement);
        db.ServiceUpdates.Add(new ServiceUpdate(Guid.NewGuid(), engagement.Id, client, $"Requested {service}.", false, Start));
        var at = Start;
        foreach (var (by, text) in updates)
        {
            at = at.AddMinutes(1);
            db.ServiceUpdates.Add(new ServiceUpdate(Guid.NewGuid(), engagement.Id, by, text, false, at));
        }

        await db.SaveChangesAsync();
        return engagement.Id;
    }
}
