using Microsoft.EntityFrameworkCore;
using StudyPulse.Domain.Entities;
using Task = StudyPulse.Domain.Entities.Task;

namespace StudyPulse.Infrastructure.Data;

public class StudyPulseDbContext: DbContext
{
    public StudyPulseDbContext(DbContextOptions<StudyPulseDbContext> options) : base(options) { }

    public DbSet<Activity> Activities { get; set; }
    public DbSet<Task> Tasks { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder) {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Task>()
            .Property(t => t.TaskStatus)
            .HasConversion<string>();

        modelBuilder.Entity<Task>()
            .Property(t => t.Difficulty)
            .HasConversion<string>();
    }
}
