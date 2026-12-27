using StudyPulse.Domain.Enum;
using TaskStatusEnum = StudyPulse.Domain.Enum.TaskStatus;

namespace StudyPulse.Application.Features.Dashboard.DTOs;

public class DashboardTaskDto{
    public int Id { get; set; }
    public string Descripcion { get; set; } = string.Empty;
    public DateTimeOffset FechaEntrega { get; set; }
    public string ActivityNombre { get; set; } = string.Empty;
    public TaskStatusEnum TaskStatus { get; set; }
    public TaskDifficulty Difficulty { get; set; }
    public double PriorityScore { get; set; }
    public PriorityLevel PriorityLevel { get; set; }
}
