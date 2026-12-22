using TaxBuddy.Web.Domain;

namespace TaxBuddy.Tests.Domain;

/// <summary>F03 (PRD R22, BR16) CS32: a checklist save's history line fits the 1000-character note column.</summary>
public sealed class WorkRulesTests
{
    [Fact]
    public void A_short_save_lists_every_change()
    {
        Assert.Equal("Prepare the work: Completed; Review and hand over: In progress",
            WorkRules.StatusNote(["Prepare the work: Completed", "Review and hand over: In progress"]));
    }

    [Fact]
    public void Thirty_changes_with_the_longest_titles_fit_and_count_the_rest()
    {
        // 140 characters each: six fit with "; and 24 more" (863); seven would make 1005.
        var changes = Enumerable.Range(1, WorkRules.TasksPerService)
            .Select(i => $"{i:00}{new string('x', WorkRules.TaskTitle - 2)}: {WorkRules.Label(ServiceTaskStatus.WaitingForClient)}")
            .ToList();

        var note = WorkRules.StatusNote(changes);

        Assert.Equal(string.Join("; ", changes.Take(6)) + "; and 24 more", note);
        Assert.True(note.Length <= WorkRules.Note);
    }
}
