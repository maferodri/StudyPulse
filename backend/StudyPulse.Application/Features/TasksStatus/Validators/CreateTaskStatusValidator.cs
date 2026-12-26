using FluentValidation;
using StudyPulse.Application.Features.TasksStatus.DTOs;
using StudyPulse.Application.Interfaces;

namespace StudyPulse.Application.Features.TasksStatus.Validators;

public class CreateTaskStatusValidator: AbstractValidator<CreateTaskStatusRequestDto>
{
    public CreateTaskStatusValidator(ITaskStatusRepository studyStatusRepository)
    {
        RuleFor(x => x.Nombre)
            .NotEmpty().WithMessage("El estado no puede estar vacio")
            .MinimumLength(3).WithMessage("El estado no puede ser menor de 3 caracteres")
            .MaximumLength(50).WithMessage("El estado no puede ser mayor de 50 caracteres")
            .MustAsync(async (nombre, ct) => !await studyStatusRepository.ExistsByNombreAsync(nombre))
            .WithMessage("Ya existe un estado con ese nombre.");
    }
}
