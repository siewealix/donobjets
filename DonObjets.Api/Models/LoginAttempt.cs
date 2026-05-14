namespace DonObjets.Api.Models;

public class LoginAttempt
{
    public int Id { get; set; }

    public string IpAdresse { get; set; } = string.Empty;

    public int AttemptCount { get; set; }

    public DateTime LastAttemptAt { get; set; }

    public DateTime? LockedUntil { get; set; }

}