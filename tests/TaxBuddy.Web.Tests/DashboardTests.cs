using System.Net;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using TaxBuddy.TestSupport;
using TaxBuddy.Web.Account;
using TaxBuddy.Web.Components.Layout;
using TaxBuddy.Web.Domain;
using TaxBuddy.Web.Tests.Support;
using static TaxBuddy.Web.Tests.Support.FormPosts;

namespace TaxBuddy.Web.Tests;

/// <summary>
/// F20 accountant dashboard (DB01–DB07; PRD R26, D38): the prototype's dashB at /dashboard, from the signed-in
/// accountant's own services, chats, reviews and profile.
/// </summary>
public sealed class DashboardTests(EmptyAppFixture app) : IClassFixture<EmptyAppFixture>
{
    private static readonly DateTimeOffset Start = DateTimeOffset.UtcNow.AddDays(-10);

    [DatabaseFact]
    public async Task DB01_A_listed_accountant_sees_their_tiles_and_sections_in_the_prototypes_order()
    {
        var nina = await RegisterAsync(AccountRole.Accountant, "Nina Ocampo");
        var profile = await ListProfileAsync(nina.Id, "Nina Ocampo");
        var olive = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        var paula = await RegisterAsync(AccountRole.Client, "Paula Mercado");
        var rina = await RegisterAsync(AccountRole.Client, "Rina Castillo");

        var request = await SeedServiceAsync(olive.Id, nina.Id, "Tax filing", accept: false);
        var waiting = await SeedServiceAsync(paula.Id, nina.Id, "Bookkeeping", statuses: [ServiceTaskStatus.Completed, ServiceTaskStatus.WaitingForClient]);
        var completed = await SeedServiceAsync(paula.Id, nina.Id, "Audit", statuses: [ServiceTaskStatus.Completed, ServiceTaskStatus.Completed, ServiceTaskStatus.Completed]);
        var inProgress = new[]
        {
            await SeedServiceAsync(olive.Id, nina.Id, "Bookkeeping"),
            await SeedServiceAsync(olive.Id, nina.Id, "Payroll", statuses: [ServiceTaskStatus.InProgress]),
            await SeedServiceAsync(rina.Id, nina.Id, "Bookkeeping"),
            await SeedServiceAsync(rina.Id, nina.Id, "Payroll"),
        };
        var declined = await SeedServiceAsync(rina.Id, nina.Id, "Audit", accept: false, decline: true);

        var paulaChat = await SeedChatAsync(paula.Id, nina.Id, (paula.Id, "I sent a request."), (paula.Id, "The deadline is close."));
        var rinaChat = await SeedChatAsync(rina.Id, nina.Id, (rina.Id, "Good afternoon."));
        await MarkReadAsync(rinaChat, nina.Id); // Read, but still waiting for a reply.
        var oliveChat = await SeedChatAsync(olive.Id, nina.Id, (olive.Id, "Hello."), (nina.Id, "Hi Olive, happy to help."));

        await SeedReviewAsync(profile, paula.Id, 5, reply: null);
        await SeedReviewAsync(profile, olive.Id, 4, reply: "Thank you, Olive.");

        var response = await nina.Client.GetAsync("/dashboard");
        var html = await response.ReadHtmlAsync();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains("""<h1 id="page-title" tabindex="-1" class="work-page-title">Dashboard</h1>""", html);
        Assert.Contains("""<p class="dash-sub">What needs you today, and how your listing is doing.</p>""", html);

        // The four tiles, each a link to its section.
        Assert.Contains("""<a class="work-stat dash-tile" href="#dash-req"><span>New requests</span><strong>1</strong><small>Waiting for your answer</small></a>""", html);
        Assert.Contains("""<a class="work-stat dash-tile" href="#dash-msg"><span>Unread messages</span><strong>2</strong><small>2 chats wait for a reply</small></a>""", html);
        Assert.Contains("""<a class="work-stat dash-tile" href="#dash-svc"><span>Active services</span><strong>5</strong><small>1 waiting for the client</small></a>""", html);
        Assert.Contains("""<a class="work-stat dash-tile" href="#dash-rev"><span>Rating</span><strong>4.5</strong><small>1 review without a reply</small></a>""", html);

        // The sections in the prototype's order.
        var order = new[] { "dash-list", "dash-req", "dash-svc", "dash-msg", "dash-rev" }
            .Select(id => html.IndexOf($"<h2 id=\"{id}\" tabindex=\"-1\">", StringComparison.Ordinal)).ToList();
        Assert.DoesNotContain(-1, order);
        Assert.Equal(order.Order(), order);

        // Your listing.
        Assert.Contains("Listed in the directory", html);
        Assert.Contains($"<a href=\"/accountants/{profile.Value}\">View public profile</a>", html);
        Assert.DoesNotContain("Not listed yet", html);

        // New requests: Accept and Decline post to the service page's own named forms.
        Assert.Contains("<strong>Olive Reyes</strong><small>Requested Tax filing · ", html);
        Assert.Contains($"""<form method="post" action="/work/{request}">""", html);
        Assert.Contains("""<input type="hidden" name="_handler" value="accept">""", html);
        Assert.Contains("""<input type="hidden" name="_handler" value="decline">""", html);
        Assert.Contains($"""<a class="btn btn-ghost btn-sm" href="/work/{request}">View request<span class="sr-only"> from Olive Reyes</span></a>""", html);

        // Services: three groups, at most three rows each, declined ones left out.
        Assert.Contains("""<h3 class="dash-group">Waiting for the client <span class="opt-count">1</span></h3>""", html);
        Assert.Contains("""<h3 class="dash-group">In progress <span class="opt-count">4</span></h3>""", html);
        Assert.Contains("""<h3 class="dash-group">Completed <span class="opt-count">1</span></h3>""", html);
        Assert.Contains($"<a class=\"dash-row\" href=\"/work/{waiting}\">", html);
        Assert.Contains($"<a class=\"dash-row\" href=\"/work/{completed}\">", html);
        Assert.Equal(3, inProgress.Count(id => html.Contains($"href=\"/work/{id}\"", StringComparison.Ordinal)));
        Assert.Matches("<strong>Bookkeeping</strong><small>Paula Mercado · last update [^<]+ · 1 of 3 tasks</small>", html);
        Assert.Matches("<strong>Audit</strong><small>Paula Mercado · last update [^<]+ · 3 of 3 tasks</small>", html);
        Assert.DoesNotContain(declined.ToString(), html);
        Assert.Contains("""<p class="dash-links"><a href="/workspace">All clients and services</a></p>""", html);

        // Messages: the chats whose last message is the client's, with their unread counts.
        Assert.Contains($"<a class=\"dash-row\" href=\"/chats/{paulaChat}\">", html);
        Assert.Contains($"<a class=\"dash-row\" href=\"/chats/{rinaChat}\">", html);
        Assert.DoesNotContain($"/chats/{oliveChat}", html);
        Assert.Matches("<strong>Paula Mercado</strong><small>Waiting for your reply · [^<]+</small></span>\\s*<span class=\"badge\">2<span class=\"sr-only\"> unread</span></span>", html);
        Assert.Matches("<strong>Rina Castillo</strong><small>Waiting for your reply · [^<]+</small></span>\\s*<svg", html);
        Assert.Contains("""<p class="dash-links"><a href="/chats">Open Chats</a></p>""", html);

        // Reviews: the rating, then the reviews without a reply.
        Assert.Matches("<strong>Paula M., 5 stars</strong><small>No reply yet · [^<]+</small>", html);
        Assert.DoesNotContain("Olive R., 4 stars", html);
        Assert.Contains($"<p class=\"dash-links\"><a href=\"/accountants/{profile.Value}\">Reply on your profile</a></p>", html);
    }

