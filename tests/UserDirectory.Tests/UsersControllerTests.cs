using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using UserDirectory.Data;
using UserDirectory.Models;

namespace UserDirectory.Tests;

public sealed class UsersControllerTests : IAsyncLifetime
{
    private readonly SqliteConnection _connection = new("Data Source=:memory:");
    private WebApplicationFactory<Program>? _factory;
    private HttpClient? _client;

    public async Task InitializeAsync()
    {
        await _connection.OpenAsync();
        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Testing");
            builder.ConfigureServices(services =>
            {
                var contextDescriptors = services
                    .Where(descriptor => descriptor.ServiceType == typeof(DbContextOptions<UserDirectoryDbContext>)
                        || descriptor.ServiceType == typeof(UserDirectoryDbContext))
                    .ToList();
                foreach (var descriptor in contextDescriptors)
                {
                    services.Remove(descriptor);
                }

                services.AddDbContext<UserDirectoryDbContext>(options =>
                    options.UseSqlite(_connection));
            });
        });

        _client = _factory.CreateClient();
    }

    public async Task DisposeAsync()
    {
        _client?.Dispose();
        if (_factory is not null)
        {
            await _factory.DisposeAsync();
        }

        await _connection.DisposeAsync();
    }

    [Fact]
    public async Task GetAll_WhenDirectoryIsEmpty_ReturnsEmptyList()
    {
        var users = await Client.GetFromJsonAsync<UserResponse[]>("/api/users");

        Assert.NotNull(users);
        Assert.Empty(users);
    }

    [Fact]
    public async Task Create_ValidUser_ReturnsCreatedUser()
    {
        var response = await Client.PostAsJsonAsync("/api/users", new
        {
            name = "Alex Morgan",
            age = 28,
            city = "Seattle",
            state = "Washington",
            pincode = "98101"
        });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.NotNull(response.Headers.Location);
        var created = await response.Content.ReadFromJsonAsync<UserResponse>();
        Assert.NotNull(created);
        Assert.True(created.Id > 0);
        Assert.Equal("Alex Morgan", created.Name);
    }

    [Fact]
    public async Task GetById_ExistingUser_ReturnsUser()
    {
        var created = await CreateAndGetUser();

        var found = await Client.GetFromJsonAsync<UserResponse>($"/api/users/{created.Id}");

        Assert.NotNull(found);
        Assert.Equal(created.Id, found.Id);
        Assert.Equal(created.Name, found.Name);
    }

    [Fact]
    public async Task GetById_MissingUser_ReturnsNotFound()
    {
        var response = await Client.GetAsync("/api/users/999");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Update_ExistingUser_ReturnsUpdatedUser()
    {
        var created = await CreateAndGetUser();

        var response = await Client.PutAsJsonAsync($"/api/users/{created.Id}", new
        {
            name = "Alex Updated",
            age = 31,
            city = "Austin",
            state = "Texas",
            pincode = "78701"
        });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var updated = await response.Content.ReadFromJsonAsync<UserResponse>();
        Assert.NotNull(updated);
        Assert.Equal("Alex Updated", updated.Name);
        Assert.Equal(31, updated.Age);
        Assert.Equal("Austin", updated.City);
    }

    [Fact]
    public async Task Update_MissingUser_ReturnsNotFound()
    {
        var response = await Client.PutAsJsonAsync("/api/users/999", new
        {
            name = "Missing Person",
            age = 25,
            city = "Boston",
            state = "Massachusetts",
            pincode = "02101"
        });

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Delete_ExistingUser_ReturnsNoContentAndRemovesIt()
    {
        var created = await CreateAndGetUser();

        var deleteResponse = await Client.DeleteAsync($"/api/users/{created.Id}");

        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound,
            (await Client.GetAsync($"/api/users/{created.Id}")).StatusCode);
    }

    [Fact]
    public async Task Delete_MissingUser_ReturnsNotFound()
    {
        var response = await Client.DeleteAsync("/api/users/999");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Create_InvalidUser_ReturnsBadRequest()
    {
        var response = await Client.PostAsJsonAsync("/api/users", new
        {
            name = "A",
            age = 121,
            city = "Seattle",
            state = "",
            pincode = "1"
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Create_CityWithDigits_ReturnsBadRequest()
    {
        var response = await Client.PostAsJsonAsync("/api/users", new
        {
            name = "Alex Morgan",
            age = 28,
            city = "Seattle2",
            state = "Washington",
            pincode = "98101"
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Create_StateWithDigits_ReturnsBadRequest()
    {
        var response = await Client.PostAsJsonAsync("/api/users", new
        {
            name = "Alex Morgan",
            age = 28,
            city = "Seattle",
            state = "Washington2",
            pincode = "98101"
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private HttpClient Client => _client ?? throw new InvalidOperationException("Test client is not initialized.");

    private async Task<UserResponse> CreateAndGetUser()
    {
        var response = await Client.PostAsJsonAsync("/api/users", new
        {
            name = "Alex Morgan",
            age = 28,
            city = "Seattle",
            state = "Washington",
            pincode = "98101"
        });
        var created = await response.Content.ReadFromJsonAsync<UserResponse>();
        Assert.NotNull(created);
        return created;
    }
}
