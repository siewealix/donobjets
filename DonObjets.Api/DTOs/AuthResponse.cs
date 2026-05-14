namespace DonObjets.Api.DTOs
{
    public class AuthResponse
    {
        public string AccessToken { get; set; } = string.Empty;

        public DateTime ExpiresAt { get; set; }

        public UserAuthDto User { get; set; } = new();
    }
}
