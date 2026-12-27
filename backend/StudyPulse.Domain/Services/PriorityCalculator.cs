using StudyPulse.Domain.Enum;
using Task = StudyPulse.Domain.Entities.Task;
using TaskStatus = StudyPulse.Domain.Enum.TaskStatus;

namespace StudyPulse.Domain.Services;

public record PriorityResult(double Score, PriorityLevel Level);

public static class PriorityCalculator {
    private const double UrgencyWeight = 0.65;
    private const double DifficultyWeight = 0.35;

    public static PriorityResult Calculate(Task task, DateTimeOffset now){
        if (task.TaskStatus == TaskStatus.Completada)
        {
            return new PriorityResult(0, PriorityLevel.Baja);
        }

        double daysLeft = (task.FechaEntrega - now).TotalDays;

        double urgency = daysLeft switch
        {
            <= 0 => 100, //atrasada
            <= 1 => 90, //vence en menos de 24 horas
            <= 3 => 75,
            <= 7 => 55,
            <= 14 => 35,
            _ => 15 //lejana
        };

        double difficulty = task.Difficulty switch {
            TaskDifficulty.Baja => 100.0 / 3,
            TaskDifficulty.Media => 200.0 / 3,
            TaskDifficulty.Alta => 100.0,
            _ => 0
        };

        double score = Math.Round(
            UrgencyWeight * urgency + DifficultyWeight * difficulty, 2
        );

        PriorityLevel level = score switch {
            >= 75 => PriorityLevel.Alta,
            >= 55 => PriorityLevel.MediaAlta,
            >= 35 => PriorityLevel.Media,
            _ => PriorityLevel.Baja
        };

        return new PriorityResult(score, level);
    }
}
