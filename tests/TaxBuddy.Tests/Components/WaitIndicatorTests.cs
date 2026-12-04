using TaxBuddy.Web.Components.Shared;

namespace TaxBuddy.Tests.Components;

/// <summary>
/// F18 (PRD D29; DESIGN "Loading and busy feedback", DelayedReveal): the chat panel's wait timing. An indicator shows
/// only once its work has taken 300 ms, and once shown it stays at least 400 ms. The clock is moved by hand.
/// </summary>
public sealed class WaitIndicatorTests
{
    private static readonly TimeSpan Ms = TimeSpan.FromMilliseconds(1);

    [Fact]
    public Task A_wait_that_ends_within_300_ms_shows_nothing() => Task.Run(async () =>
    {
        var (time, wait, work, shows) = Start(out var run);

        await time.AdvanceAsync(299 * Ms);
        work.SetResult();
        await run;
        await time.AdvanceAsync(1000 * Ms); // The reveal was cancelled; nothing fires later.

        Assert.Empty(shows);
        Assert.False(wait.Shown);
    });

    [Fact]
    public Task A_longer_wait_shows_at_300_ms_and_stays_until_it_has_had_400_ms() => Task.Run(async () =>
    {
        var (time, wait, work, shows) = Start(out var run);

        await time.AdvanceAsync(299 * Ms);
        Assert.False(wait.Shown);
        await time.AdvanceAsync(1 * Ms);
        Assert.True(wait.Shown);
        Assert.True(Assert.Single(shows)); // Told once, with the indicator already showing.

        await time.AdvanceAsync(100 * Ms);
        work.SetResult();
        await Settle();
        Assert.False(run.IsCompleted); // Shown for 100 of its 400 ms: held.
        Assert.True(wait.Shown);

        await time.AdvanceAsync(299 * Ms);
        Assert.False(run.IsCompleted);
        await time.AdvanceAsync(1 * Ms);
        await run;
        Assert.False(wait.Shown);
        Assert.Single(shows);
    });

    [Fact]
    public Task A_wait_already_shown_for_400_ms_ends_with_its_work() => Task.Run(async () =>
    {
        var (time, wait, work, _) = Start(out var run);

        await time.AdvanceAsync(300 * Ms);
        await time.AdvanceAsync(500 * Ms);
        work.SetResult();
        await run;

        Assert.False(wait.Shown);
    });

    [Fact]
    public Task A_failed_wait_still_ends_its_indicator_and_passes_the_failure_on() => Task.Run(async () =>
    {
        var (time, wait, work, _) = Start(out var run);

        await time.AdvanceAsync(300 * Ms);
        work.SetException(new InvalidOperationException("database down"));
        await Settle();
        await time.AdvanceAsync(400 * Ms);

        await Assert.ThrowsAsync<InvalidOperationException>(() => run);
        Assert.False(wait.Shown);
    });

    private static (ManualTime Time, WaitIndicator Wait, TaskCompletionSource Work, List<bool> Shows) Start(out Task run)
    {
        var time = new ManualTime();
        var wait = new WaitIndicator(time);
        var work = new TaskCompletionSource();
        var shows = new List<bool>();
        run = wait.RunAsync(() => work.Task, () =>
        {
            shows.Add(wait.Shown);
            return Task.CompletedTask;
        });
        return (time, wait, work, shows);
    }

    /// <summary>Lets continuations scheduled by a completed task or a fired timer run before the next check.</summary>
    private static Task Settle() => Task.Delay(30);

    /// <summary>A clock the test moves by hand, for the timers <c>Task.Delay</c> makes through a <see cref="TimeProvider"/>.</summary>
    private sealed class ManualTime : TimeProvider
    {
        private readonly Lock gate = new();
        private readonly List<ManualTimer> timers = [];
        private long now;

        public override long TimestampFrequency => TimeSpan.TicksPerSecond;

        public override long GetTimestamp()
        {
            lock (gate)
            {
                return now;
            }
        }

        public override DateTimeOffset GetUtcNow() => DateTimeOffset.UnixEpoch.AddTicks(GetTimestamp());

        public override ITimer CreateTimer(TimerCallback callback, object? state, TimeSpan dueTime, TimeSpan period)
        {
            var timer = new ManualTimer(this, callback, state);
            timer.Change(dueTime, period);
            return timer;
        }

        /// <summary>Moves the clock on, fires the timers now due, and lets their continuations run.</summary>
        public async Task AdvanceAsync(TimeSpan by)
        {
            List<ManualTimer> due;
            lock (gate)
            {
                now += by.Ticks;
                due = timers.Where(t => t.DueAt <= now).ToList();
                timers.RemoveAll(due.Contains);
            }

            foreach (var timer in due)
            {
                timer.Fire();
            }

            await Settle();
        }

        private sealed class ManualTimer(ManualTime owner, TimerCallback callback, object? state) : ITimer
        {
            public long DueAt { get; private set; }

            public bool Change(TimeSpan dueTime, TimeSpan period)
            {
                lock (owner.gate)
                {
                    owner.timers.Remove(this);
                    if (dueTime != Timeout.InfiniteTimeSpan)
                    {
                        DueAt = owner.now + dueTime.Ticks;
                        owner.timers.Add(this);
                    }
                }

                return true;
            }

            public void Fire() => callback(state);

            public void Dispose()
            {
                lock (owner.gate)
                {
                    owner.timers.Remove(this);
                }
            }

            public ValueTask DisposeAsync()
            {
                Dispose();
                return ValueTask.CompletedTask;
            }
        }
    }
}
