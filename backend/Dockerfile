#ETAPA 1: BUILD
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY StudyPulse.API/StudyPulse.API.csproj StudyPulse.API/
COPY StudyPulse.Application/StudyPulse.Application.csproj StudyPulse.Application/
COPY StudyPulse.Domain/StudyPulse.Domain.csproj StudyPulse.Domain/
COPY StudyPulse.Infrastructure/StudyPulse.Infrastructure.csproj StudyPulse.Infrastructure/

RUN dotnet restore StudyPulse.API/StudyPulse.API.csproj

COPY . .

RUN dotnet publish StudyPulse.API/StudyPulse.API.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

#ETAPA 2: RUNTIME
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

COPY --from=build /app/publish .

EXPOSE 8080

ENTRYPOINT [ "dotnet", "StudyPulse.API.dll" ]
