using StudyPulse.Domain.Enum;
using TaskStatusEnum = StudyPulse.Domain.Enum.TaskStatus;

namespace StudyPulse.Domain.Entities;

public class Task
{
    public int Id { get; set; }
    public string Descripcion { get; set; } = string.Empty;
    //Fechas
    public DateTimeOffset FechaCreacion { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset FechaEntrega { get; set; }
    public DateTimeOffset? FechaCompletada { get; set; }

    //Referencia a la tabla Activity
    public int ActivityId { get; set; }
    public Activity Activity { get; set; } = null!; //Null-Forgiving

    //Referencias a Enum
    public TaskStatusEnum TaskStatus { get; set; } = TaskStatusEnum.Pendiente;
    public TaskDifficulty Difficulty { get; set; }

}
