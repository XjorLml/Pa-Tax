using System.Net;
using Microsoft.EntityFrameworkCore;
using TaxBuddy.TestSupport;
using TaxBuddy.Web.Account;
using TaxBuddy.Web.Domain;
using TaxBuddy.Web.Tests.Support;
using static TaxBuddy.Web.Tests.Support.FormPosts;

namespace TaxBuddy.Web.Tests;

/// <summary>
/// F02 BD26 and BD27 (2026-12-18): the top bar's account menu, the browser's popover, and its search form to the
/// directory. Markup only; opening, closing and focus are checked in a browser (prototype checker, running site).
/// </summary>
public sealed class TopBarTests(EmptyAppFixture app) : IClassFixture<EmptyAppFixture>
{
    [DatabaseFact]
    public async Task BD26a_A_client_gets_the_menu_with_account_help_and_sign_out_and_the_link_stays()
    {
        var client = app.Factory.CreateHttpsClient();
        await TestAccounts.RegisterAsync(client, AccountRole.Client, "Olive Reyes", $"{Guid.NewGuid():N}@example.test");

        var html = await client.GetHtmlAsync("/workspace");
        var menu = Menu(html);

        // The link stays for browsers without popover; the button opens the menu where they have it (app.css).
        Assert.Contains("""<a class="userlink " href="/account">""", html);
        Assert.Contains("""<button type="button" class="userlink userbtn" popovertarget="account-menu">""", html);
        // F02 BD28: the avatar alone on screen; the name still names the link and the button.
        Assert.Contains("""<span class="sr-only">Olive Reyes</span><span class="sr-only">, account menu</span>""", html);
        Assert.Matches("""<a class="userlink " href="/account">\s*<span class="avatar[^"]*" aria-hidden="true">[^<]*</span>\s*<span class="sr-only">Olive Reyes</span>""", html);
        // F02 BD32: the button's chevron sits on its own disc over the avatar's edge.
        Assert.Matches("""<span class="userchev"><svg [^>]*width="14"[^>]*aria-hidden="true"[^>]*>""", html);
        Assert.Contains("""<p class="acct-who"><strong>Olive Reyes</strong><small>Client</small></p>""", menu);
        Assert.Contains("Account</a>", menu);
        Assert.Contains("""<a href="/help">""", menu);
        Assert.DoesNotContain("/account/profile", menu);
        Assert.Contains($"""<form method="post" action="{AccountEndpoints.SignOutPath}">""", menu);
        Assert.Contains("__RequestVerificationToken", menu);

        // On Account the button carries the current mark and the menu's Account link is the current page.
        var account = Menu(await client.GetHtmlAsync("/account"));
        Assert.Contains("""<a href="/account" aria-current="page">""", account);
        Assert.Contains("data-current", await client.GetHtmlAsync("/account"));
        Assert.DoesNotContain("data-current", html);
    }

    [DatabaseFact]
    public async Task BD26a_An_accountant_gets_their_profile_and_a_visitor_no_menu()
    {
        var client = app.Factory.CreateHttpsClient();
        await TestAccounts.RegisterAsync(client, AccountRole.Accountant, "Nina Ocampo", $"{Guid.NewGuid():N}@example.test");

        var menu = Menu(await client.GetHtmlAsync("/account/profile"));

        Assert.Contains("<small>Accountant</small>", menu);
        Assert.Contains("""<a href="/account/profile" aria-current="page">""", menu);
        Assert.Contains("My profile and portfolio</a>", menu);

        var visitor = await app.Factory.CreateHttpsClient().GetHtmlAsync("/about");
        Assert.DoesNotContain("account-menu", visitor);
        Assert.DoesNotContain("userbtn", visitor);
    }

    [DatabaseFact]
    public async Task BD26c_Sign_out_from_the_menu_ends_the_session()
    {
        var client = app.Factory.CreateHttpsClient();
        await TestAccounts.RegisterAsync(client, AccountRole.Client, "Fe Santos", $"{Guid.NewGuid():N}@example.test");
        var menu = Menu(await client.GetHtmlAsync("/workspace"));

        var signedOut = await client.PostAsync(AccountEndpoints.SignOutPath, Form(Token(menu)));

        Assert.Equal(HttpStatusCode.Redirect, signedOut.StatusCode);
        Assert.Equal("/?notice=signed-out", Target(signedOut));
        Assert.DoesNotContain("Fe Santos", await client.GetHtmlAsync("/about"));
    }

    [DatabaseFact]
    public async Task BD27_The_search_is_on_every_page_but_the_directory_and_sends_its_words_there()
    {
        var visitor = app.Factory.CreateHttpsClient();

        var about = await visitor.GetHtmlAsync("/about");
        Assert.Contains("""<form class="topsearch" role="search" method="get" action="/">""", about);
        Assert.Contains("""<label for="top-q" class="sr-only">Search accountants</label>""", about);
        Assert.Contains("""<input id="top-q" type="search" name="q" placeholder="Name, city or service" autocomplete="off">""", about);
        Assert.DoesNotContain("topsearch", await visitor.GetHtmlAsync("/"));

        // The form's GET lands on the directory with the words in its own field (BD27a); empty gives the full directory.
        await app.Schema.ClearAsync();
        var cebu = await visitor.GetHtmlAsync("/?q=cebu");
        Assert.DoesNotContain("topsearch", cebu);
        Assert.Contains("<input id=\"q\" name=\"q\" type=\"search\" value=\"cebu\"", cebu);
        Assert.Equal(HttpStatusCode.OK, (await visitor.GetAsync("/?q=")).StatusCode);
    }

    private static string Menu(string html)
    {
        var from = html.IndexOf("""<div id="account-menu" class="acct-menu" popover""", StringComparison.Ordinal);
        Assert.True(from >= 0, "No account menu on the page.");
        return html[from..html.IndexOf("</div>", from, StringComparison.Ordinal)];
    }
}
