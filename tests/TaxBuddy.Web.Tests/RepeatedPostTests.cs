using System.Net;
using System.Net.Http.Headers;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TaxBuddy.TestSupport;
using TaxBuddy.Web.Account;
using TaxBuddy.Web.Application.Chat;
using TaxBuddy.Web.Application.Reviews;
using TaxBuddy.Web.Application.Work;
using TaxBuddy.Web.Domain;
using TaxBuddy.Web.Services;
using TaxBuddy.Web.Services.Email;
using TaxBuddy.Web.Tests.Support;
using static TaxBuddy.Web.Tests.Support.FormPosts;

namespace TaxBuddy.Web.Tests;

/// <summary>
/// PRD D31 (2026-11-25): every static form sent twice, as a double click sends it. The change is stored once, and both
/// answers lead where the first one should: never an error, a refusal or a conflict. The second post of a double click
/// leaves before the first answer arrives, so it carries the cookies the page had, even where the first answer changes
/// the session (registering, agreeing, signing out, deleting the account); see <see cref="PostTwiceAsync"/>. The service
/// page's forms are in <see cref="ClientServicesTests"/>, the upload and document removal in <see cref="ServiceDocumentsTests"/>.
/// </summary>
public sealed class RepeatedPostTests(EmptyAppFixture app) : IClassFixture<EmptyAppFixture>
{
    private const string SessionCookie = ".AspNetCore.Identity.Application=";

    [DatabaseFact]
    public async Task Signing_out_twice_ends_on_the_home_page_both_times()
    {
        var person = await RegisterAsync(AccountRole.Client, "Fe Santos");
        var tab = await OpenAsync(person.Session, "/account");

        await AssertBothGoAsync(await PostTwiceAsync(tab, AccountEndpoints.SignOutPath, () => Form(Token(tab.Html))), "/");
    }

    [DatabaseFact]
    public async Task Registering_twice_from_one_page_creates_one_account()
    {
        var client = app.Factory.CreateHttpsClient();
        var key = Guid.NewGuid().ToString("N");
        var email = $"{key}@example.test";
        var arrived = await client.GetAsync(TestExternalSignIn.Address(key, email, "Lea Cruz"));
        Assert.Equal(HttpStatusCode.NoContent, arrived.StatusCode);
        var callback = await client.GetAsync(AccountEndpoints.CallbackPath + "?returnUrl=%2Fterms");
        var tab = await OpenAsync(Merge("", Cookies(arrived).Concat(Cookies(callback))), AccountEndpoints.RegisterPageAddress("/terms"));
        var fields = HiddenFields(tab.Html, "How will you use Tax Buddy?");
        fields["Form.Role"] = AccountRoles.ValueOf(AccountRole.Client);
        fields["Form.Agree"] = "true";

        await AssertBothGoAsync(await PostTwiceAsync(tab, AccountEndpoints.RegisterPath, () => new FormUrlEncodedContent(fields)), "/terms");
        await using var db = app.Schema.CreateContext();
        Assert.Equal(1, await db.Users.CountAsync(u => u.Email == email));
    }

    [DatabaseFact]
    public async Task Agreeing_to_new_terms_twice_returns_to_the_page_both_times()
    {
        var person = await RegisterAsync(AccountRole.Client, "Rina Cruz");
        await using (var db = app.Schema.CreateContext())
        {
            (await db.Users.SingleAsync(u => u.Id == person.Id)).AgreedTermsVersion = "2000-01-01";
            await db.SaveChangesAsync();
        }

        var tab = await OpenAsync(await SignInAgainAsync(person), TermsAgreement.AgreePageAddress("/chats"));
        var fields = HiddenFields(tab.Html, "We've updated our terms");
        fields["Form.Agree"] = "true";

        await AssertBothGoAsync(await PostTwiceAsync(tab, TermsAgreement.AgreePath, () => new FormUrlEncodedContent(fields)), "/chats");
        await using var after = app.Schema.CreateContext();
        Assert.Equal(LegalText.CurrentVersion, (await after.Users.SingleAsync(u => u.Id == person.Id)).AgreedTermsVersion);
    }

