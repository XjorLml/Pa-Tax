using System.Globalization;

namespace TaxBuddy.Web.Components.Shared;

/// <summary>Which screens show a pager slot: both, wide screens only, or phones only.</summary>
public enum PagerFit
{
    Both,
    Wide,
    Narrow,
}

/// <summary>One slot between Previous and Next: a page number, or a gap ("…") when <see cref="Page"/> is null.</summary>
public sealed record PagerSlot(int? Page, PagerFit Fit);

/// <summary>
/// The directory's numbered pages (F02 BD18, 2026-12-04; prototype <c>pagerSlots</c> and <c>pagerHTML</c>). A wide
/// screen shows every number up to 7 pages, else the first, the current with one each side, and the last, with a gap
/// between; a gap of one page shows that number instead. A phone shows every number up to 3 pages, else the first, the
/// current and the last, which is what fits 320 px with 44 px targets. The page is static and can't know the screen,
/// so it draws both sets and the stylesheet hides the other one.
/// </summary>
public static class PagerLayout
{
    private const int WideShowsAll = 7;
    private const int NarrowShowsAll = 3;

    public static IReadOnlyList<PagerSlot> Slots(int page, int pageCount)
    {
        page = Math.Clamp(page, 1, Math.Max(1, pageCount));
        var wide = Positions(page, pageCount, near: 1, showsAll: WideShowsAll);
        var narrow = Positions(page, pageCount, near: 0, showsAll: NarrowShowsAll);

        // Page n sits at 2n and a gap after page n at 2n + 1, so both sets merge in order.
        return wide.Union(narrow)
            .Order()
            .Select(p => new PagerSlot(
                p % 2 == 0 ? p / 2 : null,
                wide.Contains(p) && narrow.Contains(p) ? PagerFit.Both : wide.Contains(p) ? PagerFit.Wide : PagerFit.Narrow))
            .ToList();
    }

    /// <summary>"Accountants 7–12 of 23", or "Accountant 13 of 13" when the page holds one.</summary>
    public static string Range(int page, int pageSize, int shownCount, int matchCount)
    {
        var from = (page - 1) * pageSize + 1;
        var to = from + Math.Max(shownCount, 1) - 1;
        return from == to
            ? string.Create(CultureInfo.InvariantCulture, $"Accountant {from} of {matchCount}")
            : string.Create(CultureInfo.InvariantCulture, $"Accountants {from}–{to} of {matchCount}");
    }

    private static HashSet<int> Positions(int page, int pageCount, int near, int showsAll)
    {
        if (pageCount <= showsAll)
        {
            return Enumerable.Range(1, Math.Max(pageCount, 0)).Select(n => 2 * n).ToHashSet();
        }

        var numbers = new SortedSet<int> { 1, page - near, page, page + near, pageCount }
            .Where(n => n >= 1 && n <= pageCount)
            .ToList();
        var positions = new HashSet<int>();
        for (var i = 0; i < numbers.Count; i++)
        {
            if (i > 0)
            {
                var hidden = numbers[i] - numbers[i - 1] - 1;
                if (hidden == 1 && near > 0)
                {
                    positions.Add(2 * (numbers[i] - 1));
                }
                else if (hidden > 0)
                {
                    positions.Add(2 * numbers[i - 1] + 1);
                }
            }

            positions.Add(2 * numbers[i]);
        }

        return positions;
    }
}
