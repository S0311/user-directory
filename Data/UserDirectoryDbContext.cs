using Microsoft.EntityFrameworkCore;
using UserDirectory.Models;

namespace UserDirectory.Data;

public sealed class UserDirectoryDbContext(DbContextOptions<UserDirectoryDbContext> options)
    : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
}
