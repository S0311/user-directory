using Microsoft.EntityFrameworkCore;
using UserDirectory.Data;
using UserDirectory.Models;

namespace UserDirectory.Services;

public sealed class UserService(UserDirectoryDbContext database) : IUserService
{
    public async Task<IReadOnlyList<UserResponse>> GetAllAsync(CancellationToken cancellationToken)
    {
        var users = await database.Users
            .AsNoTracking()
            .OrderBy(user => user.Name)
            .ThenBy(user => user.Id)
            .ToListAsync(cancellationToken);

        return users.Select(ToResponse).ToList();
    }

    public async Task<UserResponse?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var user = await database.Users.AsNoTracking()
            .FirstOrDefaultAsync(user => user.Id == id, cancellationToken);
        return user is null ? null : ToResponse(user);
    }

    public async Task<UserResponse> CreateAsync(
        CreateUserRequest request,
        CancellationToken cancellationToken)
    {
        var user = new User
        {
            Name = request.Name.Trim(),
            Age = request.Age,
            City = request.City.Trim(),
            State = request.State.Trim(),
            Pincode = request.Pincode.Trim()
        };

        database.Users.Add(user);
        await database.SaveChangesAsync(cancellationToken);
        return ToResponse(user);
    }

    public async Task<UserResponse?> UpdateAsync(
        int id,
        UpdateUserRequest request,
        CancellationToken cancellationToken)
    {
        var user = await database.Users.FindAsync([id], cancellationToken);
        if (user is null)
        {
            return null;
        }

        user.Name = request.Name.Trim();
        user.Age = request.Age;
        user.City = request.City.Trim();
        user.State = request.State.Trim();
        user.Pincode = request.Pincode.Trim();
        await database.SaveChangesAsync(cancellationToken);
        return ToResponse(user);
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var user = await database.Users.FindAsync([id], cancellationToken);
        if (user is null)
        {
            return false;
        }

        database.Users.Remove(user);
        await database.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static UserResponse ToResponse(User user) =>
        new(user.Id, user.Name, user.Age, user.City, user.State, user.Pincode);
}