    [DatabaseFact]
    public async Task DB02_An_unlisted_or_profileless_accountant_sees_what_is_missing_and_quiet_sections()
    {
        var lea = await RegisterAsync(AccountRole.Accountant, "Lea Cruz");
        var incomplete = AccountantProfile.CreateFor(lea.Id, "Lea Cruz", "lea@example.test");
        incomplete.MarkSaved();
        await using (var db = app.Schema.CreateContext())
        {
            db.AccountantProfiles.Add(incomplete);
            await db.SaveChangesAsync();
        }

        var html = await lea.Client.GetHtmlAsync("/dashboard");

        Assert.Contains("Not listed yet", html);
        Assert.Contains("""<span class="meter" aria-hidden="true"><span style="width: 33%"></span></span>2 of 6 details</span>""", html);
        Assert.Contains("""<a class="btn btn-sm" href="/account/profile">Finish your profile</a>""", html);
        Assert.Contains("Still needed: professional title, career summary, at least one service, agreement to show contact details.", html);
        Assert.DoesNotContain("Listed in the directory", html);
        Assert.DoesNotContain("Reply on your profile", html);
        Assert.Contains("""<span>Rating</span><strong>–</strong><small>No reviews yet</small>""", html);
        Assert.Contains("No new requests. They appear here when a client requests one of your services.", html);
        Assert.Contains("No services yet.", html);
        Assert.Contains("No one is waiting for a reply.", html);
        Assert.Contains("No reviews yet. Clients you have replied to in chat can review you.", html);

        // No profile at all: the account's name counts as the display name (prototype dashData).
        var noProfile = await RegisterAsync(AccountRole.Accountant, "Marco Diaz");
        var empty = await noProfile.Client.GetHtmlAsync("/dashboard");
        Assert.Contains("1 of 6 details", empty);
        Assert.Contains("""<a class="btn btn-sm" href="/account/profile">Create your profile</a>""", empty);
        Assert.Contains("Still needed: professional title, career summary, at least one service, email, agreement to show contact details.", empty);
    }

