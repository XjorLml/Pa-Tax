using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TaxBuddy.TestSupport;
using TaxBuddy.Web.Application.Chat;
using TaxBuddy.Web.Application.Work;
using TaxBuddy.Web.Domain;
using TaxBuddy.Web.Tests.Support;

namespace TaxBuddy.Web.Tests;

/// <summary>
/// F18, loading and busy feedback, as the server sends it (LF01, LF04, LF05, LF09; PRD D33, D36). The page script
/// does the rest, which a browser check covers (TP28): it shows the page-move bar, makes a data-busy button busy after
/// its form is sent, and disables the data-needs-connection buttons while the connection notice shows.
/// </summary>
public sealed class LoadingFeedbackTests(EmptyAppFixture app) : IClassFixture<EmptyAppFixture>
{
    [DatabaseFact]
    public async Task Every_page_carries_the_page_move_bar_hidden_until_the_script_shows_it()
    {
        foreach (var page in new[] { "/", "/about" })
        {
            var html = await app.Factory.CreateHttpsClient().GetHtmlAsync(page);
            // The layout's elements also carry its CSS-isolation attribute (b-…).
            Assert.Matches("""<div class="pagebar" data-pagebar(="")? data-permanent(="")? hidden(="")? role="status"[^>]*><span class="sr-only"[^>]*>Loading the page…</span></div>""", html);
        }

        // LF02: the directory marks the region the script dims while a sort or page link loads.
        Assert.Matches("""<div data-dir-results(="")? role="region"[^>]*>""", await app.Factory.CreateHttpsClient().GetHtmlAsync("/"));
    }

    [DatabaseFact]
    public async Task Continue_with_Google_carries_its_busy_label()
    {
        var html = await app.Factory.CreateHttpsClient().GetHtmlAsync("/signin");
        AssertBusyButton(html, @"<svg class=""provider-mark""[\s\S]*?</svg>\s*Continue with Google", "Redirecting to Google…");
    }

    [DatabaseFact]
    public async Task The_profile_editors_Save_and_account_deletion_carry_their_busy_labels()
    {
        var (accountant, _) = await RegisterAsync(AccountRole.Accountant, "Andrea Lim");
        AssertBusyButton(await accountant.GetHtmlAsync("/account/profile"), "Save profile", "Saving…");

        var (client, _) = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        AssertBusyButton(await client.GetHtmlAsync("/account/delete?step=confirm"), "Delete my account", "Deleting…");
    }

    [DatabaseFact]
    public async Task A_service_upload_carries_its_busy_label()
    {
        var (_, accountantId) = await RegisterAsync(AccountRole.Accountant, "Nina Ocampo");
        var profile = await ListProfileAsync(accountantId);
        var (client, clientId) = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        Guid service;
        using (var scope = app.Factory.Services.CreateScope())
        {
            var work = scope.ServiceProvider.GetRequiredService<WorkService>();
            service = (await work.RequestAsync(new ChatViewer(clientId, AccountRole.Client), profile, "Bookkeeping")).EngagementId!.Value;
            Assert.Equal(WorkOutcome.Done, await work.AcceptAsync(new ChatViewer(accountantId, AccountRole.Accountant), service));
        }

        AssertBusyButton(await client.GetHtmlAsync($"/work/{service}"), "Upload document", "Uploading…");
    }

    [DatabaseFact]
    public async Task A_chat_page_draws_its_block_buttons_disabled_until_the_panel_is_live()
    {
        // LF04: the prerendered panel's menu and the static phone menu. The panel enables its own once interactive, and
        // its script enables the static one.
        var (accountant, accountantId) = await RegisterAsync(AccountRole.Accountant, "Nina Ocampo");
        var profile = await ListProfileAsync(accountantId);
        var (_, clientId) = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        using var scope = app.Factory.Services.CreateScope();
        var sent = await scope.ServiceProvider.GetRequiredService<ChatService>()
            .SendAsync(new ChatViewer(clientId, AccountRole.Client), null, profile, Guid.NewGuid(), "Hi! Can you help with my books?");
        Assert.Equal(SendOutcome.Sent, sent.Outcome);

        var html = await accountant.GetHtmlAsync($"/chats/{sent.ConversationId:D}");

        var blocks = Regex.Matches(html, """<button type="button" class="danger" data-chat-action="block"[^>]*>""").Select(m => m.Value).ToList();
        Assert.Equal(2, blocks.Count); // the panel's menu (desktop) and the app bar's (phones)
        Assert.All(blocks, b => Assert.Matches("""\sdata-needs-connection(="")?\sdisabled(="")?[\s>]""", b));
    }

    /// <summary>The button marked data-busy, holding a BusyLabel: the idle words showing, the busy ones hidden beside them.</summary>
    private static void AssertBusyButton(string html, string idlePattern, string busy) =>
        Assert.Matches($"""<button[^>]*\sdata-busy(="")?[^>]*><span class="label-stack"><span>{idlePattern}</span><span aria-hidden="true"><span class="spin" aria-hidden="true"></span>{Regex.Escape(busy)}</span></span></button>""", html);

    private async Task<(HttpClient Client, Guid Id)> RegisterAsync(AccountRole role, string name)
    {
        var client = app.Factory.CreateHttpsClient();
        var email = $"{Guid.NewGuid():N}@example.test";
        await TestAccounts.RegisterAsync(client, role, name, email);
        await using var db = app.Schema.CreateContext();
        return (client, (await db.Users.SingleAsync(u => u.Email == email)).Id);
    }

    private async Task<AccountantId> ListProfileAsync(Guid owner)
    {
        var profile = AccountantProfile.CreateFor(owner, "Nina Ocampo", "nina@example.test");
        profile.Edit("Nina Ocampo", "Certified Public Accountant", "Taguig City", "Synthetic summary.", "nina@example.test", null, null, true);
        profile.ReplaceServices([("Bookkeeping", "")]);
        profile.MarkSaved();
        await using var db = app.Schema.CreateContext();
        db.AccountantProfiles.Add(profile);
        await db.SaveChangesAsync();
        return profile.Id;
    }
}
