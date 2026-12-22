using System.Buffers.Binary;
using System.Net;
using System.Text.RegularExpressions;
using TaxBuddy.Web.Tests.Support;

namespace TaxBuddy.Web.Tests;

/// <summary>F02 BD31c and BD31d: the icons in every page's head. The not-found page needs no database, so this runs without one.</summary>
public sealed class BrandIconTests : IDisposable
{
    private readonly TaxBuddyAppFactory factory = new(TaxBuddyAppFactory.UnreachableDatabase);

    [Fact]
    public async Task The_head_links_the_favicon_and_the_180_px_apple_touch_icon_and_both_are_served()
    {
        var client = factory.CreateHttpsClient();
        var html = await (await client.GetAsync("/no-such-page")).ReadHtmlAsync();

        var favicon = Regex.Match(html, """<link rel="icon" type="image/svg\+xml" href="([^"]+)""");
        var touch = Regex.Match(html, """<link rel="apple-touch-icon" href="([^"]+)""");
        Assert.True(favicon.Success && touch.Success, "The head lacks the favicon or the apple-touch icon.");
        // The pack's lockup is 266 x 60 (BD35), so the 161 px logo is 36 px tall: light and dark, in the top bar (BD36)
        // and in the footer.
        Assert.Equal(4, Regex.Matches(html, """width="161" height="36" alt="Tax Buddy" """.Trim()).Count);
        Assert.Matches("""<header class="topbar"[^>]*><a class="topbrand" href="/" aria-label="Tax Buddy home"[^>]*>\s*<img """, html);

        var svg = await client.GetAsync(favicon.Groups[1].Value);
        Assert.Equal(HttpStatusCode.OK, svg.StatusCode);
        Assert.Contains("prefers-color-scheme: dark", await svg.Content.ReadAsStringAsync());

        var png = await client.GetAsync(touch.Groups[1].Value);
        Assert.Equal(HttpStatusCode.OK, png.StatusCode);
        Assert.Equal("image/png", png.Content.Headers.ContentType?.MediaType);
        var bytes = await png.Content.ReadAsByteArrayAsync();
        // A PNG's header holds its width and height, big-endian, at bytes 16 and 20.
        Assert.Equal((180, 180), (BinaryPrimitives.ReadInt32BigEndian(bytes.AsSpan(16)), BinaryPrimitives.ReadInt32BigEndian(bytes.AsSpan(20))));
    }

    public void Dispose() => factory.Dispose();
}
