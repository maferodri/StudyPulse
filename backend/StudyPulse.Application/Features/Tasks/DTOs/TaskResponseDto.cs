namespace StudyPulse.Application.Features.Tasks.DTOs;

public class TaskResponseDto
{
    public int Id { get; set; }
    public string Descripcion { get; set; } = string.Empty;
    public DateTimeOffset FechaCreacion { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset FechaEntrega { get; set; }
    public string ActivityNombre { get; set; } = string.Empty;
    public string TaskStatusNombre { get; set; } = string.Empty;
    public int ActivityId { get; set; }
    public int TaskStatusId { get; set; }
}
