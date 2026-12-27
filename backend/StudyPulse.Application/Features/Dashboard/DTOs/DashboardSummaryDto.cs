namespace StudyPulse.Application.Features.Dashboard.DTOs;

public class DashboardSummaryDto {
    public int PendingToday { get; set; }
    public int PendingTodayHighPriority { get; set; }
    public int Overdue { get; set; }
    public int Completed { get; set; }
    public int CompletedToday { get; set; }
    public int WeeklyTotal { get; set; }
    public int WeeklyCompleted { get; set; }
    public double WeeklyProgressPercent { get; set; }
    public List<DashboardTaskDto> PriorityTasks { get; set; } = new();
}
