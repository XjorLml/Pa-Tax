namespace TaxBuddy.Web.Components.Shared;

/// <summary>
/// The interactive panel's one display timing for a wait (F18; DESIGN "Loading and busy feedback", DelayedReveal; PRD
/// D29). An indicator shows only once the work has taken 300 ms, so a quick answer never flashes it, and once shown it
/// stays at least 400 ms, so it never flickers. A busy button doesn't use this: it shows at once. One run at a time:
/// the caller serializes its runs, and reads <see cref="Shown"/> when it renders.
/// </summary>
public sealed class WaitIndicator(TimeProvider time)
{
    public static readonly TimeSpan ShowAfter = TimeSpan.FromMilliseconds(300);

    public static readonly TimeSpan ShowAtLeast = TimeSpan.FromMilliseconds(400);

    /// <summary>Whether the indicator is on screen.</summary>
    public bool Shown { get; private set; }

    /// <summary>
    /// Runs <paramref name="work"/>. If it is still running after 300 ms, the indicator shows and <paramref name="changed"/>
    /// is called so the caller can render it. When the work ends, a shown indicator is kept until it has had its 400 ms,
    /// then hidden; the caller renders after this returns.
    /// </summary>
    public async Task RunAsync(Func<Task> work, Func<Task> changed)
    {
        using var stop = new CancellationTokenSource();
        long shownAt = 0;
        var reveal = RevealAsync();
        try
        {
            await work().ConfigureAwait(false);
        }
        finally
        {
            await stop.CancelAsync().ConfigureAwait(false);
            await reveal.ConfigureAwait(false);
            if (Shown)
            {
                var left = ShowAtLeast - time.GetElapsedTime(shownAt);
                if (left > TimeSpan.Zero)
                {
                    await Task.Delay(left, time).ConfigureAwait(false);
                }

                Shown = false;
            }
        }

        async Task RevealAsync()
        {
            try
            {
                await Task.Delay(ShowAfter, time, stop.Token).ConfigureAwait(false);
            }
            catch (OperationCanceledException)
            {
                return;
            }

            shownAt = time.GetTimestamp();
            Shown = true;
            await changed().ConfigureAwait(false);
        }
    }
}