    [DatabaseFact]
    public async Task DB03_Each_accountant_sees_only_their_own_work()
    {
        var first = await RegisterAsync(AccountRole.Accountant, "Ana Torres");
        var firstProfile = await ListProfileAsync(first.Id, "Ana Torres");
        var second = await RegisterAsync(AccountRole.Accountant, "Ben Uy");
        var secondProfile = await ListProfileAsync(second.Id, "Ben Uy");
        var firstClient = await RegisterAsync(AccountRole.Client, "Carla Vega");
        var secondClient = await RegisterAsync(AccountRole.Client, "Dino Wong");

        await SeedServiceAsync(firstClient.Id, first.Id, "Payroll", accept: false);
        await SeedServiceAsync(firstClient.Id, first.Id, "Audit");
        await SeedChatAsync(firstClient.Id, first.Id, (firstClient.Id, "Hello Ana."));
        await SeedReviewAsync(firstProfile, firstClient.Id, 3, reply: null);
        await SeedServiceAsync(secondClient.Id, second.Id, "Bookkeeping", accept: false);
        await SeedChatAsync(secondClient.Id, second.Id, (secondClient.Id, "Hello Ben."));
        await SeedReviewAsync(secondProfile, secondClient.Id, 5, reply: null);

        var mine = await first.Client.GetHtmlAsync("/dashboard");
        Assert.Contains("Carla Vega", mine);
        Assert.Contains("Requested Payroll", mine);
        Assert.Contains("Carla V., 3 stars", mine);
        Assert.DoesNotContain("Dino", mine);
        Assert.DoesNotContain("Requested Bookkeeping", mine);

        // An ID in the address changes nothing: the page reads the session's account only (BR15).
        var theirs = await second.Client.GetHtmlAsync($"/dashboard?accountant={first.Id}&profile={firstProfile.Value}");
        Assert.Contains("Dino Wong", theirs);
        Assert.Contains("Requested Bookkeeping", theirs);
        Assert.Contains("Dino W., 5 stars", theirs);
        Assert.DoesNotContain("Carla", theirs);
        Assert.DoesNotContain("Payroll", theirs);
        Assert.DoesNotContain($"/accountants/{firstProfile.Value}", theirs);
    }