    [DatabaseFact]
    public async Task Deleting_the_account_twice_deletes_it_once_and_says_so_both_times()
    {
        const string confirm = "/account/delete?step=confirm";
        var person = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        var tab = await OpenAsync(person.Session, confirm);

        await AssertBothGoAsync(await PostTwiceAsync(tab, confirm, () => new FormUrlEncodedContent(HiddenFields(tab.Html, "Are you sure?"))), "/account/delete?done=1");
        await using var db = app.Schema.CreateContext();
        Assert.NotNull((await db.Users.SingleAsync(u => u.Id == person.Id)).DeletedAt);
    }

    [DatabaseFact]
    public async Task Saving_client_details_twice_says_saved_both_times()
    {
        const string edit = "/account?edit=details";
        var person = await RegisterAsync(AccountRole.Client, "Maria Santos");
        var tab = await OpenAsync(person.Session, edit);
        var fields = HiddenFields(tab.Html, "Edit your details");
        fields["DetailsForm.Name"] = "Maria Santos";
        fields["DetailsForm.Phone"] = "+63 917 000 0000";
        fields["DetailsForm.City"] = "Pasig City";
        fields["DetailsForm.BusinessName"] = "Santos Bakery";

        await AssertBothGoAsync(await PostTwiceAsync(tab, edit, () => new FormUrlEncodedContent(fields)), "/account?details=saved");
        await using var db = app.Schema.CreateContext();
        Assert.Equal("Pasig City", (await db.Users.SingleAsync(u => u.Id == person.Id)).City);
    }

    [DatabaseFact]
    public async Task Saving_the_profile_editor_twice_says_saved_both_times()
    {
        // The second post carries the version from before the first save.
        const string editor = "/account/profile";
        var person = await RegisterAsync(AccountRole.Accountant, "Andrea Lim");
        var tab = await OpenAsync(person.Session, editor);
        var fields = HiddenFields(tab.Html, """<div class="checklist">""");
        fields["Form.DisplayName"] = "Andrea Lim";
        fields["Form.Title"] = "Certified Public Accountant";
        fields["Form.City"] = "Makati City";
        fields["Form.Summary"] = "Clean books, filed on time.";
        fields["Form.Email"] = "andrea.contact@example.test";
        fields["Form.ConsentToShowContact"] = "true";
        fields["Form.Services[0].Name"] = "Bookkeeping";
        fields["Form.Services[0].Description"] = "Monthly books for small firms.";
        fields["command"] = "save";

        await AssertBothGoAsync(await PostTwiceAsync(tab, editor, () => new FormUrlEncodedContent(fields)), "/account/profile?saved=1");
        await using var db = app.Schema.CreateContext();
        Assert.Equal(1, await db.AccountantProfiles.CountAsync(p => p.OwnerAccountId == person.Id));
    }

    [DatabaseFact]
    public async Task Posting_a_review_twice_stores_one_review()
    {
        var (profile, client, _) = await RepliedAsync();
        var tab = await OpenAsync(client.Session, $"/accountants/{profile}/review");
        var values = HiddenFields(tab.Html, "Write a review</h1>");
        values["command"] = "save";
        values["Form.Stars"] = "5";
        values["Form.Text"] = "Clear monthly reports.";

        var answers = await PostTwiceAsync(tab, $"/accountants/{profile}/review", () => new FormUrlEncodedContent(values));

        Assert.Equal($"/accountants/{profile}?saved=review-posted", Path(answers[0]));
        Assert.Matches($@"^/accountants/{profile}\?saved=review-(posted|updated)$", Path(answers[1])); // "updated" is true too
        await using var db = app.Schema.CreateContext();
        Assert.Equal(1, await db.Reviews.CountAsync(r => r.AccountantId == profile));
    }

