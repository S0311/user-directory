using System.ComponentModel.DataAnnotations;

namespace UserDirectory.Models;

/// <summary>Fields required to create a user.</summary>
public sealed record CreateUserRequest
{
    /// <summary>The user's name (2-100 non-whitespace characters).</summary>
    [Required, StringLength(100, MinimumLength = 2), RegularExpression(@".*\S.*")]
    public required string Name { get; init; }

    /// <summary>The user's age, from 0 to 120.</summary>
    [Range(0, 120)]
    public required int Age { get; init; }

    /// <summary>The user's city.</summary>
    [Required, RegularExpression(@"^[^\d]*[^\d\s][^\d]*$", ErrorMessage = "City must not contain numbers.")]
    public required string City { get; init; }

    /// <summary>The user's state.</summary>
    [Required, RegularExpression(@"^[^\d]*[^\d\s][^\d]*$", ErrorMessage = "State must not contain numbers.")]
    public required string State { get; init; }

    /// <summary>The user's postal code (4-10 characters).</summary>
    [Required, StringLength(10, MinimumLength = 4), RegularExpression(@".*\S.*")]
    public required string Pincode { get; init; }
}

/// <summary>Fields used to replace an existing user.</summary>
public sealed record UpdateUserRequest
{
    /// <summary>The user's name (2-100 non-whitespace characters).</summary>
    [Required, StringLength(100, MinimumLength = 2), RegularExpression(@".*\S.*")]
    public required string Name { get; init; }

    /// <summary>The user's age, from 0 to 120.</summary>
    [Range(0, 120)]
    public required int Age { get; init; }

    /// <summary>The user's city.</summary>
    [Required, RegularExpression(@"^[^\d]*[^\d\s][^\d]*$", ErrorMessage = "City must not contain numbers.")]
    public required string City { get; init; }

    /// <summary>The user's state.</summary>
    [Required, RegularExpression(@"^[^\d]*[^\d\s][^\d]*$", ErrorMessage = "State must not contain numbers.")]
    public required string State { get; init; }

    /// <summary>The user's postal code (4-10 characters).</summary>
    [Required, StringLength(10, MinimumLength = 4), RegularExpression(@".*\S.*")]
    public required string Pincode { get; init; }
}

/// <summary>A user in the directory.</summary>
public sealed record UserResponse(
    int Id,
    string Name,
    int Age,
    string City,
    string State,
    string Pincode);
