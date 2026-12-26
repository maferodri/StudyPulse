using FluentValidation;
using StudyPulse.Application.Features.TasksStatus.DTOs;

namespace StudyPulse.Application.Features.TasksStatus.Validators;

public class UpdateTaskStatusValidator: AbstractValidator<UpdateTaskStatusRequestDto>
{
    public UpdateTaskStatusValidator()
    {
        RuleFor(x => x.Nombre)
            .NotEmpty().WithMessage("El estado no puede estar vacio")
            .MinimumLength(3).WithMessage("El estado no puede ser menor de 3 caracteres")
            .MaximumLength(50).WithMessage("El estado no puede ser mayor de 50 caracteres");
    }
}