    [DatabaseFact]
    public async Task Deleting_a_review_twice_says_deleted_both_times()
    {
        var (profile, client, _) = await RepliedAsync();
        await ReviewAsync(client.Id, profile);
        var tab = await OpenAsync(client.Session, $"/accountants/{profile}/review");
        var values = HiddenFields(tab.Html, "Write a review</h1>");
        values["command"] = "delete";

        await AssertBothGoAsync(await PostTwiceAsync(tab, $"/accountants/{profile}/review", () => new FormUrlEncodedContent(values)), $"/accountants/{profile}?saved=review-deleted");
        await using var db = app.Schema.CreateContext();
        Assert.False(await db.Reviews.AnyAsync(r => r.AccountantId == profile));
    }

    [DatabaseFact]
    public async Task Replying_to_a_review_twice_says_saved_both_times()
    {
        var (profile, client, accountant) = await RepliedAsync();
        await ReviewAsync(client.Id, profile);
        Guid reviewId;
        await using (var db = app.Schema.CreateContext())
        {
            reviewId = (await db.Reviews.SingleAsync(r => r.AccountantId == profile)).Id;
        }

        var address = $"/accountants/{profile}?reply={reviewId:D}";
        var tab = await OpenAsync(accountant.Session, address);
        var values = new Dictionary<string, string>
        {
            ["__RequestVerificationToken"] = Token(tab.Html), ["_handler"] = "reply", ["Reply.ReviewId"] = reviewId.ToString("D"), ["Reply.Text"] = "Thank you!",
        };

        await AssertBothGoAsync(await PostTwiceAsync(tab, address, () => new FormUrlEncodedContent(values)), $"/accountants/{profile}?saved=reply");
        await using var after = app.Schema.CreateContext();
        Assert.Equal("Thank you!", (await after.Reviews.SingleAsync(r => r.Id == reviewId)).ReplyText);
    }

    [DatabaseFact]
    public async Task Reporting_twice_stores_one_report_and_thanks_both_times()
    {
        var (_, profile) = await ListedAccountantAsync();
        var client = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        var address = $"/report/profile/{profile}";
        var tab = await OpenAsync(client.Session, address);
        var values = HiddenFields(tab.Html, "Reports go to the Tax Buddy team");
        values["Form.Reason"] = "FakeOrMisleading";

        await AssertBothGoAsync(await PostTwiceAsync(tab, address, () => new FormUrlEncodedContent(values)), $"/accountants/{profile}?reported=profile");
        await using var db = app.Schema.CreateContext();
        Assert.Equal(1, await db.Reports.CountAsync(r => r.ReporterAccountId == client.Id && r.ProfileId == profile));
    }

    [DatabaseFact]
    public async Task A_different_report_from_an_older_page_is_still_refused()
    {
        // RB04: one report per person and item. Only the same reason and text count as the form sent again.
        var (_, profile) = await ListedAccountantAsync();
        var client = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        var address = $"/report/profile/{profile}";
        var tab = await OpenAsync(client.Session, address);
        var values = HiddenFields(tab.Html, "Reports go to the Tax Buddy team");
        values["Form.Reason"] = "FakeOrMisleading";
        await AssertBothGoAsync([await SendAsync(tab.Cookies, HttpMethod.Post, address, new FormUrlEncodedContent(values))], $"/accountants/{profile}?reported=profile");

        values["Form.Reason"] = "SpamOrScam";
        var other = await SendAsync(tab.Cookies, HttpMethod.Post, address, new FormUrlEncodedContent(values));

        Assert.Equal(HttpStatusCode.Conflict, other.StatusCode);
        Assert.Contains("You've already reported this", await other.ReadHtmlAsync());
        await using var db = app.Schema.CreateContext();
        Assert.Equal(ReportReason.FakeOrMisleading, (await db.Reports.SingleAsync(r => r.ReporterAccountId == client.Id && r.ProfileId == profile)).Reason);
    }

