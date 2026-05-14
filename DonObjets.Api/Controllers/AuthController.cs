using DonObjets.Api.Data;
using DonObjets.Api.DTOs;
using DonObjets.Api.Models;
using DonObjets.Api.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using DonObjets.Api.Constants;


namespace DonObjets.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ApplicationDbContext _context;
    private readonly ITokenService _tokenService;
    private readonly ILoginAttemptService _loginAttemptService;

    public AuthController(
    UserManager<ApplicationUser> userManager,
    ApplicationDbContext context,
    ITokenService tokenService,
    ILoginAttemptService loginAttemptService)
    {
        _userManager = userManager;
        _context = context;
        _tokenService = tokenService;
        _loginAttemptService = loginAttemptService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(new
            {
                message = "Les données envoyées ne sont pas valides.",
                errors = ModelState
            });
        }

        if (request.Password != request.ConfirmPassword)
        {
            return BadRequest(new
            {
                message = "Les deux mots de passe ne correspondent pas."
            });
        }

        var existingUser = await _userManager.FindByEmailAsync(request.Email);

        if (existingUser != null)
        {
            return BadRequest(new
            {
                message = "Un compte existe déjà avec cette adresse e-mail."
            });
        }

        var user = new ApplicationUser
        {
            Prenom = request.Prenom.Trim(),
            Nom = request.Nom.Trim(),
            Email = request.Email.Trim(),
            UserName = request.Email.Trim(),
            Ville = request.Ville.Trim(),
            PhoneNumber = string.IsNullOrWhiteSpace(request.Telephone)
                ? null
                : request.Telephone.Trim(),
            StatutCompte = AccountStatus.Actif,
            DateInscription = DateTime.UtcNow
        };

        var result = await _userManager.CreateAsync(user, request.Password);

        if (!result.Succeeded)
        {
            return BadRequest(new
            {
                message = "La création du compte a échoué.",
                errors = result.Errors.Select(e => e.Description)
            });
        }

        await _userManager.AddToRoleAsync(user, AppRoles.Membre);

        return Ok(new
        {
            message = "Compte créé avec succès."
        });
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
    {
        await _loginAttemptService.CleanupOldAttemptsAsync();

        var ipAddress = GetIpAddress();

        var attemptStatus = await _loginAttemptService.GetStatusAsync(ipAddress);

        if (attemptStatus.IsLocked)
        {
            return StatusCode(StatusCodes.Status429TooManyRequests, new
            {
                message = "Trop de tentatives échouées. Veuillez réessayer plus tard.",
                lockedUntil = attemptStatus.LockedUntil
            });
        }

        if (!ModelState.IsValid)
        {
            return BadRequest(new
            {
                message = "Les données envoyées ne sont pas valides.",
                errors = ModelState
            });
        }

        var user = await _userManager.FindByEmailAsync(request.Email.Trim());

        if (user == null)
        {
            var failedStatus = await _loginAttemptService.RegisterFailedAttemptAsync(ipAddress);

            if (failedStatus.IsLocked)
            {
                return StatusCode(StatusCodes.Status429TooManyRequests, new
                {
                    message = "Trop de tentatives échouées. Veuillez réessayer plus tard.",
                    lockedUntil = failedStatus.LockedUntil
                });
            }

            return Unauthorized(new
            {
                message = "Adresse e-mail ou mot de passe incorrect.",
                remainingAttempts = failedStatus.RemainingAttempts
            });
        }

        var passwordIsValid = await _userManager.CheckPasswordAsync(user, request.Password);

        if (!passwordIsValid)
        {
            var failedStatus = await _loginAttemptService.RegisterFailedAttemptAsync(ipAddress);

            if (failedStatus.IsLocked)
            {
                return StatusCode(StatusCodes.Status429TooManyRequests, new
                {
                    message = "Trop de tentatives échouées. Veuillez réessayer plus tard.",
                    lockedUntil = failedStatus.LockedUntil
                });
            }

            return Unauthorized(new
            {
                message = "Adresse e-mail ou mot de passe incorrect.",
                remainingAttempts = failedStatus.RemainingAttempts
            });
        }

        if (user.StatutCompte.Equals(AccountStatus.Suspendu, StringComparison.OrdinalIgnoreCase))
        {
            return StatusCode(StatusCodes.Status403Forbidden, new
            {
                message = "Votre compte est suspendu. Veuillez contacter l’administrateur."
            });
        }

        await _loginAttemptService.ResetAttemptsAsync(ipAddress);

        var roles = await _userManager.GetRolesAsync(user);

        var accessToken = _tokenService.GenerateAccessToken(user, roles);
        var accessTokenExpiration = _tokenService.GetAccessTokenExpiration();

        var rawRefreshToken = _tokenService.GenerateRefreshToken();
        var refreshTokenHash = _tokenService.HashRefreshToken(rawRefreshToken);
        var refreshTokenExpiration = _tokenService.GetRefreshTokenExpiration();

        var oldTokens = await _context.RefreshTokens
            .Where(rt => rt.UserId == user.Id && rt.RevokedAt == null)
            .ToListAsync();

        foreach (var token in oldTokens)
        {
            token.RevokedAt = DateTime.UtcNow;
            token.RevokedByIp = ipAddress;
            token.ReplacedByTokenHash = refreshTokenHash;
        }

        var refreshToken = new RefreshToken
        {
            UserId = user.Id,
            TokenHash = refreshTokenHash,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = refreshTokenExpiration,
            CreatedByIp = ipAddress
        };

        _context.RefreshTokens.Add(refreshToken);
        await _context.SaveChangesAsync();

        _tokenService.SetRefreshTokenCookie(Response, rawRefreshToken, refreshTokenExpiration);

        return Ok(await BuildAuthResponse(user, roles, accessToken, accessTokenExpiration));
    }

    [HttpPost("refresh-token")]
    public async Task<ActionResult<AuthResponse>> RefreshToken()
    {
        var rawRefreshToken = Request.Cookies["refreshToken"];

        if (string.IsNullOrWhiteSpace(rawRefreshToken))
        {
            return Unauthorized(new
            {
                message = "Refresh token absent."
            });
        }

        var tokenHash = _tokenService.HashRefreshToken(rawRefreshToken);

        var storedToken = await _context.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash);

        if (storedToken == null)
        {
            _tokenService.DeleteRefreshTokenCookie(Response);

            return Unauthorized(new
            {
                message = "Refresh token invalide."
            });
        }

        if (storedToken.IsRevoked)
        {
            await RevokeAllActiveTokens(storedToken.UserId);

            _tokenService.DeleteRefreshTokenCookie(Response);

            return Unauthorized(new
            {
                message = "Refresh token révoqué. Reconnexion requise."
            });
        }

        if (storedToken.IsExpired)
        {
            storedToken.RevokedAt = DateTime.UtcNow;
            storedToken.RevokedByIp = GetIpAddress();

            await _context.SaveChangesAsync();

            _tokenService.DeleteRefreshTokenCookie(Response);

            return Unauthorized(new
            {
                message = "Refresh token expiré. Reconnexion requise."
            });
        }

        var user = storedToken.User;

        if (user == null)
        {
            _tokenService.DeleteRefreshTokenCookie(Response);

            return Unauthorized(new
            {
                message = "Utilisateur introuvable."
            });
        }

        if (user.StatutCompte.Equals(AccountStatus.Suspendu, StringComparison.OrdinalIgnoreCase))
        {
            await RevokeAllActiveTokens(user.Id);

            _tokenService.DeleteRefreshTokenCookie(Response);

            return StatusCode(StatusCodes.Status403Forbidden, new
            {
                message = "Votre compte est suspendu. Veuillez contacter l’administrateur."
            });
        }

        var roles = await _userManager.GetRolesAsync(user);

        var newAccessToken = _tokenService.GenerateAccessToken(user, roles);
        var newAccessTokenExpiration = _tokenService.GetAccessTokenExpiration();

        var newRawRefreshToken = _tokenService.GenerateRefreshToken();
        var newRefreshTokenHash = _tokenService.HashRefreshToken(newRawRefreshToken);
        var newRefreshTokenExpiration = _tokenService.GetRefreshTokenExpiration();

        var ipAddress = GetIpAddress();

        storedToken.RevokedAt = DateTime.UtcNow;
        storedToken.RevokedByIp = ipAddress;
        storedToken.ReplacedByTokenHash = newRefreshTokenHash;

        var newRefreshToken = new RefreshToken
        {
            UserId = user.Id,
            TokenHash = newRefreshTokenHash,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = newRefreshTokenExpiration,
            CreatedByIp = ipAddress
        };

        _context.RefreshTokens.Add(newRefreshToken);
        await _context.SaveChangesAsync();

        _tokenService.SetRefreshTokenCookie(Response, newRawRefreshToken, newRefreshTokenExpiration);

        return Ok(await BuildAuthResponse(user, roles, newAccessToken, newAccessTokenExpiration));
    }

    private async Task<AuthResponse> BuildAuthResponse(
        ApplicationUser user,
        IList<string> roles,
        string accessToken,
        DateTime accessTokenExpiration)
    {
        return await Task.FromResult(new AuthResponse
        {
            AccessToken = accessToken,
            ExpiresAt = accessTokenExpiration,
            User = new UserAuthDto
            {
                Id = user.Id,
                Nom = user.Nom,
                Prenom = user.Prenom,
                Email = user.Email ?? string.Empty,
                Ville = user.Ville,
                StatutCompte = user.StatutCompte,
                Roles = roles
            }
        });
    }

    private async Task RevokeAllActiveTokens(string userId)
    {
        var activeTokens = await _context.RefreshTokens
            .Where(rt => rt.UserId == userId && rt.RevokedAt == null)
            .ToListAsync();

        var ipAddress = GetIpAddress();

        foreach (var token in activeTokens)
        {
            token.RevokedAt = DateTime.UtcNow;
            token.RevokedByIp = ipAddress;
        }

        await _context.SaveChangesAsync();
    }

    private string? GetIpAddress()
    {
        if (Request.Headers.TryGetValue("X-Forwarded-For", out var forwardedFor))
        {
            return forwardedFor.FirstOrDefault();
        }

        return HttpContext.Connection.RemoteIpAddress?.ToString();
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var rawRefreshToken = Request.Cookies["refreshToken"];

        if (string.IsNullOrWhiteSpace(rawRefreshToken))
        {
            _tokenService.DeleteRefreshTokenCookie(Response);

            return Ok(new
            {
                message = "Déconnexion réussie."
            });
        }

        var tokenHash = _tokenService.HashRefreshToken(rawRefreshToken);

        var storedToken = await _context.RefreshTokens
            .FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash);

        if (storedToken != null && storedToken.RevokedAt == null)
        {
            storedToken.RevokedAt = DateTime.UtcNow;
            storedToken.RevokedByIp = GetIpAddress();

            await _context.SaveChangesAsync();
        }

        _tokenService.DeleteRefreshTokenCookie(Response);

        return Ok(new
        {
            message = "Déconnexion réussie."
        });
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserAuthDto>> Me()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new
            {
                message = "Utilisateur non authentifié."
            });
        }

        var user = await _userManager.FindByIdAsync(userId);

        if (user == null)
        {
            return Unauthorized(new
            {
                message = "Utilisateur introuvable."
            });
        }

        if (user.StatutCompte.Equals(AccountStatus.Suspendu, StringComparison.OrdinalIgnoreCase))
        {
            return StatusCode(StatusCodes.Status403Forbidden, new
            {
                message = "Votre compte est suspendu."
            });
        }

        var roles = await _userManager.GetRolesAsync(user);

        return Ok(new UserAuthDto
        {
            Id = user.Id,
            Nom = user.Nom,
            Prenom = user.Prenom,
            Email = user.Email ?? string.Empty,
            Ville = user.Ville,
            StatutCompte = user.StatutCompte,
            Roles = roles
        });
    }
}