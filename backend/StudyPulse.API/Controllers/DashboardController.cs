using Microsoft.AspNetCore.Mvc;
using StudyPulse.Application.Features.Dashboard;
using StudyPulse.Application.Interfaces;

namespace StudyPulse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase {
    private readonly ITaskRepository _taskRepository;

    public DashboardController(ITaskRepository taskRepository)
    {
        _taskRepository = taskRepository;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary([FromQuery] int offsetMinutes = 0){
        var tasks = await _taskRepository.GetAllAsync();
        var safeOffset = Math.Clamp(offsetMinutes, -840, 840);

        var summary = DashboardSummaryBuilder.Build(
            tasks,
            DateTimeOffset.UtcNow,
            TimeSpan.FromMinutes(safeOffset)
        );

        return Ok(summary);
    }
}
