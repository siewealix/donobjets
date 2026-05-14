namespace DonObjets.Api.Services;

public class LoginAttemptStatus
{
    public bool IsLocked { get; set; }

    public int AttemptCount { get; set; }

    public int RemainingAttempts { get; set; }

    public int MaxAttempts { get; set; }

    public DateTime? LockedUntil { get; set; }
}