    [DatabaseFact]
    public async Task Adding_an_accountant_twice_says_added_both_times()
    {
        var (_, profile) = await ListedAccountantAsync();
        var client = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        var tab = await OpenAsync(client.Session, $"/accountants/{profile}");

        await AssertBothGoAsync(await PostTwiceAsync(tab, WorkEndpoints.SavedPath, () => new FormUrlEncodedContent(HiddenFields(tab.Html, "work-profile-actions"))),
            $"/accountants/{profile}?saved=added");
        await using var db = app.Schema.CreateContext();
        Assert.Equal(1, await db.SavedAccountants.CountAsync(s => s.ClientAccountId == client.Id));
    }

    [DatabaseFact]
    public async Task Removing_an_accountant_from_my_list_twice_returns_to_the_list_both_times()
    {
        var (_, profile) = await ListedAccountantAsync();
        var client = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        var added = await OpenAsync(client.Session, $"/accountants/{profile}");
        await AssertBothGoAsync([await SendAsync(added.Cookies, HttpMethod.Post, WorkEndpoints.SavedPath, new FormUrlEncodedContent(HiddenFields(added.Html, "work-profile-actions")))],
            $"/accountants/{profile}?saved=added");
        var tab = await OpenAsync(client.Session, "/workspace");

        var answers = await PostTwiceAsync(tab, WorkEndpoints.SavedPath, () => new FormUrlEncodedContent(HiddenFields(tab.Html, "No services requested yet.")));

        var first = await AnswerAsync(answers[0]);
        Assert.StartsWith("/workspace", first);
        Assert.Equal(first, await AnswerAsync(answers[1]));
        await using var db = app.Schema.CreateContext();
        Assert.False(await db.SavedAccountants.AnyAsync(s => s.ClientAccountId == client.Id));
    }

    [DatabaseFact]
    public async Task Requesting_a_service_twice_opens_one_service()
    {
        var (accountant, profile) = await ListedAccountantAsync();
        var client = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        var address = $"/accountants/{profile}/request-service";
        var tab = await OpenAsync(client.Session, address);
        var fields = HiddenFields(tab.Html, "will review your request");
        fields["Form.Service"] = "Bookkeeping";

        var answers = await PostTwiceAsync(tab, address, () => new FormUrlEncodedContent(fields));

        await AssertOneServiceAsync(answers, client.Id, accountant.Id, "Bookkeeping", "requested");
    }

    [DatabaseFact]
    public async Task Adding_a_service_for_a_client_twice_opens_one_service()
    {
        var (accountant, profile) = await ListedAccountantAsync();
        var client = await RegisterAsync(AccountRole.Client, "Olive Reyes");
        using (var scope = app.Factory.Services.CreateScope())
        {
            var work = scope.ServiceProvider.GetRequiredService<WorkService>();
            var requested = await work.RequestAsync(new ChatViewer(client.Id, AccountRole.Client), profile, "Bookkeeping");
            Assert.Equal(WorkOutcome.Done, await work.AcceptAsync(new ChatViewer(accountant.Id, AccountRole.Accountant), requested.EngagementId!.Value));
        }

        var address = $"/clients/{client.Id}";
        var tab = await OpenAsync(accountant.Session, address);
        var fields = HiddenFields(tab.Html, "Add a service for this client");
        fields["Form.Service"] = "Payroll";

        var answers = await PostTwiceAsync(tab, address, () => new FormUrlEncodedContent(fields));

        await AssertOneServiceAsync(answers, client.Id, accountant.Id, "Payroll", "added");
    }

    [DatabaseFact]
    public async Task Turning_emails_off_twice_returns_to_account_both_times()
    {
        var (accountant, _) = await ListedAccountantAsync();
        var tab = await OpenAsync(accountant.Session, "/account");

        await AssertBothGoAsync(await PostTwiceAsync(tab, EmailPreferences.EndpointPath, () => new FormUrlEncodedContent(HiddenFields(tab.Html, "Email notifications: On"))), "/account");
        await using var db = app.Schema.CreateContext();
        Assert.False((await db.Users.SingleAsync(u => u.Id == accountant.Id)).EmailNotifications);
    }