    [DatabaseFact]
    public async Task DB04_Visitors_are_asked_to_sign_in_and_clients_are_sent_to_my_accountants()
    {
        var visitor = await app.Factory.CreateHttpsClient().GetAsync("/dashboard");
        var visitorHtml = await visitor.ReadHtmlAsync();
        Assert.Equal(HttpStatusCode.OK, visitor.StatusCode);
        Assert.Contains("Sign in to see your dashboard", visitorHtml);
        Assert.Contains($"<a class=\"btn btn-primary\" href=\"{AccountEndpoints.SignInPageAddress("/dashboard")}\">Sign in</a>", visitorHtml);

        var client = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        var clientHtml = await client.Client.GetHtmlAsync("/dashboard");
        Assert.Contains("The dashboard is for accountants", clientHtml);
        Assert.Contains("""<a class="btn" href="/workspace">My accountants</a>""", clientHtml);

        foreach (var page in new[] { visitorHtml, clientHtml })
        {
            Assert.DoesNotContain("dash-tiles", page);
            Assert.DoesNotContain("Your listing", page);
        }
    }

    [DatabaseFact]
    public async Task DB05_Accept_and_decline_post_to_the_service_page_and_land_there_with_its_notice()
    {
        var nina = await RegisterAsync(AccountRole.Accountant, "Nina Ocampo");
        await ListProfileAsync(nina.Id, "Nina Ocampo");
        var olive = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        var accepted = await SeedServiceAsync(olive.Id, nina.Id, "Payroll", accept: false);
        var declined = await SeedServiceAsync(olive.Id, nina.Id, "Audit", accept: false);

        var page = await nina.Client.GetHtmlAsync("/dashboard");
        var accept = HiddenFields(page, "Requested Payroll");
        Assert.Equal("accept", accept["_handler"]);
        var decline = HiddenFields(page[page.IndexOf("Requested Audit", StringComparison.Ordinal)..], "value=\"accept\"");
        Assert.Equal("decline", decline["_handler"]);

        // Sent twice, as a double click would: the service page's repeat protection answers both the same way (D31).
        for (var i = 0; i < 2; i++)
        {
            Assert.Equal($"/work/{accepted}?done=accepted", Target(await nina.Client.PostAsync($"/work/{accepted}", new FormUrlEncodedContent(accept))));
            Assert.Equal($"/work/{declined}?done=declined", Target(await nina.Client.PostAsync($"/work/{declined}", new FormUrlEncodedContent(decline))));
        }

        Assert.Contains("Request accepted.", await nina.Client.GetHtmlAsync($"/work/{accepted}?done=accepted"));
        Assert.Contains("Request declined.", await nina.Client.GetHtmlAsync($"/work/{declined}?done=declined"));

        var after = await nina.Client.GetHtmlAsync("/dashboard");
        Assert.Contains("No new requests.", after);
        Assert.Contains("""<h3 class="dash-group">In progress <span class="opt-count">1</span></h3>""", after);
        Assert.Contains($"<a class=\"dash-row\" href=\"/work/{accepted}\">", after);
        Assert.DoesNotContain(declined.ToString(), after);
        await using var db = app.Schema.CreateContext();
        Assert.Equal(1, await db.ServiceUpdates.CountAsync(u => u.EngagementId == accepted && u.Text == "Accepted the service request and created a starting checklist."));
        Assert.Equal(1, await db.ServiceUpdates.CountAsync(u => u.EngagementId == declined && u.Text == "Declined the service request."));
    }

