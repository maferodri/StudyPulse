using StudyPulse.Application.Features.Dashboard.DTOs;
using StudyPulse.Domain.Enum;
using StudyPulse.Domain.Services;
using Task = StudyPulse.Domain.Entities.Task;
using TaskStatus = StudyPulse.Domain.Enum.TaskStatus;

namespace StudyPulse.Application.Features.Dashboard;

public static class DashboardSummaryBuilder{
    private const int PriorityTaskLimit = 5;

    public static DashboardSummaryDto Build(IEnumerable<Task> tasks, DateTimeOffset now, TimeSpan utcOffset){
        var localNow = now.ToOffset(utcOffset);
        var todayStart = new DateTimeOffset(localNow.Year, localNow.Month, localNow.Day, 0, 0, 0, utcOffset);
        var todayEnd = todayStart.AddDays(1);

        int daysSinceMonday = ((int)todayStart.DayOfWeek + 6) % 7;
        var weekStart = todayStart.AddDays(-daysSinceMonday);
        var weekEnd = weekStart.AddDays(7);

        var taskList = tasks.ToList();
        var pending = taskList.Where(t => t.TaskStatus != TaskStatus.Completada).ToList();

        var pendingWithPriority = pending
            .Select(t => new { Task = t, Priority = PriorityCalculator.Calculate(t, now) })
            .ToList();

        var pendingToday = pending
            .Where(t => t.FechaEntrega >= todayStart && t.FechaEntrega < todayEnd)
            .ToList();

        var pendingTodayHigh = pendingWithPriority
            .Count(x => x.Priority.Level == PriorityLevel.Alta
                && x.Task.FechaEntrega >= todayStart
                && x.Task.FechaEntrega < todayEnd);

        var overdue = pending.Count(t => t.FechaEntrega < todayStart);

        var completed = taskList.Where(t => t.TaskStatus == TaskStatus.Completada).ToList();

        var completedToday = completed.Count(t =>
            t.FechaCompletada.HasValue &&
            t.FechaCompletada.Value >= todayStart &&
            t.FechaCompletada.Value < todayEnd);

        var weekTasks = taskList
            .Where(t => t.FechaEntrega >= weekStart && t.FechaEntrega < weekEnd)
            .ToList();

        var weeklyCompleted = weekTasks.Count(t => t.TaskStatus == TaskStatus.Completada);
        var weeklyTotal = weekTasks.Count;
        var weeklyPercent = weeklyTotal == 0
            ? 0
            : Math.Round(weeklyCompleted * 100.0 / weeklyTotal, 1);

        var priorityTasks = pendingWithPriority
            .OrderByDescending(x => x.Priority.Score)
            .ThenBy(x => x.Task.FechaEntrega)
            .Take(PriorityTaskLimit)
            .Select(x => new DashboardTaskDto
            {
                Id = x.Task.Id,
                Descripcion = x.Task.Descripcion,
                FechaEntrega = x.Task.FechaEntrega,
                ActivityNombre = x.Task.Activity.Nombre,
                TaskStatus = x.Task.TaskStatus,
                Difficulty = x.Task.Difficulty,
                PriorityScore = x.Priority.Score,
                PriorityLevel = x.Priority.Level
            })
            .ToList();

        return new DashboardSummaryDto
        {
            PendingToday = pendingToday.Count,
            PendingTodayHighPriority = pendingTodayHigh,
            Overdue = overdue,
            Completed = completed.Count,
            CompletedToday = completedToday,
            WeeklyTotal = weeklyTotal,
            WeeklyCompleted = weeklyCompleted,
            WeeklyProgressPercent = weeklyPercent,
            PriorityTasks = priorityTasks
        };
    }
}