    [DatabaseFact]
    public async Task Turning_emails_back_on_twice_from_an_email_link_returns_to_the_link_page_both_times()
    {
        // The email's link turns them off at once, without signing in; the page it opens offers to turn them back on.
        var (accountant, _) = await ListedAccountantAsync();
        var link = app.Factory.Services.GetRequiredService<EmailLinks>().TurnOffPath(accountant.Id);
        var tab = await OpenAsync("", link);

        var answers = await PostTwiceAsync(tab, EmailPreferences.EndpointPath, () => new FormUrlEncodedContent(HiddenFields(tab.Html, "Notification emails are off")));

        var first = await AnswerAsync(answers[0]);
        Assert.StartsWith("/email/off?t=", first);
        Assert.Equal(first, await AnswerAsync(answers[1]));
        await using var db = app.Schema.CreateContext();
        Assert.True((await db.Users.SingleAsync(u => u.Id == accountant.Id)).EmailNotifications);
    }

    [DatabaseFact]
    public async Task Uploading_a_picture_twice_keeps_one_picture()
    {
        var person = await RegisterAsync(AccountRole.Client, "Rosa Lim");
        var tab = await OpenAsync(person.Session, "/account");
        var png = TestImages.Png();

        await AssertBothGoAsync(await PostTwiceAsync(tab, PictureEndpoints.UploadPath, () => PictureForm(tab.Html, png)), PathOf(PictureEndpoints.AccountAddress("saved")));
        Assert.Single(PictureObjects(person.Id));
    }

    [DatabaseFact]
    public async Task Removing_the_picture_twice_says_removed_both_times()
    {
        var person = await RegisterAsync(AccountRole.Client, "Rosa Lim");
        var upload = await OpenAsync(person.Session, "/account");
        await AssertBothGoAsync([await SendAsync(upload.Cookies, HttpMethod.Post, PictureEndpoints.UploadPath, PictureForm(upload.Html, TestImages.Png()))],
            PathOf(PictureEndpoints.AccountAddress("saved")));
        var tab = await OpenAsync(person.Session, "/account");

        await AssertBothGoAsync(await PostTwiceAsync(tab, PictureEndpoints.RemovePath, () => Form(Token(tab.Html))), PathOf(PictureEndpoints.AccountAddress("removed")));
        Assert.Empty(PictureObjects(person.Id));
    }

    [DatabaseFact]
    public async Task Choosing_a_theme_twice_returns_to_the_page_both_times()
    {
        var tab = await OpenAsync("", "/about");

        var answers = await PostTwiceAsync(tab, ThemePreference.EndpointPath, () => Form(Token(tab.Html), ("theme", "dark"), ("returnUrl", "/about")));

        await AssertBothGoAsync(answers, "/about");
        Assert.All(answers, a => Assert.Contains(Cookies(a), c => c.EndsWith("=dark", StringComparison.Ordinal)));
    }

    [DatabaseFact]
    public async Task Starting_Google_sign_in_twice_sends_both_to_Google()
    {
        var tab = await OpenAsync("", "/signin");

        var answers = await PostTwiceAsync(tab, AccountEndpoints.ExternalSignInPath, () => Form(Token(tab.Html), ("provider", "Google"), ("returnUrl", "/")));

        Assert.All(answers, a => Assert.StartsWith("https://accounts.google.com/", a.Headers.Location?.AbsoluteUri)); // Target() keeps only the path
    }

    /// <summary>A page as one browser tab holds it: the HTML, and the cookies the tab sent for it and was given back.</summary>
    private sealed record Tab(string Html, string Cookies);

    private sealed record Person(Guid Id, string Session, string Key, string Email, string Name);

    private async Task<Tab> OpenAsync(string cookies, string path)
    {
        var response = await SendAsync(cookies, HttpMethod.Get, path);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return new Tab(await response.ReadHtmlAsync(), Merge(cookies, Cookies(response)));
    }

    /// <summary>
    /// Sends the form twice as a double click does: the second post leaves before the first answer arrives, so both carry
    /// the tab's cookies, whatever the first answer sets. The server has handled the first by the time the second arrives.
    /// </summary>
    private async Task<HttpResponseMessage[]> PostTwiceAsync(Tab tab, string path, Func<HttpContent> form) =>
        [await SendAsync(tab.Cookies, HttpMethod.Post, path, form()), await SendAsync(tab.Cookies, HttpMethod.Post, path, form())];