    [DatabaseFact]
    public async Task DB06_Dashboard_comes_first_in_the_rail_and_the_tabs_for_accountants_only()
    {
        Assert.Equal(NavSection.Dashboard, NavSection.Of("/dashboard"));
        var nina = await RegisterAsync(AccountRole.Accountant, "Nina Ocampo");
        var olive = await RegisterAsync(AccountRole.Client, "Olive Reyes");

        // F02 BD24: the rail's items in order with one current item, whose index (--i) places the disc; the phone tabs
        // likewise, with their count (--n).
        var dashboard = await nina.Client.GetHtmlAsync("/dashboard");
        AssertNav(dashboard, ["Dashboard", "Accountants", "Chats", "Clients"], 0, ["Dashboard", "Chats", "Clients", "Account"], 0);
        AssertNav(await nina.Client.GetHtmlAsync("/chats"), ["Dashboard", "Accountants", "Chats", "Clients"], 2, ["Dashboard", "Chats", "Clients", "Account"], 1);
        AssertNav(await olive.Client.GetHtmlAsync("/workspace"), ["Accountants", "Chats", "My accountants"], 2, ["Accountants", "Chats", "My accountants", "Account"], 2);
        var visitor = await (await app.Factory.CreateHttpsClient().GetAsync("/")).ReadHtmlAsync();
        AssertNav(visitor, ["Accountants", "Chats"], 0, ["Accountants", "Chats", "Sign in"], 0);
    }

    /// <summary>The rail and the tab bar: labels in order, and exactly one current link, the one at --i.</summary>
    private static void AssertNav(string html, string[] rail, int railIndex, string[] tabs, int tabIndex)
    {
        var railNav = Part(html, $"""<nav class="railnav" aria-label="Main" style="--i:{railIndex}">""");
        Assert.Equal(rail, Regex.Matches(railNav, """<span class="rail-label">([^<]*)</span>""").Select(m => m.Groups[1].Value));
        Assert.Equal([railIndex], Current(railNav));
        var tabBar = Part(html, $"""<nav class="tabbar" aria-label="Main" style="--n:{tabs.Length};--i:{tabIndex}">""");
        Assert.Equal(tabs, Regex.Matches(tabBar, "<span>([^<]*)</span>").Select(m => m.Groups[1].Value));
        Assert.Equal([tabIndex], Current(tabBar));
    }

    private static int[] Current(string nav) =>
        [.. Regex.Matches(nav, "<a [^>]*>").Select((m, i) => (m.Value, i)).Where(a => a.Value.Contains("aria-current=\"page\"")).Select(a => a.i)];

    private static string Part(string html, string start)
    {
        var from = html.IndexOf(start, StringComparison.Ordinal);
        Assert.True(from >= 0, $"Missing {start}");
        return html[from..html.IndexOf("</nav>", from, StringComparison.Ordinal)];
    }

    [DatabaseFact]
    public async Task DB07_A_failed_load_says_so_with_try_again_and_no_partial_data()
    {
        // Sign in on the working database, then use the same session cookie on a host whose database is unreachable.
        var session = await TestAccounts.RegisterAsync(app.Factory.CreateHttpsClient(), AccountRole.Accountant, "Lea Cruz", $"{Guid.NewGuid():N}@example.test");
        await using var broken = new TaxBuddyAppFactory(TaxBuddyAppFactory.UnreachableDatabase);
        var client = broken.CreateClient(new WebApplicationFactoryClientOptions
        {
            AllowAutoRedirect = false,
            BaseAddress = new Uri("https://localhost"),
            HandleCookies = false,
        });
        var request = new HttpRequestMessage(HttpMethod.Get, "/dashboard");
        request.Headers.Add("Cookie", session);

        var response = await client.SendAsync(request);
        var html = await response.ReadHtmlAsync();

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        Assert.Contains("We couldn't load your dashboard", html);
        Assert.Contains("Try again. Nothing has changed.", html);
        Assert.Contains("""<a class="btn btn-primary" href="/dashboard">Try again</a>""", html);
        Assert.DoesNotContain("dash-tiles", html);
        Assert.DoesNotContain("Your listing", html);
    }

