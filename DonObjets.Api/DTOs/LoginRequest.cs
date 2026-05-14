using System.ComponentModel.DataAnnotations;

namespace DonObjets.Api.DTOs;

public class LoginRequest
{
    [Required(ErrorMessage = "L’adresse e-mail est obligatoire.")]
    [EmailAddress(ErrorMessage = "L’adresse e-mail n’est pas valide.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Le mot de passe est obligatoire.")]
    public string Password { get; set; } = string.Empty;
}