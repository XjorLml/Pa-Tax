using TaxBuddy.Web.Components.Shared;

namespace TaxBuddy.Tests.Components;

/// <summary>F02 BD18: which numbers the directory's pager shows on wide screens and on phones (prototype pagerSlots).</summary>
public sealed class PagerLayoutTests
{
    [Theory]
    [InlineData(1, 2, "1 2", "1 2")]
    [InlineData(2, 3, "1 2 3", "1 2 3")]
    [InlineData(2, 4, "1 2 3 4", "1 2 … 4")]
    [InlineData(1, 7, "1 2 3 4 5 6 7", "1 … 7")]
    [InlineData(1, 8, "1 2 … 8", "1 … 8")]
    [InlineData(3, 8, "1 2 3 4 … 8", "1 … 3 … 8")] // A gap of one page shows that number on wide screens.
    [InlineData(4, 8, "1 2 3 4 5 … 8", "1 … 4 … 8")]
    [InlineData(5, 8, "1 … 4 5 6 7 8", "1 … 5 … 8")]
    [InlineData(8, 8, "1 … 7 8", "1 … 8")]
    [InlineData(50, 100, "1 … 49 50 51 … 100", "1 … 50 … 100")]
    public void Wide_screens_and_phones_show_their_own_numbers(int page, int pageCount, string wide, string narrow)
    {
        var slots = PagerLayout.Slots(page, pageCount);

        Assert.Equal(wide, Shown(slots, PagerFit.Wide));
        Assert.Equal(narrow, Shown(slots, PagerFit.Narrow));
    }

    [Fact]
    public void Each_page_and_gap_is_drawn_once_in_order()
    {
        var slots = PagerLayout.Slots(4, 8);

        // Wide: 1 2 3 4 5 … 8; phone: 1 … 4 … 8. The phone's first gap stands where the wide screen shows 2 and 3.
        Assert.Equal(
            ["1:Both", "…:Narrow", "2:Wide", "3:Wide", "4:Both", "…:Narrow", "5:Wide", "…:Wide", "8:Both"],
            slots.Select(s => $"{(s.Page is { } n ? n.ToString(System.Globalization.CultureInfo.InvariantCulture) : "…")}:{s.Fit}"));
    }

    [Theory]
    [InlineData(1, 6, 6, 8, "Accountants 1–6 of 8")]
    [InlineData(2, 6, 2, 8, "Accountants 7–8 of 8")]
    [InlineData(3, 6, 1, 13, "Accountant 13 of 13")]
    public void The_range_says_which_accountants_are_shown(int page, int pageSize, int shown, int matches, string expected)
    {
        Assert.Equal(expected, PagerLayout.Range(page, pageSize, shown, matches));
    }

    private static string Shown(IReadOnlyList<PagerSlot> slots, PagerFit screen) =>
        string.Join(' ', slots
            .Where(s => s.Fit == PagerFit.Both || s.Fit == screen)
            .Select(s => s.Page?.ToString(System.Globalization.CultureInfo.InvariantCulture) ?? "…"));
}