    /// <summary>A request from a client that keeps no cookies of its own, so the given ones are exactly what it sends.</summary>
    private Task<HttpResponseMessage> SendAsync(string cookies, HttpMethod method, string path, HttpContent? content = null)
    {
        var request = new HttpRequestMessage(method, path) { Content = content };
        if (cookies.Length > 0)
        {
            request.Headers.Add("Cookie", cookies);
        }

        return app.Factory.CreateHttpsClient().SendAsync(request);
    }

    /// <summary>The cookies after a response: later values replace earlier ones of the same name, and deleted ones go.</summary>
    private static string Merge(string cookies, IEnumerable<string> set)
    {
        var jar = cookies.Split("; ", StringSplitOptions.RemoveEmptyEntries).ToDictionary(c => c[..c.IndexOf('=')], c => c);
        foreach (var cookie in set)
        {
            var name = cookie[..cookie.IndexOf('=')];
            if (cookie.Length == name.Length + 1)
            {
                jar.Remove(name);
            }
            else
            {
                jar[name] = cookie;
            }
        }

        return string.Join("; ", jar.Values);
    }

    private static string? Path(HttpResponseMessage response) => Path(Target(response));

    private static string? Path(string? target) => target?.Split('#')[0];

    private static string PathOf(string target) => target.Split('#')[0];

    private static async Task AssertBothGoAsync(HttpResponseMessage[] answers, string target)
    {
        foreach (var answer in answers)
        {
            Assert.Equal(target, await AnswerAsync(answer));
        }
    }

    /// <summary>
    /// Where an answer leads (its path), or for any other answer its status, its heading and any alert or status line,
    /// so a failure says what the person would have seen.
    /// </summary>
    private static async Task<string> AnswerAsync(HttpResponseMessage response)
    {
        if (Path(response) is { } path)
        {
            return path;
        }

        var html = await response.Content.ReadAsStringAsync();
        var said = Regex.Matches(html, """<h1[^>]*>(.*?)</h1>|role="(?:alert|status)"[^>]*>(.*?)</""", RegexOptions.Singleline)
            .Select(m => Regex.Replace(m.Groups[1].Value + m.Groups[2].Value, "<[^>]+>", "").Trim())
            .Where(s => s.Length > 0);
        return $"HTTP {(int)response.StatusCode}: {string.Join(" | ", said)}";
    }

    /// <summary>Both answers open the same new service; the second may say it already has a workspace, which is true.</summary>
    private async Task AssertOneServiceAsync(HttpResponseMessage[] answers, Guid clientId, Guid accountantId, string service, string done)
    {
        var first = await AnswerAsync(answers[0]);
        Assert.Matches($@"^/work/[0-9a-f-]{{36}}\?done={done}$", first);
        Assert.Matches($@"^{Regex.Escape(first[..first.IndexOf('?')])}\?done=({done}|existing)$", await AnswerAsync(answers[1]));
        await using var db = app.Schema.CreateContext();
        Assert.Equal(1, await db.ServiceEngagements.CountAsync(e => e.ClientAccountId == clientId && e.AccountantAccountId == accountantId && e.ServiceName == service));
    }

    private async Task<Person> RegisterAsync(AccountRole role, string name)
    {
        var client = app.Factory.CreateHttpsClient();
        var key = Guid.NewGuid().ToString("N");
        var email = $"{key}@example.test";
        Assert.Equal(HttpStatusCode.NoContent, (await client.GetAsync(TestExternalSignIn.Address(key, email, name))).StatusCode);
        await client.GetAsync(AccountEndpoints.CallbackPath + "?returnUrl=%2Fterms");
        var page = await client.GetHtmlAsync(AccountEndpoints.RegisterPageAddress("/terms"));
        var fields = HiddenFields(page, "How will you use Tax Buddy?");
        fields["Form.Role"] = AccountRoles.ValueOf(role);
        fields["Form.Agree"] = "true";
        var registered = await client.PostAsync(AccountEndpoints.RegisterPath, new FormUrlEncodedContent(fields));
        Assert.Equal("/terms", Target(registered));
        await using var db = app.Schema.CreateContext();
        var id = (await db.Users.SingleAsync(u => u.Email == email)).Id;
        return new Person(id, Cookies(registered).Single(c => c.StartsWith(SessionCookie, StringComparison.Ordinal)), key, email, name);
    }

