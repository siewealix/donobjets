using DonObjets.Api.Data;
using DonObjets.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace DonObjets.Api.Services;

public class LoginAttemptService : ILoginAttemptService
{
    private readonly ApplicationDbContext _context;
    private readonly IConfiguration _configuration;

    public LoginAttemptService(ApplicationDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public async Task<LoginAttemptStatus> GetStatusAsync(string? ipAdresse)
    {
        var ip = NormalizeIp(ipAdresse);
        var maxAttempts = GetMaxLoginAttempts();

        var attempt = await _context.LoginAttempts
            .FirstOrDefaultAsync(x => x.IpAdresse == ip);

        if (attempt == null)
        {
            return new LoginAttemptStatus
            {
                IsLocked = false,
                AttemptCount = 0,
                RemainingAttempts = maxAttempts,
                MaxAttempts = maxAttempts,
                LockedUntil = null
            };
        }

        if (attempt.LockedUntil.HasValue && attempt.LockedUntil.Value <= DateTime.UtcNow)
        {
            attempt.AttemptCount = 0;
            attempt.LockedUntil = null;
            attempt.LastAttemptAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return new LoginAttemptStatus
            {
                IsLocked = false,
                AttemptCount = 0,
                RemainingAttempts = maxAttempts,
                MaxAttempts = maxAttempts,
                LockedUntil = null
            };
        }

        var isLocked = attempt.LockedUntil.HasValue && attempt.LockedUntil.Value > DateTime.UtcNow;

        return new LoginAttemptStatus
        {
            IsLocked = isLocked,
            AttemptCount = attempt.AttemptCount,
            RemainingAttempts = Math.Max(0, maxAttempts - attempt.AttemptCount),
            MaxAttempts = maxAttempts,
            LockedUntil = attempt.LockedUntil
        };
    }

    public async Task<LoginAttemptStatus> RegisterFailedAttemptAsync(string? ipAdresse)
    {
        var ip = NormalizeIp(ipAdresse);
        var maxAttempts = GetMaxLoginAttempts();
        var lockoutMinutes = GetLockoutMinutes();

        var attempt = await _context.LoginAttempts
            .FirstOrDefaultAsync(x => x.IpAdresse == ip);

        if (attempt == null)
        {
            attempt = new LoginAttempt
            {
                IpAdresse = ip,
                AttemptCount = 0,
                LastAttemptAt = DateTime.UtcNow,
                LockedUntil = null
            };

            _context.LoginAttempts.Add(attempt);
        }

        if (attempt.LockedUntil.HasValue && attempt.LockedUntil.Value <= DateTime.UtcNow)
        {
            attempt.AttemptCount = 0;
            attempt.LockedUntil = null;
        }

        if (attempt.LockedUntil.HasValue && attempt.LockedUntil.Value > DateTime.UtcNow)
        {
            return new LoginAttemptStatus
            {
                IsLocked = true,
                AttemptCount = attempt.AttemptCount,
                RemainingAttempts = 0,
                MaxAttempts = maxAttempts,
                LockedUntil = attempt.LockedUntil
            };
        }

        attempt.AttemptCount += 1;
        attempt.LastAttemptAt = DateTime.UtcNow;

        if (attempt.AttemptCount >= maxAttempts)
        {
            attempt.LockedUntil = DateTime.UtcNow.AddMinutes(lockoutMinutes);
        }

        await _context.SaveChangesAsync();

        var isLocked = attempt.LockedUntil.HasValue && attempt.LockedUntil.Value > DateTime.UtcNow;

        return new LoginAttemptStatus
        {
            IsLocked = isLocked,
            AttemptCount = attempt.AttemptCount,
            RemainingAttempts = Math.Max(0, maxAttempts - attempt.AttemptCount),
            MaxAttempts = maxAttempts,
            LockedUntil = attempt.LockedUntil
        };
    }

    public async Task ResetAttemptsAsync(string? ipAdresse)
    {
        var ip = NormalizeIp(ipAdresse);

        var attempt = await _context.LoginAttempts
            .FirstOrDefaultAsync(x => x.IpAdresse == ip);

        if (attempt == null)
        {
            return;
        }

        attempt.AttemptCount = 0;
        attempt.LockedUntil = null;
        attempt.LastAttemptAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
    }

    private int GetMaxLoginAttempts()
    {
        var maxAttempts = _configuration.GetValue<int>("Security:MaxLoginAttempts");

        return maxAttempts <= 0 ? 3 : maxAttempts;
    }

    private int GetLockoutMinutes()
    {
        var lockoutMinutes = _configuration.GetValue<int>("Security:LockoutMinutes");

        return lockoutMinutes <= 0 ? 15 : lockoutMinutes;
    }

    private static string NormalizeIp(string? ipAdresse)
    {
        if (string.IsNullOrWhiteSpace(ipAdresse))
        {
            return "unknown";
        }

        return ipAdresse.Trim();
    }

    private int GetRetentionDays()
    {
        var retentionDays = _configuration.GetValue<int>("Security:LoginAttemptsRetentionDays");

        return retentionDays <= 0 ? 7 : retentionDays;
    }

    public async Task CleanupOldAttemptsAsync()
    {
        var retentionDays = GetRetentionDays();
        var limitDate = DateTime.UtcNow.AddDays(-retentionDays);

        var oldAttempts = await _context.LoginAttempts
            .Where(x =>
                x.LastAttemptAt < limitDate &&
                x.LockedUntil == null)
            .ToListAsync();

        if (oldAttempts.Count == 0)
        {
            return;
        }

        _context.LoginAttempts.RemoveRange(oldAttempts);

        await _context.SaveChangesAsync();
    }

}