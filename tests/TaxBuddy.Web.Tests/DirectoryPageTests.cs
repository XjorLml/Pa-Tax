using System.Net;
using System.Text.RegularExpressions;
using TaxBuddy.TestSupport;
using TaxBuddy.Web.Tests.Support;

namespace TaxBuddy.Web.Tests;

/// <summary>F01 directory page through the whole app (FT01–FT03, FT07; TP01). Seed data: 8 listed, 1 without consent.</summary>
public sealed class DirectoryPageTests(SeededAppFixture app) : IClassFixture<SeededAppFixture>
{
    internal static readonly string[] SeededNamesAToZ =
    [
        "Andrea Villanueva", "Benjie Ramos", "Carla Mendoza", "Daniel Cruz",
        "Elaine Navarro", "Francis Lim", "Grace Tan", "Hannah de Guzman",
    ];

    [DatabaseFact]
    public async Task First_response_holds_the_listed_accountants_in_order_with_title_and_canonical_address()
    {
        var response = await app.Factory.CreateClient().GetAsync("/");
        var html = await response.ReadHtmlAsync();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains("<title>Find an accountant · Tax Buddy</title>", html);
        Assert.Matches("""<link rel="canonical" href="http://localhost/"\s*/?>""", html);
        Assert.Contains("""<meta name="description" content="Browse accountants""", html);
        AssertInOrder(html, SeededNamesAToZ);
        Assert.DoesNotContain("""<nav class="pager" """.Trim(), html); // 12 a page (PRD D05): the 8 fit on one page
        Assert.DoesNotContain("Sam Aquino", html); // no consent: never listed (BR01)
        Assert.Contains("8 accountants", html);
        // FT01: no sign-in prompt. Since F04 the header has a "Sign in" link, which is navigation, not a prompt
        // (F04 spec, recorded clarification); no text asks the visitor to sign in to browse.
        Assert.DoesNotContain("Sign in to", html, StringComparison.OrdinalIgnoreCase);
        Assert.Contains(">Sign in</a>", html);
        // Prototype howHTML, in the phone toggle and the wide-screen section (2026-11-24, since For accountants exists).
        const string forAccountants = """<p class="hero-foot">Are you an accountant? <a href="/for-accountants">See how listing works</a></p>""";
        Assert.Equal(2, html.Split(forAccountants).Length - 1);
        Assert.Matches("""<a href="/" class="active" aria-current="page"[^>]*>Find an accountant</a>""", html);
    }

    [DatabaseFact]
    public async Task No_match_is_distinct_and_offers_a_way_back()
    {
        var html = await app.Factory.CreateClient().GetHtmlAsync("/?q=zzzz-no-match");

        Assert.Contains("No matches", html);
        Assert.Contains("“zzzz-no-match”", html);
        Assert.Contains("Clear search and filter", html);
        Assert.DoesNotContain("No accountants listed yet", html);
        Assert.Contains("""value="zzzz-no-match" """.Trim(), html); // the search box shows what was searched
    }

    [DatabaseFact]
    public async Task Service_filter_and_search_combine_and_stay_in_page_links()
    {
        var client = app.Factory.CreateClient();
        var payroll = await client.GetHtmlAsync("/?service=Payroll");
        var payrollCebu = await client.GetHtmlAsync("/?q=cebu&service=Payroll");

        Assert.Contains("3 accountants for Payroll", payroll);
        AssertInOrder(payroll, ["Benjie Ramos", "Carla Mendoza", "Hannah de Guzman"]);
        Assert.DoesNotContain("Andrea Villanueva", payroll);
        Assert.Contains("1 accountant for Payroll matching “cebu”", payrollCebu);
        Assert.Contains("""<link rel="canonical" href="http://localhost/?q=cebu&service=Payroll" """.Trim(), payrollCebu);
        Assert.Matches("""<button type="submit" name="service" value="Payroll" class="chip" aria-pressed="true">""", payroll);
    }

    [DatabaseFact]
    public async Task Search_form_is_a_plain_get_form_that_works_without_script()
    {
        var html = await app.Factory.CreateClient().GetHtmlAsync("/");

        Assert.Matches("""<form method="get" action="/" role="search"[^>]*>""", html);
        Assert.Matches("""<input id="q" name="q" type="search"[^>]*>""", html);
        Assert.Matches("""<select id="service" name="service"[^>]*>""", html);
        // Source order: menu, then Search, then service buttons (SDD render modes; Styles/app.css .dir-form).
        var menu = html.IndexOf("""name="service" class="min-h-11""", StringComparison.Ordinal);
        var search = html.IndexOf("""class="btn btn-primary dir-submit">Search</button>""", StringComparison.Ordinal);
        var firstChip = html.IndexOf("""<button type="submit" name="service" value class="chip" """.Trim(), StringComparison.Ordinal);
        Assert.True(menu > 0 && search > menu && firstChip > search, $"menu {menu}, search {search}, chips {firstChip}");
    }