    /// <summary>A returning sign-in, whose session carries the version the database holds; returns the new session cookie.</summary>
    private async Task<string> SignInAgainAsync(Person person)
    {
        var client = app.Factory.CreateHttpsClient();
        Assert.Equal(HttpStatusCode.NoContent, (await client.GetAsync(TestExternalSignIn.Address(person.Key, person.Email, person.Name))).StatusCode);
        var callback = await client.GetAsync(AccountEndpoints.CallbackPath + "?returnUrl=%2Fchats");
        Assert.Equal("/chats", Target(callback));
        return Cookies(callback).Single(c => c.StartsWith(SessionCookie, StringComparison.Ordinal));
    }

    private async Task<(Person Accountant, AccountantId Profile)> ListedAccountantAsync()
    {
        var accountant = await RegisterAsync(AccountRole.Accountant, "Nina Ocampo");
        var profile = AccountantProfile.CreateFor(accountant.Id, "Nina Ocampo", "nina@example.test");
        profile.Edit("Nina Ocampo", "Certified Public Accountant", "Taguig City", "Synthetic summary.", "nina@example.test", null, null, true);
        profile.ReplaceServices([("Bookkeeping", ""), ("Payroll", "")]);
        profile.MarkSaved();
        await using var db = app.Schema.CreateContext();
        db.AccountantProfiles.Add(profile);
        await db.SaveChangesAsync();
        return (accountant, profile.Id);
    }

    /// <summary>A listed accountant who has replied to a client in chat, so the client may review them (BR09).</summary>
    private async Task<(AccountantId Profile, Person Client, Person Accountant)> RepliedAsync()
    {
        var (accountant, profile) = await ListedAccountantAsync();
        var client = await RegisterAsync(AccountRole.Client, "Liza Flores");
        using var scope = app.Factory.Services.CreateScope();
        var chat = scope.ServiceProvider.GetRequiredService<ChatService>();
        var opened = await chat.SendAsync(new ChatViewer(client.Id, AccountRole.Client), null, profile, Guid.NewGuid(), "Hi! Can you help?");
        Assert.Equal(SendOutcome.Sent, opened.Outcome);
        Assert.Equal(SendOutcome.Sent, (await chat.SendAsync(new ChatViewer(accountant.Id, AccountRole.Accountant), opened.ConversationId, null, Guid.NewGuid(), "Yes, happy to.")).Outcome);
        return (profile, client, accountant);
    }

    private async Task ReviewAsync(Guid clientId, AccountantId profile)
    {
        using var scope = app.Factory.Services.CreateScope();
        var saved = await scope.ServiceProvider.GetRequiredService<ReviewService>()
            .SaveAsync(new ChatViewer(clientId, AccountRole.Client), profile, new ReviewForm { Stars = "5", Text = "Helpful." });
        Assert.Equal(ReviewOutcome.Posted, saved.Outcome);
    }

    /// <summary>Account's picture form as a browser posts it: multipart with its antiforgery token.</summary>
    private static MultipartFormDataContent PictureForm(string html, byte[] image)
    {
        var file = new ByteArrayContent(image);
        file.Headers.ContentType = new MediaTypeHeaderValue("image/png");
        return new MultipartFormDataContent { { new StringContent(Token(html)), "__RequestVerificationToken" }, { file, "picture", "photo.png" } };
    }

    private List<string> PictureObjects(Guid accountId) =>
        app.Factory.Pictures.Objects.Keys.Where(k => k.StartsWith($"users/{accountId:N}/", StringComparison.Ordinal)).ToList();
}
