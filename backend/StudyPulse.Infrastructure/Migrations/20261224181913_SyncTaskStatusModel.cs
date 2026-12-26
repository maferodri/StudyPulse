using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace StudyPulse.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class SyncTaskStatusModel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Tasks_StudyStatuses_StudyStatusId",
                table: "Tasks");

            migrationBuilder.DropTable(
                name: "StudyStatuses");

            migrationBuilder.RenameColumn(
                name: "StudyStatusId",
                table: "Tasks",
                newName: "TaskStatusId");

            migrationBuilder.RenameIndex(
                name: "IX_Tasks_StudyStatusId",
                table: "Tasks",
                newName: "IX_Tasks_TaskStatusId");

            migrationBuilder.CreateTable(
                name: "TasksStatus",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Nombre = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TasksStatus", x => x.Id);
                });

            migrationBuilder.AddForeignKey(
                name: "FK_Tasks_TasksStatus_TaskStatusId",
                table: "Tasks",
                column: "TaskStatusId",
                principalTable: "TasksStatus",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Tasks_TasksStatus_TaskStatusId",
                table: "Tasks");

            migrationBuilder.DropTable(
                name: "TasksStatus");

            migrationBuilder.RenameColumn(
                name: "TaskStatusId",
                table: "Tasks",
                newName: "StudyStatusId");

            migrationBuilder.RenameIndex(
                name: "IX_Tasks_TaskStatusId",
                table: "Tasks",
                newName: "IX_Tasks_StudyStatusId");

            migrationBuilder.CreateTable(
                name: "StudyStatuses",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Nombre = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StudyStatuses", x => x.Id);
                });

            migrationBuilder.AddForeignKey(
                name: "FK_Tasks_StudyStatuses_StudyStatusId",
                table: "Tasks",
                column: "StudyStatusId",
                principalTable: "StudyStatuses",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
