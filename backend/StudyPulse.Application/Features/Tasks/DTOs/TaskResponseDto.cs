using StudyPulse.Domain.Enum;
using TaskStatusEnum = StudyPulse.Domain.Enum.TaskStatus;

namespace StudyPulse.Application.Features.Tasks.DTOs;

public class TaskResponseDto
{
    public int Id { get; set; }
    public string Descripcion { get; set; } = string.Empty;
    public DateTimeOffset FechaCreacion { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset FechaEntrega { get; set; }
    public DateTimeOffset? FechaCompletada { get; set; }
    public string ActivityNombre { get; set; } = string.Empty;
    public int ActivityId { get; set; }
    public TaskStatusEnum TaskStatus { get; set; }
    public TaskDifficulty Difficulty { get; set; }
}
