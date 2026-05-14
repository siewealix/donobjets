namespace DonObjets.Api.Services;

public interface ILoginAttemptService
{
    Task<LoginAttemptStatus> GetStatusAsync(string? ipAdresse);

    Task<LoginAttemptStatus> RegisterFailedAttemptAsync(string? ipAdresse);

    Task ResetAttemptsAsync(string? ipAdresse);

    Task CleanupOldAttemptsAsync();
}