using DonObjets.Api.Models;

namespace DonObjets.Api.Services;

public interface ITokenService
{
    string GenerateAccessToken(ApplicationUser user, IList<string> roles);

    DateTime GetAccessTokenExpiration();

    string GenerateRefreshToken();

    string HashRefreshToken(string rawToken);

    DateTime GetRefreshTokenExpiration();

    void SetRefreshTokenCookie(HttpResponse response, string rawToken, DateTime expiresAt);

    void DeleteRefreshTokenCookie(HttpResponse response);
}