    private sealed record Person(HttpClient Client, Guid Id);

    private async Task<Person> RegisterAsync(AccountRole role, string name)
    {
        var email = $"{Guid.NewGuid():N}@example.test";
        var client = app.Factory.CreateHttpsClient();
        await TestAccounts.RegisterAsync(client, role, name, email);
        await using var db = app.Schema.CreateContext();
        return new Person(client, (await db.Users.SingleAsync(u => u.Email == email)).Id);
    }

    private async Task<AccountantId> ListProfileAsync(Guid owner, string name)
    {
        var profile = AccountantProfile.CreateFor(owner, name, "nina@example.test");
        profile.Edit(name, "Certified Public Accountant", "Taguig City", "Synthetic summary.", "nina@example.test", null, null, true);
        profile.ReplaceServices([("Bookkeeping", ""), ("Tax filing", ""), ("Payroll", ""), ("Audit", ""), ("Business registration", "")]);
        profile.MarkSaved();
        await using var db = app.Schema.CreateContext();
        db.AccountantProfiles.Add(profile);
        await db.SaveChangesAsync();
        return profile.Id;
    }

    /// <summary>A service as requested, then accepted (with the starting checklist and these task statuses) or declined.</summary>
    private async Task<Guid> SeedServiceAsync(Guid client, Guid accountant, string service, bool accept = true, bool decline = false,
        ServiceTaskStatus[]? statuses = null)
    {
        var at = Start.AddMinutes(Random.Shared.Next(1, 10_000));
        var engagement = ServiceEngagement.Request(client, accountant, service, at);
        if (accept)
        {
            engagement.Accept(at);
            foreach (var (task, status) in engagement.Tasks.Zip(statuses ?? []))
            {
                engagement.SetStatus(task.Id, status, at);
            }
        }
        else if (decline)
        {
            engagement.Decline(at);
        }

        await using var db = app.Schema.CreateContext();
        db.ServiceEngagements.Add(engagement);
        db.ServiceUpdates.Add(new ServiceUpdate(Guid.NewGuid(), engagement.Id, client, $"Requested {service}.", false, at));
        await db.SaveChangesAsync();
        return engagement.Id;
    }

    private async Task<Guid> SeedChatAsync(Guid client, Guid accountant, params (Guid From, string Text)[] messages)
    {
        var conversation = new Conversation(Guid.NewGuid(), client, accountant, Start);
        await using var db = app.Schema.CreateContext();
        db.Conversations.Add(conversation);
        var at = Start;
        foreach (var (from, text) in messages)
        {
            at = at.AddMinutes(5);
            db.Messages.Add(new ChatMessage(Guid.NewGuid(), conversation.Id, from, text, at));
            conversation.RecordMessage(from, at);
        }

        await db.SaveChangesAsync();
        return conversation.Id;
    }

    private async Task MarkReadAsync(Guid conversation, Guid reader)
    {
        await using var db = app.Schema.CreateContext();
        (await db.Conversations.SingleAsync(c => c.Id == conversation)).MarkRead(reader, DateTimeOffset.UtcNow);
        await db.SaveChangesAsync();
    }

    private async Task SeedReviewAsync(AccountantId profile, Guid client, int stars, string? reply)
    {
        var review = new Review(Guid.NewGuid(), profile, client, stars, "Synthetic review.", Start);
        if (reply is not null)
        {
            review.SetReply(reply, Start);
        }

        await using var db = app.Schema.CreateContext();
        db.Reviews.Add(review);
        await db.SaveChangesAsync();
    }
}