    [DatabaseFact]
    public async Task Two_service_values_redirect_to_the_one_value_address()
    {
        var response = await app.Factory.CreateClientWithoutRedirects().GetAsync("/?q=&service=Audit&service=Payroll");

        Assert.True(response.StatusCode is HttpStatusCode.Redirect or HttpStatusCode.Found or HttpStatusCode.SeeOther,
            $"Expected a redirect, got {(int)response.StatusCode}");
        var location = response.Headers.Location?.OriginalString ?? "";
        Assert.True(location == "/?service=Payroll" || location.EndsWith("localhost/?service=Payroll", StringComparison.Ordinal), location);
    }

    [DatabaseFact]
    public async Task Unknown_and_malformed_values_are_ignored()
    {
        var response = await app.Factory.CreateClient().GetAsync("/?service=Crypto&page=abc&sort=price&extra=1");
        var html = await response.ReadHtmlAsync();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains("8 accountants", html);
        Assert.Matches("""<link rel="canonical" href="http://localhost/"\s*/?>""", html);
    }

    [DatabaseFact]
    public async Task Public_pages_ask_not_to_be_indexed_until_D19()
    {
        var response = await app.Factory.CreateClient().GetAsync("/");
        var html = await response.ReadHtmlAsync();

        Assert.Equal("noindex, nofollow", string.Join(",", response.Headers.GetValues("X-Robots-Tag")));
        Assert.Contains("""<meta name="robots" content="noindex, nofollow" """.Trim(), html);
    }

    internal static int Count(string html, string text) => Regex.Matches(html, Regex.Escape(text)).Count;

    internal static void AssertInOrder(string html, IEnumerable<string> names)
    {
        var last = -1;
        foreach (var name in names)
        {
            var at = html.IndexOf(name, StringComparison.Ordinal);
            Assert.True(at > last, $"'{name}' is missing or out of order");
            last = at;
        }
    }
}

/// <summary>
/// FT03 and F02 BD18 at 12 accountants a page (PRD D05, decided 2026-12-04). The seed's 8 fit on one page, so this class
/// adds 6 synthetic accountants to its own schema, after the seed's names, to make two pages of 12 and 2.
/// </summary>
public sealed class DirectoryPagesTests(SeededAppFixture app) : IClassFixture<SeededAppFixture>
{
    private static readonly string[] AddedNamesAToZ =
        ["Irene Bautista", "Jomar Castillo", "Katrina Domingo", "Leo Esguerra", "Mika Flores", "Noel Gonzales"];

    [DatabaseFact]
    public async Task Page_two_has_the_rest_and_every_accountant_appears_once()
    {
        await app.Schema.AddAsync([.. AddedNamesAToZ.Select(name => Profiles.Listed(name))]);
        string[] all = [.. DirectoryPageTests.SeededNamesAToZ, .. AddedNamesAToZ];
        var client = app.Factory.CreateClient();
        var first = await client.GetHtmlAsync("/");
        var second = await client.GetHtmlAsync("/?page=2");

        // F02 BD18 (2026-12-04): numbered pages between Previous and Next, with the range under them. At the ends Previous
        // and Next are dimmed and aren't links.
        Assert.Contains("14 accountants", first);
        Assert.Contains("""rel="next" href="/?page=2" """.Trim(), first);
        Assert.Matches("""<a class="pager-num" href="/" aria-label="Page 1" aria-current="page">1</a>""", first);
        Assert.Matches("""<a class="pager-num" href="/\?page=2" aria-label="Page 2">2</a>""", first);
        Assert.Matches("""<a class="btn btn-sm pager-step" role="link" aria-disabled="true">(?:(?!</a>).)*Previous</span></a>""", first);
        Assert.Contains("""<p class="pager-range">Accountants 1–12 of 14</p>""", first);
        Assert.Contains("""rel="prev" href="/" """.Trim(), second);
        Assert.Matches("""<a class="pager-num" href="/\?page=2" aria-label="Page 2" aria-current="page">2</a>""", second);
        Assert.Matches("""<a class="btn btn-sm pager-step" role="link" aria-disabled="true"><span class="pager-word">Next</span>""", second);
        Assert.Contains("""<p class="pager-range">Accountants 13–14 of 14</p>""", second);
        Assert.DoesNotContain("Page 1 of 2", first);
        DirectoryPageTests.AssertInOrder(first, all.Take(12));
        DirectoryPageTests.AssertInOrder(second, all.Skip(12));
        foreach (var name in all)
        {
            // On exactly one page. The added cards' synthetic summaries repeat the name, so this doesn't count occurrences.
            Assert.True(first.Contains(name, StringComparison.Ordinal) ^ second.Contains(name, StringComparison.Ordinal), name);
        }
    }
}

/// <summary>FT02: an empty directory says so, distinctly from "no match".</summary>
public sealed class EmptyDirectoryTests(EmptyAppFixture app) : IClassFixture<EmptyAppFixture>
{
    [DatabaseFact]
    public async Task Empty_directory_has_its_own_message()
    {
        var html = await app.Factory.CreateClient().GetHtmlAsync("/");
        var searched = await app.Factory.CreateClient().GetHtmlAsync("/?q=andrea");

        Assert.Contains("No accountants listed yet", html);
        Assert.DoesNotContain("No matches", html);
        Assert.Contains("No accountants listed yet", searched);
    }
}
