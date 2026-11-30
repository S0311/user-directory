using Microsoft.EntityFrameworkCore;
using UserDirectory.Data;
using UserDirectory.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    var xmlFile = $"{typeof(Program).Assembly.GetName().Name}.xml";
    options.IncludeXmlComments(Path.Combine(AppContext.BaseDirectory, xmlFile));
});

var databasePath = builder.Configuration["Database:Path"] ?? Path.Combine("data", "app.db");
var databaseFile = Path.IsPathRooted(databasePath)
    ? databasePath
    : Path.Combine(builder.Environment.ContentRootPath, databasePath);
var databaseDirectory = Path.GetDirectoryName(databaseFile);
if (!string.IsNullOrEmpty(databaseDirectory))
{
    Directory.CreateDirectory(databaseDirectory);
}

builder.Services.AddDbContext<UserDirectoryDbContext>(options =>
    options.UseSqlite($"Data Source={databaseFile}"));
builder.Services.AddScoped<IUserService, UserService>();

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:5173", "http://localhost:8080"];
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod());
});
builder.Services.AddProblemDetails();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseCors();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.MapControllers();

await using (var scope = app.Services.CreateAsyncScope())
{
    var database = scope.ServiceProvider.GetRequiredService<UserDirectoryDbContext>();
    await database.Database.EnsureCreatedAsync();
}

app.Run();

public partial class Program { }
