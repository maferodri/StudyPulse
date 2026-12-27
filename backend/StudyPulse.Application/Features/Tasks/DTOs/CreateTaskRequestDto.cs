using StudyPulse.Domain.Enum;
using TaskStatusEnum = StudyPulse.Domain.Enum.TaskStatus;

namespace StudyPulse.Application.Features.Tasks.DTOs;

public class CreateTaskRequestDto
{
    public string Descripcion { get; set; } = string.Empty;
    public DateTimeOffset FechaEntrega { get; set; }
    public int ActivityId { get; set; }
    public TaskStatusEnum TaskStatus { get; set; }
    public TaskDifficulty Difficulty { get; set; }
}
